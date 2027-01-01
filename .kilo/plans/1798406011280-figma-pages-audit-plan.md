# Figma Pages Audit & Build Plan

**Figma file:** `DVtgRhderukJNou2871YwW` — "creators rewards"
**Branch:** `feat/figma-pages-audit`
**Auth note:** the Figma cloud MCP (`.kilo/kilo.jsonc`) is `status=needs_auth`; use the Figma REST API with the user's PAT (`X-Figma-Token` header, passed inline — never write the token into tracked files) to fetch node details/screenshots while implementing.

**Source of truth:** Figma frame data (text/styles/colors/layout extracted from the REST API) + the repo's existing patterns. All data remains dummy inline (matching `apps/web/app/creator/page.tsx` / `apps/web/app/discovery/page.tsx`); real API wiring is out of scope.

## Resolved decisions (approved)

1. **Campaign Workspace routing:** `/creator/campaigns/[id]/workspace` with stage/state selection (sub-segments or `?stage=`) per campaign type/stage (application, UGC stage 1/2, clipper, micro/nano, performance, approved).
2. **My Videos (`/creator/uploads`) & Analytics (`/creator/analytics`):** no Creator Figma frames exist — hide/remove `My Videos` and `Analytics` from `CreatorNav` `NAV_ITEMS` until designs exist (stub routes remain reachable by URL). Apply in Phase 8 cleanup.
3. **Account Dropdown placement:** attached to `CreatorSidebar` footer (implemented in Phase 0 via `AccountDropdown.tsx`).
4. **Admin Login:** reuse `/sign-in` (proxy middleware already redirects unauthenticated `/admin/*` to `/sign-in`); no separate `/admin/login` route.
5. **Onboarding route shape:** dedicated `/onboarding/*` wizard routes.
6. **Brand notifications:** use `notifications` section `2490:7164` as canonical (ignore empty `Notificatins` `2490:7078`).
7. **Brand onboarding/verification:** reuse shared auth/verification components.
8. **Admin visual language:** adopt the Figma `--figma-*` tokens and shared primitives for new/rebuilt admin screens in Phase 7; keep existing `/admin` + `/admin/users` behavior while aligning styling.

## Baseline audit (verified)

**Figma structure**
- `COMPONENT` page → `COMPONENTS` section `2080:1295` (35 items: Button, Input, Status Badge, Category Pill, Match Score Chip, Campaign Card, Queue Row Card, Modal/Confirm, Modal/Destructive, Tab Bar/Creator, Tab Bar/Brand, Top Bar/Creator, Top Bar/Brand, Sidebar/Admin TAB, Account Dropdown, FAB BUTTON, Empty State, Error State/Failed Upload, Error State/Not Found, Progress Segment, Progress Segment/Back Button, SCROLL, LOGO, Code field BOX…).
- `FOR BRAND, CREATOR & ADMIN` page:
  - `SECTION - CREATOR` `2475:2989` → 7 subsections: `01 – Onboarding` `2271:2009`, `02 – Auth & Account Recovery` `2426:4169` (contains nested `03 – Home & Discovery` `2271:2534`), `04 – My Campaigns` `2271:2606`, `05 – Campaign Workspace` `2271:3439`, `06 – Earnings` `2271:2851`, `07 – Profile` `2271:3045`, `08 – Notifications` `2271:3175`.
  - `SECTION - For Brands` `2490:4627` → 12 children: `onboarding` `2490:4628`, `Find Creators` `2490:4920`, `Create Campaign` `2490:5314`, `verifications` `2490:6499`, `Campaign` `2490:6970`, `Notificatins` `2490:7078` (empty), `review` `2490:7079`, `notifications` `2490:7164`, `Tab Bar/Brand` `2398:3543`, `brand home screen` `2490:7794`, `Analytics` `2490:7922`, `profile` `2490:8026`.
  - `SECTION - ADMIN DASHBOARD` `2364:2705` → 17 frames: Home `2271:9558`, Verification Queue `2293:9628`, Applications Queue `2305:9794`, Campaigns `2305:9930`, Submissions `2305:10142`, Manual Performance Entry `2314:10364`, Payouts Naira Queue `2319:10520`, Payouts USDT Queue `2319:10669`, Creators `2319:10760`, Disputes `2324:10952`, FAQ Management `2328:11114`, Careers Management `2333:11287`, Creator Profile Detail `2391:3524`, Dispute Detail `2396:3260`, Add/Edit FAQ `2396:3447`, Add/Edit Job `2396:3571`, Admin Login `2389:3201`.

**Implemented vs missing**

| Area | Status | Files |
|---|---|---|
| Creator 03 Home + Discovery | ✅ implemented | `apps/web/app/creator/page.tsx`, `apps/web/app/discovery/page.tsx` (+ `app/components/creator/DashboardParts.tsx`) |
| Creator 04 My Campaigns + Detail | ✅ implemented; Account Dropdown missing | `apps/web/app/creator/campaigns/page.tsx`, `apps/web/app/creator/campaigns/[id]/page.tsx`, `apps/web/app/components/creator/MyCampaignParts.tsx` |
| Creator 05 Campaign Workspace | ❌ missing | — |
| Creator 06 Earnings | ⚠️ stub (3 lines) + double-layout wrap | `apps/web/app/creator/earnings/page.tsx` |
| Creator 07 Profile | ⚠️ stub + double-layout wrap | `apps/web/app/creator/profile/page.tsx` |
| Creator 08 Notifications | ❌ missing (`/creator/notifications` linked from Home bell) | — |
| Creator 01 Onboarding / 02 Auth | ⚠️ partial (`/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` exist; no reset-code step/success screens, no onboarding flow) | `apps/web/app/sign-in/page.tsx`, `sign-up/page.tsx`, `forgot-password/page.tsx`, `reset-password/page.tsx` |
| Creator `/creator/uploads` (My Videos) & `/creator/analytics` | ⚠️ stubs; **no matching Creator Figma frames** — needs decision | `apps/web/app/creator/uploads/page.tsx`, `apps/web/app/creator/analytics/page.tsx` |
| Brand | ⚠️ `/brand` partial; rest stubs; missing `/brand/notifications`, `/brand/campaigns/[id]`, onboarding/create flows | `apps/web/app/brand/*`, `apps/web/app/components/brand/{BrandNav,BrandParts}.tsx` |
| Admin | ⚠️ `/admin` partial (Command Center), `/admin/users` implemented; 10 stubs; no `/admin/login`; missing detail/add-edit routes | `apps/web/app/admin/*`, `apps/web/app/components/admin/Adminsidebar.tsx` |

**Known gaps to fix along the way** (from `docs/CODEBASE_MAP.md`):
- Creator stub pages wrap `<CreatorLayout>` inside `apps/web/app/creator/layout.tsx` (double sidebar/bottom nav).
- `apps/web/app/creator/campaigns/[id]/page.tsx` "Apply to Campaign" has no handler; "Submit →"/"View →" both link to detail.
- Missing route targets linked in UI: `/creator/notifications`, `/brand/notifications`, `/brand/campaigns/glowskin-ugc`.
- `Account Dropdown` component (`2071:1231`) not implemented.
- Analytics/My Videos nav items have no Figma Creator frames.

## Working conventions

- Follow the established Figma token palette in `apps/web/app/globals.css` (`--figma-bg-page: #fafafa`, `--figma-text-primary: #1c1917`, `--figma-pink: #fa7085`, `--figma-growth-pill: #d1fae5`, `--figma-verification-bg: #ffdebf`, `--figma-brand-icon-bg: #bae6fd`), fonts `font-(family-name:--font-display)` (Clash Display) / `font-(family-name:--font-body)` (Cabinet Grotesk), cards `rounded-2xl border border-black/10 bg-(--figma-bg-page)`.
- Component location: creator components live in `apps/web/app/components/creator/`; admin in `apps/web/app/components/admin/`; brand in `apps/web/app/components/brand/`.
- Layouts: `/creator/*` inherits `apps/web/app/creator/layout.tsx`; `/brand/*` → `apps/web/app/brand/layout.tsx`; `/admin/*` → `apps/web/app/admin/layout.tsx`. **Pages must not re-wrap their section layout.**
- Icons: `lucide-react` only (no new icon libraries); emoji text allowed where the Figma glyph is an emoji.
- After each phase: update `docs/CODEBASE_MAP.md` (AGENTS.md requirement) and run the verification gate.
- Verification gate per phase:
  - `pnpm --filter web lint` (only the 13 pre-existing warnings allowed; no new warnings/errors)
  - `pnpm --filter web check-types`
  - `pnpm --filter web build` (confirm new routes compile)
  - Optional visual check: fetch frame PNG via REST `/v1/images/DVtgRhderukJNou2871YwW?ids=<id>&format=png` and compare.

---

## Phase 0 — Shared components & baseline fixes

Goal: shared primitives + remove double-layout bug so screens in later phases compose cleanly.

1. Fetch `COMPONENTS` section `2080:1295` details for Button, Input, Status Badge, Category Pill, Match Score Chip, Campaign Card, Queue Row Card, Modal/Confirm, Modal/Destructive, Progress Segment, Progress Segment/Back Button, Account Dropdown (`2071:1231`), Empty State (`2076:1256`), Error State/Failed Upload (`2076:1277`), Error State/Not Found (`2080:1291`), FAB BUTTON (`2071:1245`), Top Bar/Creator (`2071:436`), Top Bar/Brand (`2070:347`).
2. Create shared creator primitives under `apps/web/app/components/creator/` (or extend `DashboardParts.tsx`):
   - `StatusBadge` (Active/Applied/Completed/Rejected variants using growth-pill / brand-icon-bg)
   - `CategoryPill`, `MatchScoreChip`, `EmptyState`, `Modal` (confirm/destructive shell), `ProgressBackButton`.
3. Fix the double-layout bug: remove `<CreatorLayout>` wrappers from `apps/web/app/creator/{earnings,uploads,analytics,profile}/page.tsx` (each should return page content only; section layout already wraps).
4. Implement `AccountDropdown` (from `2071:1231` / section `2271:2606`): Profile/Account Settings, Log Out, Help / Support, Legal (Terms, Privacy); attach to `CreatorSidebar` footer / header avatar; link Profile → `/creator/profile`, Help → `/support`, Legal → `/terms`/`/privacy`.
5. Add `/admin/login` decision handling (see Open Questions) or redirect note.

**Acceptance:** shared components used by at least one screen; no double nav on any `/creator/*` stub; lint/check-types/build pass; CODEBASE_MAP updated.

---

## Phase 1 — Creator: Campaign Workspace (`05 – Campaign Workspace`, `2271:3439`)

Frames (all 390×844):
- `Creator / 16 – Campaign Workspace (UGC Submission, Stage 1)` `2271:3440` — header band, back button, campaign title/brand, stage pill, upload label + Upload Zone, brief reminder, caption frame, CTA button.
- `Creator / 17 – Campaign Workspace (Status View)` `2271:3463` — status label/icon, "The brand has feedback for you", reason card, resubmit note, button.
- `Creator / 21 – Campaign Workspace (UGC Stage 2, Live Link Submission)` `2271:3481` — confirmation banner, link label/input, guidance, reminder card, button.
- `Creator / 22 – Campaign Workspace (Performance View)` `2271:3505` — views hero card, progress card, engagement breakdown, button.
- `Creator / 25 – Campaign Workspace (Application Status View)` `2271:3549` — status hero icon/text, campaign summary card, reassurance note, button.
- `Creator / 30 – Campaign Workspace (Clipper, Single-Stage Submission)` `2271:3569` — rules reminder, clip duration rules, upload zone, input, button.
- `Creator / 31 – Campaign Workspace (Micro & Nano, Direct Post)` `2271:3585` — instructions card, platform reminder, post link field, guidance, button.
- `Creator / 17b – Status View (Approved)` `2473:2935` — approved status hero, label/subtext, reason card, button.

Tasks:
1. Decide route shape (recommended: `/creator/campaigns/[id]/workspace` + optional `?stage=` or sub-segments per state; see Open Questions).
2. Create `apps/web/app/creator/campaigns/[id]/workspace/page.tsx` (client component holding stage state / selecting view per campaign type).
3. Create `apps/web/app/components/creator/WorkspaceParts.tsx`: `WorkspaceHeader`, `StagePill`, `UploadZone`, `BriefReminder`, `CaptionField`, `StatusPanel` (approved/feedback), `LiveLinkForm`, `PerformanceCards`, `ApplicationStatusPanel`, `ClipperRules`, `DirectPostForm`.
4. Wire CTAs: `Apply to Campaign` (detail page) and `Submit →` (My Campaigns active card) → workspace route; `View →` stays on detail.
5. Add mock workspace/campaign stage data (reuse campaign ids `glowskin-ugc`, `techvault-app`, `palmpay-nano`, `jollofmix-series`, `palmpay-micro`).

**Acceptance:** all 8 views reachable/mock-rendered; navigation from detail/My Campaigns works; build passes.

---

## Phase 2 — Creator: Earnings (`06 – Earnings`, `2271:2851`)

Frames:
- `Creator / 18 – Earnings (Balances)` `2271:2852` — header band, Naira card, USDT card, quick stats row, label section + 3 rows, button, Tab Bar/Creator.
- `Creator / 23 – Earnings (Transaction History)` `2271:2909` — top bar, "Today" sections.
- `Creator / 26 – Earnings (Withdrawal)` `2271:3027` — header band, available balance card, amount field, destination wallet, fee note, button.
- `Modal instance — Withdrawal Confirmation` `2427:4172` — overlay, surface, title/body, cancel/confirm buttons.
- `Creator / 34 – Withdrawal Success` `2473:2966` — header band, status hero, title, amount, arrival note, button.

Tasks:
1. Replace `apps/web/app/creator/earnings/page.tsx` stub with Balances screen (remove double wrapper).
2. Create `apps/web/app/components/creator/EarningsParts.tsx`: `BalanceCard`, `QuickStatsRow`, `TransactionRow`, `WithdrawalForm`, `WithdrawalConfirmModal`, `WithdrawalSuccess`.
3. Add sub-routes/tabs: `/creator/earnings/history` (transaction history) and `/creator/earnings/withdraw` (+ success state) — or tabbed client view if simpler; match Figma flows.
4. Add nav links/tabs as shown by frames; keep `NAV_ITEMS` in `CreatorNav.tsx` aligned.

**Acceptance:** `/creator/earnings` + withdrawal flow render; modal confirm → success works client-side; build passes.

---

## Phase 3 — Creator: Profile (`07 – Profile`, `2271:3045`)

Frames:
- `Creator / 19 – Profile (Personal Info)` `2271:3046` — header band, title, avatar, name, role, edit button, PERSONAL INFO inputs.
- `Creator / 24 – Profile (Bank / Wallet)` `2271:3066` — header band, details content, button.
- `Creator / 27 – Profile (Connected Accounts)` `2271:3092` — rows TikTok/Instagram/YouTube/X, header band.
- `Creator / 28 – Profile (Verification Status)` `2271:3152` — checklist card, notice card, button, header band.
- `Modal instance — Logout Confirmation` `2428:4184` — overlay/surface/title/body/buttons.

Tasks:
1. Replace `apps/web/app/creator/profile/page.tsx` stub (remove double wrapper).
2. Create `apps/web/app/components/creator/ProfileParts.tsx`: `ProfileHeader`, `AvatarBlock`, `PersonalInfoForm`, `BankWalletPanel`, `ConnectedAccountsList`, `VerificationStatusPanel`, `LogoutConfirmModal`.
3. Route tabs/sub-routes: `/creator/profile` (personal info), `/creator/profile/bank`, `/creator/profile/accounts`, `/creator/profile/verification`; wire `VerificationBanner` (`/creator/profile` href) to verification tab and AccountDropdown actions.
4. Implement Logout confirmation modal (client state; no auth backend call unless existing auth flow supports it).

**Acceptance:** all 4 profile views + logout modal; build passes.

---

## Phase 4 — Creator: Notifications (`08 – Notifications`, `2271:3175`)

Frames: `29 – Notifications Panel` `2271:3176`, plus unread variants `2271:3272`, `2271:3332`, `2271:3401`.

Tasks:
1. Create `apps/web/app/creator/notifications/page.tsx` (route already linked from Home bell).
2. Create `apps/web/app/components/creator/NotificationParts.tsx`: `NotificationRow`/`NotificationCard` with unread styling, top label, content frame (icon, title, body, time), mark-as-read interaction.
3. Add mock notifications data matching frames (read + unread variants); update Home bell badge if needed.

**Acceptance:** `/creator/notifications` renders read/unread states; Home bell navigates; build passes.

---

## Phase 5 — Creator: Onboarding & Auth tweaks (`01 – Onboarding` `2271:2009`, `02 – Auth & Account Recovery` `2426:4169`)

Frames:
- Onboarding: `01 Splash` `2271:2010`, `02 Welcome/Value Prop` `2271:2023`, `03 How Do You Want to Use CreatorsRewards` `2271:2100`, `03b Role Selected` `2271:2154`, `04 Sign Up` `2271:2211`, `05 What Kind of Creator Are You?` `2271:2222`, `05b Creator Type Selected` `2271:2296`, `06 Pick Your Niches` `2271:2374`, `07 Connect Your Platforms` `2271:2407`, `08 Build Your Portfolio` `2271:2472`, `09 Verify Your Identity` `2271:2501`, `39 Email Verification Prompt` `2428:4265`, `40 Manual Verification Fallback` `2451:2112`, `41 Verification Pending` `2453:2219`, `42 Verification Rejected` `2459:2298`.
- Auth: `33 Forgot Password` `2418:3493`, `34 Reset Code Sent` `2419:3529`, `34B Code Verified` `2422:3682`, `35/35B Reset Password` `2423:3716`/`2423:3760`, `36 Password Reset Success` `2424:3893`, `Creator / Login` `2271:7324`.

Tasks:
1. Audit existing auth pages against frames: `apps/web/app/sign-in/page.tsx` (233 lines), `sign-up/page.tsx` (403), `forgot-password/page.tsx` (115), `reset-password/page.tsx` (274); align headings/copy/layout (e.g. Login headline "Welcome back", "Log in to keep earning"; forgot: "Reset your password").
2. Add missing steps: reset code entry (`34`, `34B`) and password reset success (`36`); decide routes/components (client state on `/forgot-password` or sub-routes) and wire existing reset flow.
3. Build onboarding wizard: dedicated `/onboarding` routes (or multi-step client page) covering role selection, creator type, niches, platform connect, portfolio, identity verification, email verification prompt, manual fallback, pending, rejected; splash/welcome can be landing/entry route.
4. Reuse existing `apps/web/components/ui/Button.tsx`, form inputs (`lib/auth.ts` validators), `apps/web/hooks/useAuthFlow.ts` where appropriate.
5. Do not invent backend integration; keep client-side/mock submissions consistent with existing pages.

**Acceptance:** auth pages match frames (login, forgot, reset with code/success); onboarding flow navigable; build passes.

---

## Phase 6 — Brand pages (`For Brands`, `2490:4627`)

Figma sections:
- `onboarding` `2490:4628` (10 frames: sign up ×2, forgot/reset flow)
- `Find Creators` `2490:4920` (8 frames: clipper, ugc, Tech, Micro, beauty, nano, fashion, creators)
- `Create Campaign` `2490:5314` (32 "new campaign" frames — multi-step wizard)
- `verifications` `2490:6499` (16 frames)
- `Campaign` `2490:6970` (5 frames)
- `notifications` `2490:7164` (9 frames) — note empty `Notificatins` `2490:7078`; use `notifications`
- `review` `2490:7079` (frame)
- `brand home screen` `2490:7794`
- `Analytics` `2490:7922`
- `profile` `2490:8026`
- `Tab Bar/Brand` `2398:3543` (tab states: Overview/Campaigns/Analytics/Creators/Profile)

Tasks:
1. Audit existing `/brand` (`apps/web/app/brand/page.tsx`, 124 lines + `apps/web/app/components/brand/BrandParts.tsx`, `BrandNav.tsx`) vs `brand home screen`; fix missing links/placeholder routes: `/brand/notifications` (bell link), `/brand/campaigns/[id]` (dashboard links).
2. Replace stubs:
   - `apps/web/app/brand/campaigns/page.tsx` → Campaigns list + `Campaign` frames; add `/brand/campaigns/[id]/page.tsx` (campaign detail) + `/brand/campaigns/new/page.tsx` (Create Campaign wizard from 32 frames).
   - `apps/web/app/brand/creators/page.tsx` → Find Creators (filters/categories per frames).
   - `apps/web/app/brand/analytics/page.tsx` → Analytics frame.
   - `apps/web/app/brand/profile/page.tsx` → profile frame.
   - Add `apps/web/app/brand/notifications/page.tsx` → notifications frames.
3. Build reusable brand components under `apps/web/app/components/brand/` (`BrandParts.tsx` exists — extend; add wizard steps, creator cards, review cards).
4. Brand onboarding/verification frames → decide scope (may align with existing `/sign-up` + `/brand` verification sections); map any new routes under `/brand/...`.

**Acceptance:** `/brand` dashboard + campaigns list/detail/create, creators, analytics, profile, notifications render; nav links resolve; build passes.

---

## Phase 7 — Admin pages (`ADMIN DASHBOARD`, `2364:2705`)

Figma frames → routes mapping:

| Frame | Node ID | Route |
|---|---|---|
| Admin / 01 – Home | `2271:9558` | `/admin` (rework existing `apps/web/app/admin/page.tsx`) |
| 02 – Verification Queue | `2293:9628` | `/admin/verification` |
| 03 – Applications Queue | `2305:9794` | `/admin/applications` |
| 04 – Campaigns | `2305:9930` | `/admin/campaigns` |
| 05 – Submissions | `2305:10142` | `/admin/submissions` |
| 06 – Manual Performance Entry | `2314:10364` | `/admin/submissions/performance` or modal on submissions |
| 07 – Payouts (Naira Queue) | `2319:10520` | `/admin/payouts` (Naira tab) |
| 08 – Payouts (USDT Queue) | `2319:10669` | `/admin/payouts` (USDT tab) |
| 09 – Creators | `2319:10760` | `/admin/creators` |
| 10 – Disputes | `2324:10952` | `/admin/disputes` |
| 11 – FAQ Management | `2328:11114` | `/admin/faqs` |
| 12 – Careers Management | `2333:11287` | `/admin/careers` |
| 13 – Creator Profile (Detail) | `2391:3524` | `/admin/creators/[id]` |
| 14 – Dispute Detail | `2396:3260` | `/admin/disputes/[id]` |
| 15 – Add/Edit FAQ | `2396:3447` | `/admin/faqs/new` + `/admin/faqs/[id]/edit` (or modal) |
| 16 – Add/Edit Job (Careers) | `2396:3571` | `/admin/careers/new` + `/admin/careers/[id]/edit` (or modal) |
| Admin / Login | `2389:3201` | decide `/admin/login` vs reuse `/sign-in` |

Tasks:
1. Audit existing `/admin` (`217` lines) and `/admin/users` (`128` lines) against frame styles; decide whether to restyle to Figma tokens or keep existing admin visual language (admin sidebar currently stone/rose, not `--figma-*`).
2. Replace 10 stub pages with real screens: verification, applications, campaigns, submissions, payouts (Naira/USDT tabs), creators, disputes, faqs, careers (each page currently 3 lines).
3. Add detail & add/edit routes (dynamic routes `[id]`) for creators, disputes, faqs, careers; add Manual Performance Entry.
4. Add shared admin components under `apps/web/app/components/admin/` (extend `Adminsidebar.tsx`; add queue row/card, modal/confirm/destructive, status badge etc. from `COMPONENTS`).
5. Reconcile `AdminSidebar` NAV_ITEMS (`apps/web/app/components/admin/Adminsidebar.tsx`) with all frames/routes; add `/admin/login` handling or document reuse of `/sign-in`.
6. Keep `/admin/users` as-is unless frame audit shows gaps (it's already implemented with tabs `All/Creators/Brands/Admins/Waitlist`).

**Acceptance:** all 17 frames represented by routes/modal; nav active states work; build passes.

---

## Phase 8 — Cross-cutting fixes, QA & docs

1. Fix all remaining broken links: `/creator/notifications`, `/brand/notifications`, `/brand/campaigns/[id]`, etc.
2. Remove placeholder/no-op interactions or wire them to client state/routes; ensure `Apply to Campaign` → workspace, `Submit →` → workspace, `View Receipt →` → receipt/detail state.
3. Re-audit Creator 03 Home & Discovery against frames `2271:2535` / `2271:2587` for fidelity tweaks (e.g. active filter chip text color: Figma shows dark text on pink vs current white; campaign card button styling vs Figma).
4. Update `docs/CODEBASE_MAP.md` for every added/renamed/deleted route/component/token/gap (keep 4-section structure; correct any stale paths).
5. Final verification: `pnpm --filter web lint`, `pnpm --filter web check-types`, `pnpm --filter web build`; optionally run dev server and click through nav for each role (note middleware redirects unauthenticated `/creator`, `/brand`, `/admin` to `/sign-in`).
6. Final commit(s) on `feat/figma-pages-audit`.

---

## Open questions / decisions needed

1. **Campaign Workspace routing:** recommended `/creator/campaigns/[id]/workspace` with stage/state selection (sub-segments or `?stage=`); alternative `/creator/workspace/[id]`. States depend on campaign type/stage (application, UGC stage 1/2, clipper, micro/nano, performance, approved).
2. **My Videos (`/creator/uploads`) and Analytics (`/creator/analytics`):** no Creator sections exist in the Figma file. Recommend either mapping "My Videos" to Campaign Workspace/submissions or hiding/renaming nav items until designs exist.
3. **Account Dropdown placement:** Figma provides the component (`2071:1231`, also in section `2271:2606`) but no screen trigger; recommended attach to `CreatorSidebar` footer/header avatar.
4. **Admin Login:** dedicated `/admin/login` frame `2389:3201` vs reusing `/sign-in` (middleware currently sends unauthenticated `/admin` to `/sign-in`).
5. **Onboarding route shape:** dedicated `/onboarding/*` wizard vs extending `/sign-up`; existing `sign-up`/`sign-in` pages need frame-level audit.
6. **Brand "notifications":** two sections (`Notificatins` empty `2490:7078`, `notifications` `2490:7164`) — assume `notifications` is canonical.
7. **Brand onboarding/verification scope:** frames may overlap with existing `sign-up`/auth pages; confirm whether to build separate brand onboarding routes or reuse shared auth/verification components.
8. **Admin visual language:** current admin pages use Tailwind gray/blue/rose styling, not `--figma-*` tokens; confirm whether to restyle to Figma design system or keep existing admin look while building layouts to match.

## Recommended sequencing

Phase 0 → (Phase 1 → 2 → 3 → 4 → 5) → Phase 6 → Phase 7 → Phase 8.
Creator phases 1–5 mirror the Creator nav and have the highest user-facing impact; Brand and Admin follow using shared primitives from Phase 0. Each phase should end with CODEBASE_MAP update + verification gate + commit.
