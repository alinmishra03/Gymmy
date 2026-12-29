# Gymmy: Frontend Requirements for the Backend

This document describes what the finished Gymmy website and mobile app need from a backend: the data they show, what users submit, and what must be decided before we connect them.

It does **not** prescribe the backend. Architecture, database, API names and formats, technology and payment provider are the backend developer's decisions. Field names below are the ones the frontend uses today, given for reference only.

**In scope:** what exists in the code now. Features that don't exist are listed in section 4.

## 1. Where things stand

- **No backend calls exist.** Neither app sends anything to a server.
- **Website:** Next.js, in `src/`. **Mobile:** Expo / React Native (Android and iOS), in `mobile/`.
- **Shared code:** both apps use the types, sample data, prices and validation in `src/core/`.
- **Sign-in is a preview.** Any valid-looking email and password is accepted, and passwords are never sent or saved. The website keeps the preview profile (including name and email) in the browser. The mobile app keeps name, email, settings and logged workouts on the phone.
- **Only checkout asks for sign-in today.** Dashboard and admin pages open for anyone, with sample data. They need real protection before launch.
- **Nothing is locked by subscription today.** Programs carry an access label, but all content is visible to everyone.

In the tables below, "Authentication" means what the feature will need once it is live.

## 2. Pages and screens

Access: **Public**, **Member** (signed in) or **Admin**. "Same" means the mobile route matches the website route.

| Page | Website | Mobile | Access | Data today |
|---|---|---|---|---|
| Home | `/` | Same (Home tab) | Public | Static content, programs, guides, plans |
| Programs list | `/programs` | Same (tab) | Public | `src/core/data/programs.ts` |
| Program details | `/programs/[slug]` | Same | Public now, see 3.4 | `src/core/data/programs.ts` |
| Nutrition list | `/nutrition` | Same (tab) | Public | `src/core/data/nutrition.ts` |
| Nutrition guide | `/nutrition/[slug]` | Same | Public now, see 3.7 | `src/core/data/nutrition.ts` |
| How It Works, About | `/how-it-works`, `/about` | Same | Public | Static, no backend needed |
| Pricing and FAQ | `/pricing` | Same | Public | `src/core/config/pricing.ts`, `src/core/data/faqs.ts` |
| Contact | `/contact` | Same | Public | Form only |
| Login, register | `/login`, `/register` | Same | Public | Preview only |
| Forgot and reset password | `/forgot-password`, `/reset-password` | Same | Public | Preview only |
| Checkout | `/checkout` | Same | Member | `src/core/config/pricing.ts` |
| Dashboard overview | `/dashboard` | Same | Member | `src/core/data/dashboard-demo.ts` |
| My programs | `/dashboard/programs` | Same | Member | `src/core/data/dashboard-demo.ts` |
| Workout charts | `/dashboard/charts` | `/progress` (tab) | Member | `src/core/data/dashboard-demo.ts` |
| Log a workout | None | `/progress/log` | Member | Saved on the phone |
| Member nutrition guides | `/dashboard/nutrition` | `/nutrition` (tab) | Member | `src/core/data/nutrition.ts` |
| Subscription | `/dashboard/subscription` | Same | Member | `src/core/data/dashboard-demo.ts` |
| Payment history | `/dashboard/payments` | Same | Member | `src/core/data/dashboard-demo.ts` |
| Profile settings | `/dashboard/settings` | Same, plus `/profile` (tab) | Member | `src/core/data/dashboard-demo.ts` |
| Menu | Site header | `/menu` | Public | Navigation and sign-in state |
| Admin (8 pages) | `/admin` and sub-pages | Same | Admin | `src/core/data/admin-demo.ts` |

## 3. Requirements by feature

### 3.1. Registration, login and sign-out

| | |
|---|---|
| **Website** | `/login`, `/register` |
| **Mobile** | `/login`, `/register`; sign-out in `/menu` and `/profile` |
| **Required data** | Signed-in state and the member's profile (see 3.3) |
| **User actions** | **Register:** full name, email, password, confirm password, checkbox. **Log in:** email, password, "keep me signed in". **Sign out.** After login or registration the user returns to the page they came from. |
| **Authentication** | Public forms that create the signed-in session |
| **Current mock data** | Website: `src/core/services/demo-auth-service.ts`. Mobile: `mobile/src/state/demo-store.tsx` |
| **Backend dependency** | Create accounts, check credentials, keep and end sessions, return the profile and role |

Current form rules (`src/core/logic/auth.ts`): full name of at least 2 characters, valid email, password of at least 8 characters, matching passwords, checkbox ticked. The backend's rules should match, or we will update the forms.

The registration checkbox currently says "this is a frontend preview". It needs real terms wording, and there is no terms or privacy page yet.

### 3.2. Password reset

| | |
|---|---|
| **Website** | `/forgot-password`, `/reset-password` |
| **Mobile** | `/forgot-password`, `/reset-password` |
| **Required data** | Result of the request |
| **User actions** | Submit email to request a link. Submit new password and confirmation to finish. |
| **Authentication** | Public |
| **Current mock data** | None. Both screens only show a "not available yet" message |
| **Backend dependency** | Send the reset message, check that the link is valid, change the password |

The website reset page already reads a `token` value from its link. The mobile screen does not, so we need to agree whether reset links open the website or the app.

### 3.3. User profile and training preferences

| | |
|---|---|
| **Website** | `/dashboard/settings`; name also shown in the header and dashboard |
| **Mobile** | `/dashboard/settings`, `/profile` |
| **Required data** | Full name, email, member-since date, role, fitness level (Beginner, Intermediate, Advanced), where they train (Gym, Home, Hybrid), weekly session goal (1 to 7) |
| **User actions** | Edit name, email and the three training preferences |
| **Authentication** | Signed in |
| **Current mock data** | `DEMO_USER` in `src/core/data/dashboard-demo.ts`; mobile edits in `mobile/src/state/demo-store.tsx` |
| **Backend dependency** | Read and update the member's profile. Say whether changing email needs confirmation |

The mobile "Show sample workouts" switch and "Reset saved data" button exist only for the preview and need no backend.

### 3.4. Workout programs

| | |
|---|---|
| **Website** | `/programs`, `/programs/[slug]`, `/` |
| **Mobile** | `/programs`, `/programs/[slug]`, Home tab |
| **Required data** | Title, slug, category, tags, level, weeks, sessions per week, session length, environment, equipment, image and alt text, descriptions, who it is for, highlights, weekly structure, sample sessions with exercises (sets, reps, rest, cue), safety note, access label |
| **User actions** | Search, filter by category and level, open details, start free trial (opens checkout) |
| **Authentication** | Public today. The access label is `trial-included` or `subscription` |
| **Current mock data** | 8 programs in `src/core/data/programs.ts` |
| **Backend dependency** | Supply program content if it should be editable by admins. Enforce access to paid content |

**Decision needed:** what a visitor, a trial member and a paying member can each see. If content is restricted, the backend must withhold it; hiding it on screen is not enough.

**Content gap:** programs contain sample sessions only, not a full session-by-session plan.

### 3.5. My programs (enrolment and progress)

| | |
|---|---|
| **Website** | `/dashboard/programs`, `/dashboard` |
| **Mobile** | `/dashboard/programs`, `/dashboard` |
| **Required data** | Per program: title, slug, level, image, current week, total weeks, completed sessions, total sessions, next session name |
| **User actions** | Mark a session done, undo it, open program details |
| **Authentication** | Signed in. Trial or active subscription is likely needed: to be confirmed |
| **Current mock data** | `DEMO_ENROLLED_PROGRAMS` in `src/core/data/dashboard-demo.ts`. Changes reset on leaving the page |
| **Backend dependency** | Store which programs a member follows and their progress |

**Frontend gap:** there is no "join program" or "leave program" button. "Start this program" only leads to checkout. We need to agree how a member gets enrolled.

### 3.6. Workout tracking and progress

| | |
|---|---|
| **Website** | `/dashboard/charts` and `/dashboard` (view only) |
| **Mobile** | `/progress`, `/progress/log`, `/dashboard` |
| **Required data** | **Log entries:** session name, program, date, minutes, status (Completed, Planned, Rest Day). **Weekly totals for 6 weeks:** sessions, minutes, goal. **Training mix:** sessions and share by type |
| **User actions** | **Mobile:** log a workout (program or "Other workout", name up to 60 characters, 5 to 240 minutes in steps of 5, today or yesterday) and remove one. **Both:** switch the chart between sessions and minutes |
| **Authentication** | Signed in. Subscription requirement to be confirmed |
| **Current mock data** | `DEMO_WEEKLY_METRICS`, `DEMO_WORKOUT_LOGS` and `DEMO_CATEGORY_BREAKDOWN` in `src/core/data/dashboard-demo.ts`; mobile logic in `mobile/src/lib/workouts.ts` |
| **Backend dependency** | Store, list and remove workouts for each member, so both apps show the same history |

- Mobile weeks start on Monday, and dates are the phone's local day (`YYYY-MM-DD`). We need to agree on time zones and who calculates weekly totals.
- Logging a workout and "Mark session done" (3.5) are separate today. Should one update the other?
- Workouts already saved on a phone are preview data. We suggest not importing them.

### 3.7. Nutrition guides

| | |
|---|---|
| **Website** | `/nutrition`, `/nutrition/[slug]`, `/dashboard/nutrition` |
| **Mobile** | `/nutrition`, `/nutrition/[slug]` |
| **Required data** | Title, slug, category, read time, summary, image and alt text, key takeaways, guidance points, example meals (optional), disclaimer (optional) |
| **User actions** | Open a guide; filter by category (website: `/dashboard/nutrition` only) |
| **Authentication** | Public today, with no access label |
| **Current mock data** | 6 guides in `src/core/data/nutrition.ts` |
| **Backend dependency** | Supply guide content if it should be editable by admins |

These are general educational guides. There are no personal meal plans, calorie tracking or food logging.

**Decision needed:** the plans advertise nutrition guides as a member benefit, but they are fully public today.

### 3.8. Membership plans and pricing

| | |
|---|---|
| **Website** | `/pricing`, `/`, `/checkout`, `/dashboard/subscription` |
| **Mobile** | `/pricing`, Home tab, `/checkout`, `/dashboard/subscription` |
| **Required data** | Plan ID, name, duration, price, currency, trial days, tagline, badge, features, billing note |
| **User actions** | Compare plans, choose one |
| **Authentication** | Public |
| **Current mock data** | `src/core/config/pricing.ts` |
| **Backend dependency** | Confirm the final price at checkout. Supply plans if admins should edit prices |

| Plan | ID | Price (INR, total for the period) | Trial |
|---|---|---|---|
| Monthly | `monthly` | ₹399 for 1 month | 7 days |
| Quarterly | `quarterly` | ₹999 for 3 months | 7 days |
| Annual | `annual` | ₹3,999 for 12 months | 7 days |

The price charged should always come from the backend, never from a value sent by the app.

### 3.9. Checkout and payments

| | |
|---|---|
| **Website** | `/checkout`, `/dashboard/payments` |
| **Mobile** | `/checkout`, `/dashboard/payments` |
| **Required data** | **Checkout:** member's email, plan, billing period, trial days, price after trial, amount due today. **History:** plan, reference, date, method, amount, status |
| **User actions** | Choose a plan, start the free trial, switch account, view payment history |
| **Authentication** | Signed in |
| **Current mock data** | `src/core/config/pricing.ts`; `DEMO_PAYMENT_HISTORY` in `src/core/data/dashboard-demo.ts` |
| **Backend dependency** | Start the trial, run the payment flow, confirm the result, supply payment history |

- The payment area is a placeholder. No card or payment form exists, and we will add whatever the chosen provider needs.
- Only a "preview complete" result exists. Failed, pending and cancelled payments need designs once the flow is known.
- Current status labels: Trial Period, Scheduled, Refunded and Sample Record. The last one is preview only, and there is no Paid or Failed label yet.
- There are no invoice downloads and no screen for changing a saved payment method.
- **Mobile:** Apple and Google have their own rules for selling digital subscriptions inside apps. The payment approach should be checked against them before mobile checkout is built.

### 3.10. Subscription management

| | |
|---|---|
| **Website** | `/dashboard/subscription`, `/dashboard` |
| **Mobile** | `/dashboard/subscription`, `/dashboard`, `/profile` |
| **Required data** | Current plan, status, trial days left, next charge or renewal date, auto-renew on or off, price |
| **User actions** | Change plan, turn auto-renew on or off, cancel trial, resume trial |
| **Authentication** | Signed in, limited to the member's own subscription |
| **Current mock data** | `DEMO_SUBSCRIPTION` in `src/core/data/dashboard-demo.ts`. Changes affect the screen only |
| **Backend dependency** | Provide the real status, apply each change and return the updated subscription |

- Statuses the apps know today: `trialing`, `active`, `paused`, `cancelled`, `none`. There is nothing for an expired subscription or a failed renewal.
- The screens are written for a member on a trial. A paying member's cancellation and a member with no plan need small frontend additions.

### 3.11. Admin dashboard

| | |
|---|---|
| **Website** | `/admin`, `/admin/users`, `/admin/programs`, `/admin/nutrition`, `/admin/subscriptions`, `/admin/payments`, `/admin/trials`, `/admin/pricing` |
| **Mobile** | Same 8 screens |
| **Required data** | See the table below |
| **User actions** | See the table below |
| **Authentication** | Signed in with an admin role, checked by the backend on every request |
| **Current mock data** | `src/core/data/admin-demo.ts`, plus the program, guide and pricing files |
| **Backend dependency** | All admin records, role checks, and saving the publish and price changes |

| Admin page | Data shown | Actions on screen |
|---|---|---|
| Overview | Counts of users, open trials, active subscriptions and content items; active users and trial starts over time; trials needing attention; recent subscriptions | View only |
| Users | Name, email, role, plan, joined date, status | Search, filter by role |
| Programs | Title, category, level, length, access | Search, publish or unpublish |
| Nutrition | Title, category, read time, contents | Search, publish or unpublish |
| Subscriptions | Member, plan, billing cycle, next event, amount, status | Filter by status |
| Payments | Reference, member, plan, date, amount, status | Filter by status |
| Trials | Member, email, plan, start, end, state | Filter by state |
| Pricing | Price of each plan, with a preview | Edit prices (preview only, no save button) |

- There are no screens to create or edit programs or guides, edit users, change roles or issue refunds.
- Lists show every record at once. Large lists will need paging, which the screens don't have yet.
- Admin links are currently visible to everyone in the website footer and the mobile menu.

### 3.12. Contact form

| | |
|---|---|
| **Website** | `/contact` |
| **Mobile** | `/contact` |
| **Required data** | Success or error result |
| **User actions** | Submit name (2 or more characters), email, topic and message (10 or more characters) |
| **Authentication** | Public |
| **Current mock data** | None. The form checks the input and sends nothing |
| **Backend dependency** | Receive and deliver messages, with spam protection |

Topics: General question, Workout programs, Nutrition guides, Subscription and trial, Something else. The support address in `src/core/config/site.ts` is a placeholder and must be replaced before launch.

## 4. Not in the frontend today

Nobody should build a backend for these on the assumption that a screen exists:

- **Fitness onboarding:** there is no onboarding flow. The closest thing is the three training preferences in profile settings (3.3).
- **Notifications:** no push, in-app or email notification screens or settings. Password reset is the only screen that expects an email.
- **Coach features:** "Coach" appears only as a role label in the admin users list.
- **Account extras:** no email verification, social login, change password while signed in, profile photo upload or account deletion. App stores generally expect account deletion in apps that let users register, so plan for it.
- **Body measurements, weight or goal tracking:** progress covers workouts only.

## 5. Who can do what

This is our proposed starting point, for the product owner and backend developer to confirm.

| Action | Visitor | Signed in | Trial or active subscription | Admin |
|---|---|---|---|---|
| Browse public pages, plans and contact form | Yes | Yes | Yes | Yes |
| View full program and guide content | **To decide** | **To decide** | Yes | Yes |
| Edit profile, view own payments | No | Yes | Yes | Yes |
| Start trial or checkout | No | Yes | Not applicable | Not applicable |
| Follow programs, log workouts | No | **To decide** | Yes | **To decide** |
| Change or cancel subscription | No | No | Yes | **To decide** |
| Use the admin console | No | No | No | Yes |

## 6. What we need from the backend developer

**Access and documentation**
- [ ] API base URL for testing and for production
- [ ] API documentation, with example requests and responses
- [ ] Test accounts: member on trial, paying member, expired member, admin
- [ ] Confirmation that the website's addresses (local and live) and the mobile app may call the API

**Authentication**
- [ ] How sign-in works on the website and in the mobile app, and what each must store
- [ ] How long a session lasts, how it is renewed, and what "keep me signed in" and sign-out should do
- [ ] Password rules, whether email verification is required, and where reset links open

**Requests and responses**
- [ ] Format of success responses, validation errors and general errors
- [ ] Format of dates, time zones and money amounts (for example, rupees or paise)
- [ ] How long lists are paged, searched and filtered
- [ ] Any request limits

**Payments and subscriptions**
- [ ] Payment provider, and the step-by-step flow for website and mobile
- [ ] Whether payment details are taken before the trial starts, and what happens when it ends
- [ ] How the app learns that a payment succeeded, failed or is pending
- [ ] The full list of subscription and payment statuses, and what access each one allows
- [ ] What happens when a member changes plan, cancels, turns off auto-renew or has a failed renewal
- [ ] Whether each member gets only one trial

**Roles and content**
- [ ] The list of roles and permissions, and how the app learns a user's role
- [ ] Whether programs, guides and prices will come from the API or stay in the frontend for the first release
- [ ] Where images will be hosted. The mobile app only shows images built into it, so new images need a small frontend change

## 7. Frontend work once the API is ready

- **Website sign-in** already goes through one replaceable service (`src/core/services/index.ts`). Mobile has its own store (`mobile/src/state/demo-store.tsx`) and is connected separately.
- **Everything else** reads sample data directly, so each page needs connecting, with loading, empty and error states.
- **Protect** the dashboard and admin pages, and hide admin links from non-admins.
- **Remove** the "Preview", "Sample" and "Not live yet" notices only when the feature behind them works.

**Suggested order:** sign-in and profile, then plans and subscription status, checkout and payments, programs and workout tracking, contact form, admin.
