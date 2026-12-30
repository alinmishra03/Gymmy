import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { validatePassword, validateRegisterForm, validateResetPasswordForm } from "../src/core/logic/auth";
import { webAuthService } from "../src/core/services/web-auth-service";
import { ApiClientError, getApiFieldErrors, webApiRequest } from "../src/lib/web-api";

function withMockBrowserGlobals(
  fetchHandler: (url: string, init?: RequestInit) => Promise<Response>,
  run: () => Promise<void>
): Promise<void> {
  const g = globalThis as unknown as {
    window?: Record<string, unknown>;
    document?: { cookie: string };
    fetch: typeof fetch;
  };
  const origWindow = g.window;
  const origDocument = g.document;
  const origFetch = g.fetch;

  g.window = {};
  g.document = { cookie: "gymmy_csrf=csrf_test_token_value" };
  g.fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
    fetchHandler(String(input), init)) as typeof fetch;

  return run().finally(() => {
    g.window = origWindow;
    g.document = origDocument;
    g.fetch = origFetch;
  });
}

test("web registration revokes restricted session via logout before returning signed-out state", async () => {
  const calls: Array<{ url: string; method: string; csrf: string | null }> = [];

  await withMockBrowserGlobals(
    async (url, init) => {
      const headers = new Headers(init?.headers);
      calls.push({ url, method: init?.method ?? "GET", csrf: headers.get("x-csrf-token") });

      if (url === "/api/v1/auth/register") {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              user: {
                id: "u-reg-1",
                name: "New Member",
                email: "new@example.com",
                role: "member",
                accountStatus: "pending_verification",
                emailVerified: false,
              },
              restrictedSession: true,
              verificationRequired: true,
              csrfToken: "csrf_from_register",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url === "/api/v1/auth/logout") {
        return new Response(JSON.stringify({ success: true, data: { loggedOut: true } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      throw new Error(`Unexpected call: ${url}`);
    },
    async () => {
      const session = await webAuthService.register({
        fullName: "New Member",
        email: "new@example.com",
        password: "StrongPassword1!",
        confirmPassword: "StrongPassword1!",
        acceptTerms: true,
      });

      assert.equal(calls.length, 2);
      assert.equal(calls[0].url, "/api/v1/auth/register");
      assert.equal(calls[1].url, "/api/v1/auth/logout");
      assert.equal(calls[1].method, "POST");
      assert.ok(calls[1].csrf);
      assert.equal(session.isAuthenticated, false);
      assert.equal(session.user, null);
      assert.equal(session.verificationRequired, true);
      assert.equal(webAuthService.getSession().isAuthenticated, false);
    }
  );
});

test("web login permits unverified member dashboard access without automatic logout", async () => {
  const calls: string[] = [];

  await withMockBrowserGlobals(
    async (url) => {
      calls.push(url);
      if (url === "/api/v1/auth/login") {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              user: {
                id: "u-unverified",
                name: "Pending User",
                email: "pending@example.com",
                role: "member",
                accountStatus: "pending_verification",
                emailVerified: false,
              },
              restrictedSession: true,
              csrfToken: "csrf_restricted_login",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      throw new Error(`Unexpected call: ${url}`);
    },
    async () => {
      const session = await webAuthService.signIn({
        email: "pending@example.com",
        password: "StrongPassword1!",
        rememberMe: false,
      });

      assert.deepEqual(calls, ["/api/v1/auth/login"]);
      assert.equal(session.isAuthenticated, true);
      assert.equal(session.user?.id, "u-unverified");
      assert.equal(session.restrictedSession, true);
      assert.equal(webAuthService.getSession().isAuthenticated, true);

      // Re-hydrating immediately uses the initialized session instead of re-fetching /auth/me.
      const hydrated = await webAuthService.hydrateSession?.();
      assert.equal(hydrated?.isAuthenticated, true);
      assert.deepEqual(calls, ["/api/v1/auth/login"]);
    }
  );
});

test("web login authenticates verified member, single-flight refreshes on 401, and propagates logout failures", async () => {
  let refreshCount = 0;
  let profileCalls = 0;

  await withMockBrowserGlobals(
    async (url) => {
      if (url === "/api/v1/auth/login") {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              user: {
                id: "u-verified",
                name: "Verified Member",
                email: "verified@example.com",
                role: "member",
                accountStatus: "active",
                emailVerified: true,
              },
              restrictedSession: false,
              csrfToken: "csrf_verified",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url === "/api/v1/member/overview") {
        profileCalls += 1;
        if (profileCalls <= 2) {
          return new Response(
            JSON.stringify({ success: false, error: { code: "TOKEN_EXPIRED", message: "Expired" } }),
            { status: 401, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(JSON.stringify({ success: true, data: { ok: true } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (url === "/api/v1/auth/refresh") {
        refreshCount += 1;
        return new Response(JSON.stringify({ success: true, data: { csrfToken: "csrf_refreshed" } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (url === "/api/v1/auth/logout") {
        return new Response(
          JSON.stringify({ success: false, error: { code: "SERVER_ERROR", message: "Logout unavailable" } }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      throw new Error(`Unexpected call: ${url}`);
    },
    async () => {
      const signedIn = await webAuthService.signIn({
        email: "verified@example.com",
        password: "VerifiedPassword1!",
        rememberMe: true,
      });
      assert.equal(signedIn.isAuthenticated, true);
      assert.equal(signedIn.user?.id, "u-verified");

      // Concurrent 401s must coalesce into one /auth/refresh request.
      const [a, b] = await Promise.all([
        webApiRequest<{ ok: boolean }>("/member/overview"),
        webApiRequest<{ ok: boolean }>("/member/overview"),
      ]);
      assert.equal(a.ok, true);
      assert.equal(b.ok, true);
      assert.equal(refreshCount, 1);

      // Logout failure must reject rather than falsely claiming session revocation succeeded.
      await assert.rejects(
        () => webAuthService.signOut(),
        (err: unknown) => err instanceof ApiClientError && err.status === 500
      );
    }
  );
});

test("validation rules and field error mapping align with backend Zod schemas", () => {
  assert.ok(validatePassword("aaaaaaaa", 8)?.includes("repetitive"));
  assert.ok(validatePassword("        ", 8)?.includes("whitespace"));
  assert.equal(validatePassword("ValidPass1!", 8), null);
  assert.equal(validateResetPasswordForm("ShortPass1!", "ShortPass1!").valid, false);
  assert.equal(validateResetPasswordForm("ValidLongPass!2026", "ValidLongPass!2026").valid, true);
  assert.equal(
    validateRegisterForm({
      fullName: "Asha Rao",
      email: "asha@example.com",
      password: "ValidPassword1!",
      confirmPassword: "ValidPassword1!",
      acceptTerms: true,
    }).valid,
    true
  );

  const err = new ApiClientError(400, "VALIDATION_ERROR", "Invalid payload", {
    fieldErrors: {
      name: ["Name must be at least 2 characters."],
      email: ["Please provide a valid email address."],
    },
  });
  assert.deepEqual(getApiFieldErrors(err, { name: "fullName" }), {
    fullName: "Name must be at least 2 characters.",
    email: "Please provide a valid email address.",
  });
});

test("security invariant: active web and mobile code never stores tokens in localStorage or AsyncStorage", () => {
  const webRoot = path.resolve(__dirname, "../src");
  const mobileRoot = path.resolve(__dirname, "../mobile/src");

  const webServicesIdx = fs.readFileSync(path.join(webRoot, "core/services/index.ts"), "utf8");
  assert.ok(!webServicesIdx.includes("demoAuthService"));

  const secureTokens = fs.readFileSync(path.join(mobileRoot, "lib/secure-tokens.ts"), "utf8");
  assert.ok(secureTokens.includes("expo-secure-store"));
  assert.ok(!secureTokens.includes("AsyncStorage"));

  const webApi = fs.readFileSync(path.join(webRoot, "lib/web-api.ts"), "utf8");
  assert.ok(!webApi.includes("localStorage"));
  assert.ok(!webApi.includes("sessionStorage"));

  const mobileCheckout = fs.readFileSync(path.join(mobileRoot, "app/checkout.tsx"), "utf8");
  assert.ok(mobileCheckout.includes("read-only"));
  assert.ok(!mobileCheckout.includes("createCheckoutOrder"));
});
