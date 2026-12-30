import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import {
  formatInrFromPaise,
  mapBackendSubscriptionStatus,
} from "../src/core/models/member-api";
import {
  mapBackendUserToProfile,
  validateLoginForm,
  validateRegisterForm,
  validateResetPasswordForm,
} from "../src/core/logic/auth";
import {
  isSameOriginRequest,
  proxyBackendRequest,
  rewriteSetCookieForProxy,
  sanitizeProxySegments,
} from "../src/lib/api-proxy";

test("sanitizeProxySegments allows clean API routes and blocks traversal or smuggling", () => {
  assert.deepEqual(sanitizeProxySegments(["auth", "login"]), ["auth", "login"]);
  assert.deepEqual(sanitizeProxySegments(["member", "enrollments", "abc123"]), [
    "member",
    "enrollments",
    "abc123",
  ]);
  assert.equal(sanitizeProxySegments([]), null);
  assert.equal(sanitizeProxySegments(["auth", "..", "admin"]), null);
  assert.equal(sanitizeProxySegments(["auth", "%2e%2e", "admin"]), null);
  assert.equal(sanitizeProxySegments(["auth", "foo?bar=1"]), null);
  assert.equal(sanitizeProxySegments(["auth", "sub/segment"]), null);
});

test("rewriteSetCookieForProxy strips Domain and removes Secure only for local HTTP", () => {
  const upstreamCookie =
    "gymmy_refresh=tok123; Path=/api/v1/auth; Domain=gymmy-backend.vercel.app; HttpOnly; Secure; SameSite=Lax";

  const localHttpCookie = rewriteSetCookieForProxy(upstreamCookie, false);
  assert.ok(!localHttpCookie.toLowerCase().includes("domain="));
  assert.ok(!localHttpCookie.toLowerCase().includes("; secure"));
  assert.ok(localHttpCookie.includes("HttpOnly"));
  assert.ok(localHttpCookie.includes("Path=/api/v1/auth"));

  const prodHttpsCookie = rewriteSetCookieForProxy(upstreamCookie, true);
  assert.ok(!prodHttpsCookie.toLowerCase().includes("domain="));
  assert.ok(prodHttpsCookie.includes("Secure"));
  assert.ok(prodHttpsCookie.includes("HttpOnly"));
});

test("isSameOriginRequest rejects cross-origin POST and permits same-origin requests", () => {
  const sameOriginReq = new NextRequest("http://localhost:3000/api/v1/auth/login", {
    method: "POST",
    headers: {
      origin: "http://localhost:3000",
      "sec-fetch-site": "same-origin",
    },
  });
  assert.equal(isSameOriginRequest(sameOriginReq), true);

  const crossOriginReq = new NextRequest("http://localhost:3000/api/v1/auth/login", {
    method: "POST",
    headers: {
      origin: "https://evil.example",
      "sec-fetch-site": "cross-site",
    },
  });
  assert.equal(isSameOriginRequest(crossOriginReq), false);
});

test("proxyBackendRequest forwards approved headers and cookies while stripping untrusted headers", async () => {
  let capturedUrl = "";
  let capturedHeaders = new Headers();
  let capturedBody = "";

  const mockFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    capturedHeaders = new Headers(init?.headers);
    if (init?.body instanceof ArrayBuffer) {
      capturedBody = Buffer.from(init.body).toString("utf8");
    }

    const resHeaders = new Headers({
      "Content-Type": "application/json",
      "X-CSRF-Token": "csrf-xyz",
    });
    resHeaders.append(
      "Set-Cookie",
      "gymmy_access=abc; Path=/; Domain=gymmy-backend.vercel.app; HttpOnly; Secure; SameSite=Lax"
    );

    return new Response(JSON.stringify({ success: true, data: { ok: true } }), {
      status: 200,
      headers: resHeaders,
    });
  };

  const req = new NextRequest("http://localhost:3000/api/v1/auth/login?from=web", {
    method: "POST",
    headers: {
      origin: "http://localhost:3000",
      "content-type": "application/json",
      "x-csrf-token": "csrf-in",
      "x-injected-secret": "should-not-forward",
      cookie: "gymmy_csrf=csrf-in",
    },
    body: JSON.stringify({ email: "member@example.com", password: "Password123!" }),
  });

  const res = await proxyBackendRequest(
    req,
    { params: Promise.resolve({ path: ["auth", "login"] }) },
    { fetchImpl: mockFetch, backendOrigin: "https://gymmy-backend.vercel.app" }
  );

  assert.equal(res.status, 200);
  assert.equal(capturedUrl, "https://gymmy-backend.vercel.app/api/v1/auth/login?from=web");
  assert.equal(capturedHeaders.get("x-csrf-token"), "csrf-in");
  assert.equal(capturedHeaders.get("cookie"), "gymmy_csrf=csrf-in");
  assert.equal(capturedHeaders.get("x-injected-secret"), null);
  assert.equal(capturedHeaders.get("origin"), null);
  assert.ok(capturedBody.includes("member@example.com"));

  const setCookies = res.headers.getSetCookie();
  assert.equal(setCookies.length, 1);
  assert.ok(!setCookies[0].includes("Domain="));
  assert.ok(!setCookies[0].includes("; Secure"));
});

test("proxyBackendRequest rejects cross-origin mutation and returns 502 on backend outage", async () => {
  const crossReq = new NextRequest("https://gymmy-beta.vercel.app/api/v1/auth/login", {
    method: "POST",
    headers: { origin: "https://attacker.example" },
  });
  const blockedRes = await proxyBackendRequest(
    crossReq,
    { params: Promise.resolve({ path: ["auth", "login"] }) },
    { backendOrigin: "https://gymmy-backend.vercel.app" }
  );
  assert.equal(blockedRes.status, 403);

  const outageReq = new NextRequest("https://gymmy-beta.vercel.app/api/v1/health", {
    method: "GET",
  });
  const outageRes = await proxyBackendRequest(
    outageReq,
    { params: Promise.resolve({ path: ["health"] }) },
    {
      backendOrigin: "https://gymmy-backend.vercel.app",
      fetchImpl: async () => {
        throw new Error("ECONNREFUSED");
      },
    }
  );
  assert.equal(outageRes.status, 502);
  const json = (await outageRes.json()) as { success: boolean; error: { code: string } };
  assert.equal(json.success, false);
  assert.equal(json.error.code, "BACKEND_UNAVAILABLE");

  // Disallowed internal paths (/admin/*, /webhooks/*) are blocked by allowlist.
  const adminReq = new NextRequest("https://gymmy-beta.vercel.app/api/v1/admin/users", {
    method: "GET",
  });
  const adminRes = await proxyBackendRequest(
    adminReq,
    { params: Promise.resolve({ path: ["admin", "users"] }) },
    { backendOrigin: "https://gymmy-backend.vercel.app" }
  );
  assert.equal(adminRes.status, 403);
  const adminJson = (await adminRes.json()) as { error: { code: string } };
  assert.equal(adminJson.error.code, "API_PATH_NOT_ALLOWED");

  // Browser clients must not request native mobile token payloads via proxy.
  const nativeHeaderReq = new NextRequest("https://gymmy-beta.vercel.app/api/v1/auth/login", {
    method: "POST",
    headers: {
      origin: "https://gymmy-beta.vercel.app",
      "x-client-platform": "mobile",
    },
  });
  const nativeHeaderRes = await proxyBackendRequest(
    nativeHeaderReq,
    { params: Promise.resolve({ path: ["auth", "login"] }) },
    { backendOrigin: "https://gymmy-backend.vercel.app" }
  );
  assert.equal(nativeHeaderRes.status, 403);
  const nativeJson = (await nativeHeaderRes.json()) as { error: { code: string } };
  assert.equal(nativeJson.error.code, "NATIVE_PLATFORM_FORBIDDEN");

  // Cross-origin GET requests are denied too.
  const crossGetReq = new NextRequest("https://gymmy-beta.vercel.app/api/v1/member/overview", {
    method: "GET",
    headers: { "sec-fetch-site": "cross-site" },
  });
  const crossGetRes = await proxyBackendRequest(
    crossGetReq,
    { params: Promise.resolve({ path: ["member", "overview"] }) },
    { backendOrigin: "https://gymmy-backend.vercel.app" }
  );
  assert.equal(crossGetRes.status, 403);

  // Upstream AbortError maps cleanly to 504 BACKEND_TIMEOUT.
  const timeoutReq = new NextRequest("https://gymmy-beta.vercel.app/api/v1/health", {
    method: "GET",
  });
  const timeoutRes = await proxyBackendRequest(
    timeoutReq,
    { params: Promise.resolve({ path: ["health"] }) },
    {
      backendOrigin: "https://gymmy-backend.vercel.app",
      timeoutMs: 10,
      fetchImpl: async (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            const abortErr = new Error("Aborted");
            abortErr.name = "AbortError";
            reject(abortErr);
          });
        }),
    }
  );
  assert.equal(timeoutRes.status, 504);
  const timeoutJson = (await timeoutRes.json()) as { error: { code: string } };
  assert.equal(timeoutJson.error.code, "BACKEND_TIMEOUT");

  // Idempotent GET /auth/me retries once after a cold-start 504 and recovers on 200.
  let attempts = 0;
  const retryMeReq = new NextRequest("https://gymmy-beta.vercel.app/api/v1/auth/me", {
    method: "GET",
  });
  const retryMeRes = await proxyBackendRequest(
    retryMeReq,
    { params: Promise.resolve({ path: ["auth", "me"] }) },
    {
      backendOrigin: "https://gymmy-backend.vercel.app",
      timeoutMs: 100,
      fetchImpl: async () => {
        attempts += 1;
        if (attempts === 1) {
          return new Response("FUNCTION_INVOCATION_TIMEOUT", {
            status: 504,
            headers: { "Content-Type": "text/plain" },
          });
        }
        return new Response(JSON.stringify({ success: true, data: { user: { id: "u1" } } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },
    }
  );
  assert.equal(attempts, 2);
  assert.equal(retryMeRes.status, 200);
});

test("auth validation rules and DTO mappers enforce backend contracts consistently", () => {
  assert.equal(validateLoginForm("member@example.com", "Secret123!").valid, true);
  assert.equal(validateLoginForm("invalid-email", "Secret123!").valid, false);

  assert.equal(
    validateRegisterForm({
      fullName: "Asha Rao",
      email: "asha@example.com",
      password: "StrongPassword1!",
      confirmPassword: "StrongPassword1!",
      acceptTerms: true,
    }).valid,
    true
  );

  // Recovery password requires >= 12 chars
  assert.equal(validateResetPasswordForm("short123", "short123").valid, false);
  assert.equal(validateResetPasswordForm("ValidLongPassword!2026", "ValidLongPassword!2026").valid, true);

  const profile = mapBackendUserToProfile({
    id: "u1",
    name: "Asha Rao",
    email: "asha@example.com",
    role: "member",
    accountStatus: "pending_verification",
    emailVerified: false,
    fitnessLevel: "Intermediate",
    preferredEnvironment: "Gym",
    weeklyGoalSessions: 4,
    createdAt: "2026-12-01T00:00:00.000Z",
  });
  assert.equal(profile.fullName, "Asha Rao");
  assert.equal(profile.avatarInitials, "AR");
  assert.equal(profile.emailVerified, false);

  assert.equal(formatInrFromPaise(99900), "₹999");
  assert.equal(mapBackendSubscriptionStatus("trialing"), "trialing");
  assert.equal(mapBackendSubscriptionStatus("past_due"), "paused");
});
