# GYMMY Full-Stack Frontend & Mobile Integration Baseline Report

**Date:** 2026-12-30  
**Repository Workspace:** `C:\Users\pc\Desktop\gymmy-frontend\Gymmy` (Website root + `mobile/`)  
**Git Branch / HEAD:** `main` @ `767c62e` (`origin/main` aligned)  
**Target Backend:** `https://gymmy-backend.vercel.app` (configurable locally via env vars)

## 1. Repository & Pre-Existing Working Tree Inventory

- `Gymmy` is a single unified Git repository (`https://github.com/alinmishra03/Gymmy.git`) containing the Next.js website at the root and Expo mobile app under `mobile/`.
- Pre-existing uncommitted change preserved cleanly and excluded from task commits:
  - `M package-lock.json` (`1 file changed, 129 deletions(-)`).

## 2. Website Frontend Baseline (`Gymmy`)

- **Framework Config (`next.config.ts`):** Next.js `16.5.3`, `cacheComponents: true`, `partialPrefetching: true`. Per `node_modules/next/dist/docs/app/api-reference/config/next-config-js/cacheComponents.md`, Route Handlers and pages must not export `runtime` or `dynamic` route segment configs when `cacheComponents` is enabled.
- **Authentication & State (`src/core/services/index.ts`, `src/lib/use-session.ts`):**
  - Currently wired to `demoAuthService` storing mock user state in browser `localStorage` (`gymmy_demo_session` / `gymmy_demo_user`) with client-side password simulation.
  - All member dashboard pages (`/dashboard`, `/dashboard/programs`, `/dashboard/charts`, `/dashboard/nutrition`, `/dashboard/subscription`, `/dashboard/payments`, `/dashboard/settings`), `/checkout`, and `/contact` use static `DEMO_*` data or local-only validation.
- **Admin Routes (`src/app/admin/*`, `src/core/config/site.ts`):**
  - Contains preview `/admin/*` pages backed by `DEMO_ADMIN_*` and a public `/admin` link in `FOOTER_COLUMNS`. These should be cleanly redirected to `https://gymmy-backend.vercel.app/admin` and the footer link removed.

## 3. Expo Mobile App Baseline (`Gymmy/mobile`)

- **Framework:** Expo SDK `~58.1.5`, Expo Router `~58.1.2`, React Native `0.88.2`, React `19.3.0`.
- **State (`mobile/src/state/demo-store.tsx`):**
  - Stores `member`, `signedIn`, `workouts`, and `settings` in `AsyncStorage` (`"gymmy.demo.v1"`).
  - `expo-secure-store` is not installed yet.
- **Admin Routes (`mobile/src/app/admin/*`, `mobile/src/app/menu.tsx`):**
  - Exposes demo Admin preview navigation in the mobile menu and `admin/` route group.

## 4. Integration Strategy & Known Limitations

1. **Website Authentication:** Add same-origin API proxy (`/api/v1/[...path]/route.ts`) forwarding requests cleanly to the Gymmy backend while keeping HttpOnly cookies and CSRF tokens strictly off JS-accessible storage. Implement restricted unverified session UX + resend verification + `/verify-email` route if verification links point to the website.
2. **Mobile Authentication:** Install `expo-secure-store`, implement in-memory access token + `SecureStore` refresh token + `X-Client-Platform: mobile` Bearer client with single-flight refresh rotation.
3. **Member Features & Honest Limitations:**
   - Replace demo member dashboard, program catalog/enrollments, workout logs/progress charts, nutrition guides, profile/settings, contact enquiry, subscription status, and payment history with real backend APIs.
   - Public backend catalog (`/api/v1/programs`, `/api/v1/nutrition`, `/api/v1/membership/plans`) currently returns `[]` on live `gymmy-backend.vercel.app` when unpublished in Admin CMS; member/public screens will handle empty backend datasets cleanly alongside backend API responses.
   - Razorpay checkout & Resend emails are environment-dependent (`RESEND_API_KEY` / `RAZORPAY_*` not yet configured on prod backend); UI surfaces clear unconfigured/unavailable status honestly without faking success. Mobile billing remains strictly read-only.
