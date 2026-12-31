import assert from "node:assert/strict";
import fs from "node:fs";
import Module, { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";

/**
 * Runs the real mobile API client and token storage in Node. Only the native modules and the
 * network are simulated, so this does not replace a check on a real Android or iOS device.
 */
type Reply = { status: number; body: unknown };
type Call = { path: string; headers: Headers; body: Record<string, unknown> | undefined };
type Handler = (call: Call) => Reply | Promise<Reply>;

const platform = { OS: "android" };
const keychain = new Map<string, string>();
const nativeModules: Record<string, unknown> = {
  "react-native": { Platform: platform },
  "expo-secure-store": {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1,
    getItemAsync: async (key: string) => keychain.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => void keychain.set(key, value),
    deleteItemAsync: async (key: string) => void keychain.delete(key),
  },
};

const loader = Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown };
const originalLoad = loader._load;
loader._load = function (request, ...rest) {
  return request in nativeModules ? nativeModules[request] : originalLoad.call(this, request, ...rest);
};

const load = createRequire(__filename);
const LIB = path.resolve(__dirname, "../mobile/src/lib");

/** Loads the client with empty memory, as when the app is closed and opened again. */
function openApp() {
  for (const key of Object.keys(load.cache)) {
    if (key.startsWith(LIB)) delete load.cache[key];
  }
  return load(path.join(LIB, "mobile-api.ts"));
}

const ok = (data: unknown): Reply => ({ status: 200, body: { success: true, data } });
const fail = (status: number, code: string, message = code, details?: unknown): Reply => ({
  status,
  body: { success: false, error: { code, message, details } },
});
const member = { id: "u1", name: "Asha Rao", email: "a@example.com", role: "member", accountStatus: "active", emailVerified: true };
const tokens = (n: number, rememberMe = true) => ({
  accessToken: `access-${n}`,
  refreshToken: `refresh-${n}`,
  tokenType: "Bearer",
  accessExpiresIn: "15m",
  accessExpiresInSeconds: 900,
  rememberMe,
});

async function withBackend(handler: Handler, run: (calls: Call[]) => Promise<void>) {
  const calls: Call[] = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const call: Call = {
      path: new URL(String(input)).pathname.replace("/api/v1", ""),
      headers: new Headers(init?.headers),
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    };
    calls.push(call);
    const reply = await handler(call);
    return new Response(JSON.stringify(reply.body), { status: reply.status });
  }) as typeof fetch;
  keychain.clear();
  platform.OS = "android";
  try {
    await run(calls);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

const login = (app: ReturnType<typeof openApp>, rememberMe = true) =>
  app.mobileApi.login({ email: " a@example.com ", password: "ValidPass1!", rememberMe });

for (const os of ["android", "ios"]) {
  test(`${os}: a remembered login survives closing the app and rotates its tokens`, async () => {
    await withBackend(
      ({ path: p, headers }) => {
        if (p === "/auth/login") return ok({ user: member, tokens: tokens(1) });
        if (p === "/auth/refresh") return ok({ user: member, tokens: tokens(2) });
        return headers.get("authorization") === "Bearer access-2" ? ok({ user: member }) : fail(401, "TOKEN_EXPIRED");
      },
      async (calls) => {
        platform.OS = os;
        await login(openApp());
        assert.equal(calls[0].headers.get("x-client-platform"), "mobile");
        assert.equal(calls[0].headers.get("x-app-platform"), os);
        assert.equal(calls[0].body?.email, "a@example.com");

        const res = await openApp().mobileApi.me();
        assert.equal(res.user.id, "u1");
        assert.deepEqual([...keychain.values()], ["refresh-2"]);
      }
    );
  });
}

test("a login that is not remembered is never written to the device", async () => {
  await withBackend(
    () => ok({ user: member, tokens: tokens(1, false) }),
    async () => {
      await login(openApp(), false);
      assert.equal(keychain.size, 0);
    }
  );
});

test("a backend outage during refresh keeps the saved session and does not report it as expired", async () => {
  let down = true;
  await withBackend(
    ({ path: p, headers }) => {
      if (p === "/auth/login") return ok({ user: member, tokens: tokens(1) });
      if (p === "/auth/refresh") return down ? fail(503, "UNAVAILABLE") : ok({ user: member, tokens: tokens(2) });
      return headers.get("authorization") === "Bearer access-2" ? ok({ user: member }) : fail(401, "TOKEN_EXPIRED");
    },
    async () => {
      const app = openApp();
      let expired = 0;
      app.onMobileSessionInvalidated(() => (expired += 1));
      await login(app);
      // Covers both an expired access token and a fresh start with no access token.
      await assert.rejects(app.mobileApi.me(), { code: "SESSION_CHECK_UNAVAILABLE" });
      await assert.rejects(openApp().mobileApi.me(), { code: "SESSION_CHECK_UNAVAILABLE" });
      assert.deepEqual([...keychain.values()], ["refresh-1"]);
      assert.equal(expired, 0);

      down = false;
      assert.equal((await app.mobileApi.me()).user.id, "u1");
    }
  );
});

test("a session rejected by the backend is cleared and reported once for concurrent requests", async () => {
  await withBackend(
    ({ path: p }) =>
      p === "/auth/login" ? ok({ user: member, tokens: tokens(1) }) : fail(401, "SESSION_REVOKED", "Session ended."),
    async (calls) => {
      const app = openApp();
      let expired = 0;
      app.onMobileSessionInvalidated(() => (expired += 1));
      await login(app);
      const results = await Promise.allSettled([app.mobileApi.me(), app.mobileApi.getOverview()]);
      assert.ok(results.every((result) => result.status === "rejected"));
      assert.equal(calls.filter((call) => call.path === "/auth/refresh").length, 1);
      assert.equal(expired, 1);
      assert.equal(keychain.size, 0);
    }
  );
});

test("logout clears the device before the backend answers and a late refresh cannot undo it", async () => {
  let finishRefresh: (reply: Reply) => void = () => {};
  await withBackend(
    ({ path: p }) => {
      if (p === "/auth/login") return ok({ user: member, tokens: tokens(1) });
      if (p === "/auth/refresh") return new Promise<Reply>((resolve) => (finishRefresh = resolve));
      if (p === "/auth/logout") return ok({ loggedOut: true });
      return fail(401, "TOKEN_EXPIRED");
    },
    async (calls) => {
      const app = openApp();
      let expired = 0;
      app.onMobileSessionInvalidated(() => (expired += 1));
      await login(app);
      const pending = assert.rejects(app.mobileApi.me());
      while (!calls.some((call) => call.path === "/auth/refresh")) await new Promise((r) => setTimeout(r, 1));

      await app.mobileApi.logout();
      const logout = calls.find((call) => call.path === "/auth/logout");
      assert.equal(logout?.headers.get("authorization"), "Bearer access-1");
      assert.deepEqual(logout?.body, { refreshToken: "refresh-1" });

      finishRefresh(ok({ user: member, tokens: tokens(2) }));
      await pending;
      assert.equal(keychain.size, 0);
      assert.equal(expired, 0);
    }
  );
});

test("registration closes its temporary session and leaves nothing on the device", async () => {
  await withBackend(
    ({ path: p }) =>
      p === "/auth/register" ? ok({ user: member, tokens: tokens(1) }) : ok({ loggedOut: true }),
    async (calls) => {
      const password = "ValidPass1!";
      await openApp().mobileApi.register({ name: "Asha Rao", email: "a@example.com", password, confirmPassword: password });
      assert.deepEqual(calls.map((call) => call.path), ["/auth/register", "/auth/logout"]);
      assert.equal(calls[1].headers.get("authorization"), "Bearer access-1");
      assert.equal(keychain.size, 0);
    }
  );
});

test("accounts that are not members are refused and their session is closed", async () => {
  await withBackend(
    ({ path: p }) =>
      p === "/auth/login" ? ok({ user: { ...member, role: "admin" }, tokens: tokens(1) }) : ok({ loggedOut: true }),
    async (calls) => {
      await assert.rejects(login(openApp()), { code: "MEMBER_ONLY_APP" });
      assert.equal(calls[1].path, "/auth/logout");
      assert.equal(keychain.size, 0);
    }
  );
});

test("errors are understandable and invalid logins never trigger a refresh", async () => {
  const replies = [
    fail(401, "INVALID_CREDENTIALS", "Invalid email or password."),
    fail(400, "VALIDATION_ERROR", "Request validation failed.", [{ field: "token", message: "Reset token has expired." }]),
  ];
  await withBackend(
    () => replies.shift() as Reply,
    async (calls) => {
      const app = openApp();
      const messageOf = (promise: Promise<unknown>) =>
        promise.then(() => assert.fail("expected an error"), (err) => app.getMobileErrorMessage(err));
      assert.equal(await messageOf(login(app)), "Invalid email or password.");
      assert.equal(
        await messageOf(app.mobileApi.resetPassword({ token: "x", newPassword: "y", confirmNewPassword: "y" })),
        "Reset token has expired."
      );
      assert.equal(calls.length, 2);
    }
  );
});

test("the mobile client waits longer than the backend's slow first response", () => {
  const source = fs.readFileSync(path.join(LIB, "mobile-api.ts"), "utf8");
  assert.match(source, /DEFAULT_TIMEOUT_MS = 30_000/);
});
