# GYMMY Frontend & Mobile Integration — Developer Handover Guide

**Project:** GYMMY  
**Backend Production URL:** `https://gymmy-backend.vercel.app`  
**Backend Admin Console URL:** `https://gymmy-backend.vercel.app/admin`  
**Frontend Beta URL:** `https://gymmy-beta.vercel.app`  
**Working Scope:** Local integration completed across Web (`C:\Users\pc\Desktop\gymmy-frontend\Gymmy`), Mobile (`C:\Users\pc\Desktop\gymmy-frontend\Gymmy\mobile`), and local native-auth security hardening/test updates in Backend (`C:\Users\pc\Desktop\gymmy-backend`). **No changes have been committed, pushed, or deployed.**

---

## 1. Project Overview

GYMMY consists of three tightly coordinated applications:

1. **GYMMY Web Frontend (`C:\Users\pc\Desktop\gymmy-frontend\Gymmy`)**: Next.js 16.5.3 website and member dashboard (`/` marketing pages, `/programs`, `/nutrition`, `/pricing`, `/contact`, `/login`, `/register`, `/forgot-password`, `/reset-password`, and protected `/dashboard/*`). Uses a same-origin API proxy (`/api/v1/[...path]`) to forward browser requests with HttpOnly cookies and CSRF tokens to the GYMMY backend.
2. **GYMMY Mobile App (`C:\Users\pc\Desktop\gymmy-frontend\Gymmy\mobile`)**: Expo SDK 58 + Expo Router + React Native 0.88 application sharing core domain models, validation, and static fallback catalogues with the web app via `@core/*` (`../src/core/*`). Communicates directly with the backend via native Bearer-token authentication (`X-Client-Platform: mobile`) and OS-encrypted `expo-secure-store` refresh-token persistence, with read-only billing.
3. **GYMMY Backend & Admin Console (`C:\Users\pc\Desktop\gymmy-backend`)**: Authoritative Next.js API + MongoDB + Mongoose backend (`d5b7d21` deployed baseline on `main`), hosting all `/api/v1/*` endpoints and the Super Admin / Admin console at `/admin`.

---

## 2. Repository Structure

### Web & Shared Core (`C:\Users\pc\Desktop\gymmy-frontend\Gymmy`)

```text
Gymmy/
├── .env.example
├── next.config.ts
├── package.json
├── tsconfig.json
├── docs/
│   ├── FRONTEND_BACKEND_REQUIREMENTS.md
│   ├── GYMMY_FULLSTACK_INTEGRATION_BASELINE_REPORT.md
│   └── GYMMY_FRONTEND_INTEGRATION_HANDOVER.md
├── GYMMY_FRONTEND_INTEGRATION_REPORT.md
├── tests/
│   └── proxy-and-auth.test.ts
├── src/
│   ├── app/
│   │   ├── (auth)/              # login, register, forgot-password, reset-password
│   │   ├── (site)/              # public website, programs, nutrition, pricing, checkout, contact
│   │   ├── admin/layout.tsx     # redirects /admin/* -> https://gymmy-backend.vercel.app/admin
│   │   ├── api/v1/[...path]/route.ts
│   │   └── dashboard/           # layout.tsx (SSR cookie gate) + charts, nutrition, payments, programs, settings, subscription
│   ├── components/
│   │   ├── auth/                # auth-shell, login-form, register-form, forgot-password-form, reset-password-form
│   │   ├── checkout/checkout-flow.tsx
│   │   ├── console/             # console-shell, charts, data-table, nav, primitives, status
│   │   ├── contact/contact-form.tsx
│   │   ├── dashboard/           # overview-client, my-programs, workout-charts, guide-library, subscription-manager, payments-client, profile-form
│   │   ├── home/, layout/, marketing UI primitives
│   ├── core/
│   │   ├── api/contracts.ts
│   │   ├── config/              # site.ts, pricing.ts
│   │   ├── data/                # public static fallback catalogues (programs.ts, nutrition.ts, faqs.ts, marketing.ts)
│   │   ├── logic/               # auth.ts (form validation + BackendUserDto mapping), programs.ts, nutrition.ts, subscription.ts
│   │   ├── models/              # member-api.ts, user.ts, program.ts, nutrition.ts, subscription.ts, workout-log.ts
│   │   └── services/            # auth-service.ts, web-auth-service.ts, index.ts (legacy demo-auth-service.ts unreferenced)
│   └── lib/
│       ├── api-proxy.ts         # same-origin proxy validation, allowlist, header/cookie forwarding, timeout handling
│       ├── backend-config.ts    # GYMMY_BACKEND_URL & NEXT_PUBLIC_ADMIN_URL resolution
│       ├── web-api.ts           # central browser API client, CSRF management, single-flight refresh
│       ├── member-api.ts        # typed member dashboard API methods
│       ├── use-session.ts       # React session subscription hook
│       └── safe-next.ts
```

### Mobile App (`C:\Users\pc\Desktop\gymmy-frontend\Gymmy\mobile`)

```text
mobile/
├── .env.example
├── app.json                     # scheme: "gymmy", expo-secure-store plugin, typedRoutes
├── package.json
├── tsconfig.json
└── src/
    ├── app/
    │   ├── _layout.tsx          # AuthProvider + router shell
    │   ├── (tabs)/              # index, programs, nutrition, progress, profile
    │   ├── dashboard/           # index, programs, subscription, payments, settings
    │   ├── progress/log.tsx
    │   ├── programs/[slug].tsx
    │   ├── nutrition/[slug].tsx
    │   ├── login.tsx, register.tsx, forgot-password.tsx, reset-password.tsx
    │   ├── checkout.tsx         # read-only notice directing checkout to website
    │   ├── menu.tsx, pricing.tsx, contact.tsx, about.tsx, how-it-works.tsx
    ├── components/              # console.tsx (auth + unverified gate), dashboard.tsx, plans.tsx, home.tsx, ui.tsx, forms.tsx
    ├── lib/
    │   ├── mobile-api.ts        # Bearer transport, X-Client-Platform: mobile, single-flight refresh, member APIs
    │   ├── secure-tokens.ts     # memory access token + Expo SecureStore refresh token
    │   └── navigation.ts        # MEMBER_NAV, safeNextPath, useGo
    └── state/
        └── auth-store.tsx       # AuthProvider hydration, restricted/non-member enforcement, logout cleanup
```

---

## 3. Technology Stack

| Layer | Technology & Verified Version |
|---|---|
| Web framework | `next` `16.5.3` (App Router, `cacheComponents: true`, `partialPrefetching: true`), `react` `19.3.1`, `react-dom` `19.3.1` |
| Web styling & motion | `tailwindcss` `4.3.3`, `@tailwindcss/turbopack` `4.3.3`, `framer-motion` `^15.0.3`, `lucide-react` `^1.96.0` |
| Web tooling | `typescript` `^5`, `eslint` `^10`, `eslint-config-next` `16.5.3` |
| Mobile framework | `expo` `~58.1.5` (SDK `58.0.0`), `expo-router` `~58.1.2`, `react-native` `0.88.2`, `react` `19.3.0` |
| Mobile storage & UI | `expo-secure-store` `~58.0.4`, `@expo-google-fonts/barlow-condensed`, `@expo-google-fonts/geist`, `lucide-react-native` `^1.96.0`, `react-native-svg` `15.16.0` |
| Mobile tooling | `typescript` `~6.0.3`, `eslint` `^9.39.5`, `eslint-config-expo` `~58.0.4` |
| Backend | Next.js `16.5.3`, MongoDB / Mongoose, Argon2id password hashing, JWT access tokens, SHA-256 hashed rotating refresh tokens |

---

## 4. Frontend Design Preservation

The existing GYMMY visual design system (editorial dark theme `ink`/`coal`/`graphite` surfaces, `bone`/`fog`/`smoke` typography, `ember` accent, typography scale, spacing, animations, public pages, and mobile tabs/drawer layouts) was preserved intact.

**Important rule for future developers:** **Do not redesign or visually alter the existing GYMMY website or mobile application without explicit approval.** Only load/empty/error/authentication state components matching existing UI primitives were wired to backend responses.

---

## 5. Backend Architecture

- **Authoritative Backend:** `https://gymmy-backend.vercel.app` (local source at `C:\Users\pc\Desktop\gymmy-backend`).
- **Two Client Contracts:**
  - **Browser Web (`X-Client-Platform: web` / omitted):** Uses `HttpOnly` cookies (`gymmy_access`, `gymmy_refresh`) plus double-submit CSRF cookie + `X-CSRF-Token` header (`gymmy_csrf`). CORS enforces strict origin allowlist (`403 CORS_ORIGIN_DENIED`).
  - **Native Mobile (`X-Client-Platform: mobile`):** Returns `data.tokens` (`accessToken`, `refreshToken`, `tokenType: "Bearer"`, `accessExpiresIn`, `accessExpiresInSeconds`, `rememberMe`) in JSON and sets zero cookies. Backend `resolveClientPlatform(req, env)` rejects `X-Client-Platform: mobile` with `403 NATIVE_AUTH_BROWSER_FORBIDDEN` if any browser metadata header (`origin`, `referer`, `sec-fetch-site`, `sec-fetch-mode`, `sec-fetch-dest`) or auth/CSRF cookie is present.
- **Authorization & Isolation:** Member endpoints derive `userId` exclusively from `auth.userId` after DB lookup in `authenticateRequest`; role, account status, and entitlements are resolved server-side per request (`EntitlementService`).
- **Admin Boundary:** Hosted at `https://gymmy-backend.vercel.app/admin`. Public web routes `/admin/*` immediately server-redirect there via `src/app/admin/layout.tsx`, and the web proxy blocks `/api/v1/admin/*` and `/api/v1/webhooks/*`.

---

## 6. Web Integration Architecture

```mermaid
flowchart LR
  Browser["Browser (gymmy-beta / localhost:3000)"] -->|"Same-origin cookies + X-CSRF-Token"| Proxy["Next.js /api/v1/[...path]"]
  Proxy -->|"Checks same-origin, allowlist root segment, blocks X-Client-Platform: mobile, 15s timeout"| Backend["GYMMY Backend /api/v1/*"]
  Backend -->|"Set-Cookie rewritten (strip Domain; strip Secure on local HTTP)"| Proxy
  Proxy -->|"Cache-Control: no-store + JSON envelope"| Browser
```

- **Proxy implementation ([`src/lib/api-proxy.ts`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/lib/api-proxy.ts), [`src/app/api/v1/[...path]/route.ts`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/app/api/v1/[...path]/route.ts)):**
  - Enforces path segment sanitization (blocks traversal/encoding tricks) and restricts root segments to `health`, `auth`, `users`, `member`, `programs`, `nutrition`, `membership`, and `contact` (`403 API_PATH_NOT_ALLOWED` for `/admin/*` or `/webhooks/*`).
  - Blocks browser requests attempting to pass non-web `X-Client-Platform` (`403 NATIVE_PLATFORM_FORBIDDEN`).
  - Enforces `isSameOriginRequest(req)` across proxy requests (`sec-fetch-site: cross-site`, mismatched `origin` or `referer` -> `403 ORIGIN_NOT_ALLOWED`).
  - Forwards strictly allowlisted request headers (`content-type`, `cookie`, `x-csrf-token`, `idempotency-key`, `x-idempotency-key`, `x-request-id`, `accept`).
  - Uses an `AbortController` timeout (`15000ms` default -> `504 BACKEND_TIMEOUT`; network failures -> `502 BACKEND_UNAVAILABLE`).
  - Sets `Cache-Control: no-store` by default and rewrites `Set-Cookie` headers cleanly (`Domain=` stripped; `Secure` stripped only when the frontend request itself is plain HTTP).
- **Web API & Session ([`src/lib/web-api.ts`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/lib/web-api.ts), [`src/core/services/web-auth-service.ts`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/core/services/web-auth-service.ts)):**
  - Bootstraps CSRF token via `GET /api/v1/auth/csrf` when needed for mutations and sends `X-CSRF-Token`.
  - Runs single-flight `POST /api/v1/auth/refresh` on `401`, retrying once before broadcasting session invalidation.
  - Protects `/dashboard/*` with both server-side cookie/session verification in [`src/app/dashboard/layout.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/app/dashboard/layout.tsx) (inside `<Suspense>` for `cacheComponents: true` compatibility) and client-side redirect guard in [`ConsoleShell`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/components/console/console-shell.tsx).

---

## 7. Mobile Integration Architecture

- **Native Client ([`mobile/src/lib/mobile-api.ts`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/lib/mobile-api.ts)):**
  - Targets `EXPO_PUBLIC_API_BASE_URL` (defaults to `https://gymmy-backend.vercel.app`) directly over HTTPS without browser `Origin` or cookies.
  - Sends `X-Client-Platform: mobile` and `Authorization: Bearer <accessToken>`.
- **Token Storage ([`mobile/src/lib/secure-tokens.ts`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/lib/secure-tokens.ts)):**
  - Keeps short-lived `accessToken` strictly in process memory (`inMemoryAccessToken`).
  - Persists `refreshToken` only in `expo-secure-store` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`) when `rememberMe: true`; otherwise keeps refresh tokens in memory only. Never uses `AsyncStorage`.
- **Single-Flight Refresh & Concurrency:**
  - `refreshMobileTokens()` shares a single in-flight `refreshPromise` across concurrent `401` responses, includes a generated `Idempotency-Key` (`mob_...`, >= 16 chars), rotates & replaces stored tokens on `200`, retries eligible requests at most once (`_retried: true`), and clears tokens + notifies `AuthProvider` on terminal auth failures (`TERMINAL_AUTH_CODES` / `401` / `403`).
- **Deep Links & Read-Only Billing:**
  - Scheme `"gymmy"` configured in `mobile/app.json` for Expo Router screens.
  - [`mobile/src/app/checkout.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/checkout.tsx) displays a read-only notice directing checkout to the website; [`mobile/src/app/dashboard/subscription.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/dashboard/subscription.tsx) and [`payments.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/dashboard/payments.tsx) only perform `GET` reads.

---

## 8. Authentication Workflows

1. **Registration (`POST /api/v1/auth/register`):**
   - Backend creates a new member with `accountStatus: "pending_verification"`, `emailVerified: false`, and an initial `restrictedSession: true`.
   - Both Web (`webAuthService.register`) and Mobile (`mobileApi.register`) immediately revoke that registration-created restricted session via `POST /api/v1/auth/logout` (failing safely if revocation fails), clear any transient CSRF/tokens, keep the user signed out, and navigate to `/login?registered=1`.
2. **Login (`POST /api/v1/auth/login`):**
   - Active and newly registered (`pending_verification` / `!emailVerified`) members authenticate cleanly and are redirected to `/dashboard` (or web admins to `https://gymmy-backend.vercel.app/admin`; mobile rejects non-members with `403 MEMBER_ONLY_APP` after revoking session).
   - **Current Rollout Policy:** Frontend email-verification gating on login and dashboard navigation is temporarily disabled so registered members can access their own Overview, My Programs, Workout Charts, Nutrition, Subscription, Payments, and Profile Settings immediately. Authoritative backend authorization still isolates data per `auth.userId` and restricts trial/enrollment/checkout mutations (`403 EMAIL_VERIFICATION_REQUIRED`) until verification is enabled.
3. **Logout (`POST /api/v1/auth/logout`):**
   - Web sends CSRF-protected `POST /api/v1/auth/logout`, clears CSRF/session state upon backend confirmation (surfacing network errors cleanly without falsely claiming revocation), and redirects to `/login`.
   - Mobile sends `{ refreshToken }` + `Bearer` token to `POST /api/v1/auth/logout`, clears memory + `SecureStore`, and resets `AuthProvider`.
4. **Forgot / Reset Password (`POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`):**
   - Wired on Web and Mobile with backend 12-character password policy validation (`validateResetPasswordForm`).
5. **Email Verification (Deferred):**
   - Verification screens (`/verify-email`), verification-token inputs, and `resend-verification` UI/API calls are intentionally omitted until Resend email delivery is enabled in a future phase.

---

## 9. Member Dashboard

| Section | Web Files | Mobile Files | Backend APIs | Loading / Empty / Limitations |
|---|---|---|---|---|
| **Overview** | [`overview-client.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/components/dashboard/overview-client.tsx) | [`dashboard/index.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/dashboard/index.tsx) | `GET /member/overview` | Shows loading/error banners; falls back to empty state without fabricating stats; notes if billing snapshot is unavailable. |
| **My Programs** | [`my-programs.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/components/dashboard/my-programs.tsx) | [`dashboard/programs.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/dashboard/programs.tsx) | `GET /programs`, `GET/POST/PATCH /member/enrollments`, `POST /member/program-sessions` | Empty state when catalogue/enrollments empty; session completion is one-way (no backend undo endpoint). |
| **Workout Charts / Progress** | [`workout-charts.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/components/dashboard/workout-charts.tsx) | [`(tabs)/progress.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/(tabs)/progress.tsx), [`progress/log.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/progress/log.tsx) | `GET /member/progress`, `GET/POST/DELETE /member/workouts` | Real chart/log empty states; no fabricated history or synthetic breakdowns. |
| **Nutrition Guides** | [`guide-library.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/components/dashboard/guide-library.tsx) | [`(tabs)/nutrition.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/(tabs)/nutrition.tsx), [`nutrition/[slug].tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/nutrition/[slug].tsx) | `GET /member/nutrition`, `GET /member/nutrition/:slug` | Enforces backend access/lock flags; empty state when backend catalogue unpublished. |
| **Subscription** | [`subscription-manager.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/components/dashboard/subscription-manager.tsx) | [`dashboard/subscription.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/dashboard/subscription.tsx) | `GET /member/membership`, `GET /member/subscriptions`, `POST /member/membership/trial`, `POST /member/membership/cancel` | Mobile is strictly read-only (`GET` only); web handles `503` unconfigured provider honestly without fake active plans. |
| **Payment History** | [`payments-client.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/components/dashboard/payments-client.tsx) | [`dashboard/payments.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/dashboard/payments.tsx) | `GET /member/payments` | Displays verified payment fields only; no fabricated receipt downloads (no receipt endpoint yet). |
| **Profile Settings** | [`profile-form.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/src/components/dashboard/profile-form.tsx) | [`dashboard/settings.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/dashboard/settings.tsx), [`(tabs)/profile.tsx`](file:///C:/Users/pc/Desktop/gymmy-frontend/Gymmy/mobile/src/app/(tabs)/profile.tsx) | `PATCH /users/profile`, `POST /users/email-change`, `POST /auth/change-password`, `GET /auth/sessions`, `DELETE /auth/sessions/:id`, `POST /auth/logout-all`, `DELETE /users/account` | Updates only backend-whitelisted profile fields; revokes sessions cleanly. |

---

## 10. API Integration Reference

All endpoints below are verified in `gymmy-backend` and integrated in `web-api.ts` / `web-auth-service.ts` / `member-api.ts` and `mobile-api.ts`:

| Method | Exact Backend Path (`/api/v1/...`) | Purpose | Auth | Client Usage | Notes |
|---|---|---|---|---|---|
| `GET` | `/health` | Backend health/DB status | Public | Ops/check | May return `503` when serverless DB is cold |
| `GET` | `/auth/csrf` | Issue CSRF cookie + token | Public | Web | Used by `ensureCsrfToken()` |
| `POST` | `/auth/register` | Create member account | Public | Web, Mobile | Revokes initial restricted session via `/auth/logout` |
| `POST` | `/auth/login` | Authenticate user | Public | Web, Mobile | Mobile sends `X-Client-Platform: mobile` |
| `POST` | `/auth/refresh` | Rotate session tokens | Cookie+CSRF / Refresh body | Web, Mobile | Mobile includes `Idempotency-Key` |
| `POST` | `/auth/logout` | Revoke current session | Cookie+CSRF / Bearer+body | Web, Mobile | Clears cookies (Web) or tokens (Mobile) |
| `POST` | `/auth/logout-all` | Revoke all device sessions | Session+CSRF | Web | Used in Profile Settings |
| `GET` | `/auth/me` | Get user + entitlements | Session | Web SSR+Client, Mobile | Authoritative identity check |
| `GET` | `/auth/sessions` | List active sessions | Session | Web, Mobile | Session management |
| `DELETE` | `/auth/sessions/:id` | Revoke single session | Session+CSRF | Web, Mobile | Session management |
| `POST` | `/auth/change-password` | Update password | Session+CSRF | Web | Rotates tokens/sessions |
| `POST` | `/auth/forgot-password` | Request reset email | Public | Web, Mobile | Always generic response |
| `POST` | `/auth/reset-password` | Reset via token | Public | Web, Mobile | Enforces 12-char min password |
| `GET` | `/programs`, `/programs/:slug` | Public program catalogue | Public | Web, Mobile | Public pages retain static fallback |
| `GET` | `/nutrition`, `/nutrition/:slug` | Public nutrition catalogue | Public | Web | Public pages retain static fallback |
| `GET` | `/membership/plans` | Public plan catalogue | Public | Web | Public `/pricing` retains static fallback |
| `GET` | `/member/overview` | Member dashboard summary | Member Session | Web, Mobile | Used on Overview |
| `GET/POST/PATCH` | `/member/enrollments`, `/member/enrollments/:id` | List/create/update enrollments | Verified Member | Web, Mobile | Server checks entitlements |
| `POST` | `/member/program-sessions` | Record completed session | Verified Member | Web, Mobile | One-way session logging |
| `GET` | `/member/progress` | Weekly progress summary | Member Session | Web, Mobile | Empty-safe |
| `GET/POST/DELETE` | `/member/workouts`, `/member/workouts/:id` | Workout history CRUD | Member Session | Web, Mobile | Ownership enforced per `userId` |
| `GET` | `/member/nutrition`, `/member/nutrition/:slug` | Member nutrition guides + access | Member Session | Web, Mobile | Locked content handled honestly |
| `GET` | `/member/membership` | Current membership & eligibility | Member Session | Web, Mobile | Mobile read-only |
| `POST` | `/member/membership/trial`, `/checkout`, `/cancel` | Trial start / order / cancel | Verified Member | Web only | Checkout requires Razorpay config |
| `GET` | `/member/subscriptions` | Subscription records | Member Session | Web, Mobile | Historical + current records |
| `GET` | `/member/payments` | Payment history | Member Session | Web, Mobile | Read-only; no receipts API |
| `PATCH` | `/users/profile` | Update personal settings | Member Session+CSRF | Web, Mobile | No role/status fields accepted |
| `POST` | `/users/email-change` | Request email change | Member Session+CSRF | Web | Verification completion in later phase |
| `DELETE` | `/users/account` | Delete member account | Member Session+CSRF | Web | Requires password + `"DELETE"` |
| `POST` | `/contact` | Submit support/enquiry form | Public | Web, Mobile | Returns enquiry reference |

---

## 11. Environment Setup

### Web (`.env.local`, server-only unless prefixed `NEXT_PUBLIC_`)

- `GYMMY_BACKEND_URL=https://gymmy-backend.vercel.app` *(Server-only; set to `http://localhost:3001` or local backend port during local backend development. Never use `NEXT_PUBLIC_` for backend secrets.)*
- `NEXT_PUBLIC_ADMIN_URL=https://gymmy-backend.vercel.app/admin` *(Public destination for `/admin` redirect.)*

### Mobile (`mobile/.env`, public Expo client config)

- `EXPO_PUBLIC_API_BASE_URL=https://gymmy-backend.vercel.app` *(Embedded in mobile bundle; set to LAN IP / tunnel URL for local backend testing on physical devices.)*

Never copy MongoDB URIs, `JWT_*`, `REFRESH_TOKEN_SECRET`, cookie secrets, Razorpay keys, or Resend keys into either frontend environment.

---

## 12. Installation & Development Commands

```powershell
# Web (from C:\Users\pc\Desktop\gymmy-frontend\Gymmy)
npm install
npm run dev
npx tsc --noEmit
npm run lint
npm run build
# Run proxy & auth unit tests (using workspace/backend tsx runner):
& "C:\Users\pc\Desktop\gymmy-backend\node_modules\.bin\tsx.cmd" --test tests/proxy-and-auth.test.ts

# Mobile (from C:\Users\pc\Desktop\gymmy-frontend\Gymmy\mobile)
npm install
npm run typecheck
npm run lint
npx expo config --type public
npm run start
```

---

## 13. Security Rules (Mandatory)

1. Never store JWTs, access tokens, or refresh tokens in browser `localStorage` or `sessionStorage`.
2. Never store mobile access or refresh tokens in `AsyncStorage` (`expo-secure-store` with `WHEN_UNLOCKED_THIS_DEVICE_ONLY` is required for persisted refresh tokens; access tokens remain in RAM only).
3. Never call the backend directly from browser code with cross-origin cookies; always go through `/api/v1/*`.
4. Never weaken CSRF, Origin validation, SameSite cookie settings, or proxy allowlists (`ALLOWED_ROOT_SEGMENTS` blocks `/admin/*` and `/webhooks/*`; proxy blocks `X-Client-Platform: mobile`).
5. Never expose `X-Client-Platform: mobile` native tokens to browser origins/cookies.
6. Never trust frontend-supplied user IDs, roles, or subscription flags; `/auth/me` and member APIs remain authoritative.
7. Never fabricate fake subscription status, mock workouts, mock payments, or fake email verification states.
8. Keep mobile billing strictly read-only.

---

## 14. Existing Backend Deployment (Verified Baseline)

- **Git Branch & Commit:** `main` @ `d5b7d21`
- **Production URL:** `https://gymmy-backend.vercel.app`
- **Admin Console URL:** `https://gymmy-backend.vercel.app/admin`
- **Health Endpoint:** `GET https://gymmy-backend.vercel.app/api/v1/health` (probe returned `503` on cold DB state; public endpoints `/api/v1/auth/csrf`, `/api/v1/programs`, `/api/v1/membership/plans` returned `200`).
- **Note on Local Backend Security Hardening:** Local `gymmy-backend` includes uncommitted `X-Client-Platform: mobile` browser-exclusion hardening in `auth.handlers.ts` + fixed `tests/mobile-auth.security.test.ts` (22/22 tests passing locally). Those backend changes have **not** been pushed or deployed yet.

---

## 15. Known Limitations & Pending Work

1. **Resend email delivery is not configured in Production** and email verification UI (`/verify-email`, resend verification) is intentionally deferred.
2. **Unverified members & backend action gates:** New registered members (`emailVerified: false`) can sign in and access basic dashboard reads, manual workout logging, and profile management; however, backend handlers still enforce `403 EMAIL_VERIFICATION_REQUIRED` on email-gated mutations (trial start, paid checkout, program enrollment, email change) until Resend verification is enabled.
3. **Production Razorpay credentials are not configured:** Web checkout order initiation returns backend `503` / unconfigured state when disabled; mobile billing is read-only by design.
4. **Production catalogue & plans are currently empty:** Live probes of `GET /api/v1/programs` and `GET /api/v1/membership/plans` returned empty arrays (`[]`). Public pages preserve static `@core/data/*` marketing content as fallback; member dashboards show empty states.
5. **Payment receipt downloads unavailable:** Backend does not provide a receipt download endpoint.
6. **Program session completion has no undo endpoint:** Session completion is irreversible through the current API.
7. **Live production mobile auth dependency:** Production `https://gymmy-backend.vercel.app` deployment must be separately reviewed and deployed after approving local `gymmy-backend` changes before live production mobile login/refresh can be end-to-end verified against production.

---

## 16. Future Integration Roadmap

1. **Deploy & Verify Backend Mobile Auth Changes** after review (`auth.handlers.ts` + test suite in `gymmy-backend`).
2. **Configure Resend & Email Verification Flow:** Implement `/verify-email`, verification-token submission, and resend-verification rate-limited UI once Resend is active.
3. **Configure Razorpay Production Credentials & Plan Publishing:** Publish plans/programmes/nutrition guides via the Backend Admin Console and verify live web Razorpay checkout + webhooks.
4. **Receipt & Advanced Progress Endpoints:** Add receipt generation and granular category breakdowns if introduced in backend Phase 7+.

---

## 17. Troubleshooting

| Symptom | Cause | Resolution |
|---|---|---|
| `403 ORIGIN_NOT_ALLOWED` from `/api/v1/*` | Proxy called cross-origin or disallowed `Origin`/`Referer`/`Sec-Fetch-Site` | Ensure browser requests use same-origin `/api/v1/...` without spoofing external origins. |
| `403 NATIVE_PLATFORM_FORBIDDEN` on Web | `X-Client-Platform: mobile` sent through browser proxy | Remove `X-Client-Platform: mobile` from web calls; web must use cookie+CSRF auth. |
| `403 CSRF_TOKEN_INVALID` | Missing or stale `X-CSRF-Token` on mutating request | `web-api.ts` bootstraps `/auth/csrf`; clear stale cookies if testing local HTTP vs HTTPS. |
| `401` / Redirect loop on `/dashboard` | Expired refresh token or suspended/deleted account | `DashboardServerGate` + `ConsoleShell` redirect to `/login`. |
| `502 BACKEND_UNAVAILABLE` / `504 BACKEND_TIMEOUT` | Local/remote `GYMMY_BACKEND_URL` unreachable, cold DB timeout (>25s proxy / >30s client) | Verify `GYMMY_BACKEND_URL` in `.env.local`, backend health, and retry after cold start. |
| Empty Programmes / Plans in Dashboard | Published MongoDB collections are empty | Publish records via `https://gymmy-backend.vercel.app/admin`; never fall back to fake member data. |
| Mobile `refresh_token` missing after restart | User signed in with `Keep me signed in` unchecked (`rememberMe: false`) | Expected security behavior: non-remembered sessions stay in RAM only. |

---

## 18. Developer Continuation Instructions

1. **Before editing:** Read this handover guide and inspect the target route/service in `Gymmy/src` or `Gymmy/mobile/src` alongside `C:\Users\pc\Desktop\gymmy-backend\src\lib\api-handlers\` and `src\lib\validation\` so every payload matches backend Zod schemas.
2. **Preserve visual identity:** Keep existing Tailwind classes, design tokens, animations, and mobile components.
3. **Respect auth boundaries:** Never store tokens in `localStorage` or `AsyncStorage`, never bypass `ConsoleShell` / `DashboardServerGate` / `ConsoleScreen`, and never route `/admin` or `/webhooks` through `/api/v1/[...path]`.
4. **Verify locally before proposing deployment:** Run web `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `tests/proxy-and-auth.test.ts`, and mobile `npm run typecheck`, `npm run lint`, `npx expo config --type public`, plus backend security Vitest suites when touching backend auth contracts.
5. **Update this single handover document** whenever endpoints, environment variables, or authentication flows change, and obtain explicit user approval before committing, pushing, or deploying.
