# Email Verification System — Implementation Plan

**Goal:** Ensure a user's email is verified before they can sign in / access the app with their standard email address, via a reliable verification workflow from account creation through sign-in.

**Status:** Decisions resolved (see below). Ready for implementation.

---

## Constraint: Render blocks outbound SMTP

Render free web services block outbound SMTP ports 25, 465, and 587 (paid allows 465/587, port 25 always blocked). HTTPS port 443 is not blocked. SMTP-based email delivery will fail with silent connection timeouts on Render. The mail service must use an HTTPS transactional email API instead of (or in addition to) nodemailer SMTP.


## Decisions (resolved with user)

| # | Decision | Value |
|---|----------|-------|
| 1 | Sign-in gate for unverified email/password accounts | **Block** (401 "verify your email") until verified; resend option offered |
| 2 | OAuth accounts | Skip verification; marked ACTIVE/verified on creation (provider verified email) |
| 3 | Verification delivery | Single-use time-limited **link** (`GET /auth/verify-email?token=`); on success mark verified, issue fresh JWT (httpOnly cookie), redirect to dashboard |
| 4 | Token expiry / resend / revocation | 24h expiry, single-use (consumed on verify), max 3 resends/hour per email, new token revokes prior unverified tokens for that user |

---

## Reused (existing code to build on)

- `apps/api/prisma/schema.prisma` — `User` already has `accountStatus` (PENDING_VERIFICATION/ACTIVE/LOCKED), `failedVerificationAttempts`, `email`, `passwordHash`, `authProvider`.
- `apps/api/src/auth/auth.controller.ts` — `POST /auth/register`, `POST /auth/signin`, cookie helper `setTokenCookie`.
- `apps/api/src/auth/services/auth.service.ts` — `register`, `login`, `generateToken`, `loginOAuthUser`.
- `apps/api/src/mail/mail.service.ts` — `MailService` (nodemailer SMTP), `sendWelcomeCredentials` template pattern; env `SMTP_HOST/PORT/USER/PASS`, `APP_URL`, `MAIL_FROM`.
- `apps/api/src/mail/mail.module.ts` — `MailModule` (exported), imported in `AppModule`.
- `apps/web/proxy.ts` — role-based middleware, `ROLE_DASHBOARD_MAP`, matcher includes `/sign-in`, `/sign-up`.
- `apps/web/app/sign-in/page.tsx`, `apps/web/app/sign-up/page.tsx` — existing pages that POST via `/api/*` proxy.
- `apps/api/test/auth.e2e-spec.ts` — e2e auth test pattern (supertest, `DATABASE_URL_TEST`, cleanup by `@e2e.test`).
- `apps/api/src/auth/auth.controller.spec.ts` — unit spec pattern (mocked prisma/service).

Missing (to create):
- `EmailVerificationToken` Prisma model.
- `POST /auth/verify-email/resend`, `GET /auth/verify-email` routes + service.
- Verification email template in `MailService`.
- Verification gating in `login` and a guard on protected API routes.
- Web verify/resend handling + updated sign-in/register UI messages.

---

## Data model

Add to `apps/api/prisma/schema.prisma`:

```prisma
model User {
  ...
  emailVerifiedAt   DateTime?   // null = not yet verified
  accountStatus     AccountStatus @default(PENDING_VERIFICATION)
  ...
}

model EmailVerificationToken {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  tokenHash String   @unique      // SHA-256 of the raw token
  expiresAt DateTime
  used      Boolean  @default(false)
  revoked   Boolean  @default(false)
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([expiresAt])
}
```

- `accountStatus` PENDING_VERIFICATION → ACTIVE on verify (reused; no new enum).
- `emailVerifiedAt` audit timestamp.
- Token stored as **SHA-256 hash only** — never plaintext.
- Index on `expiresAt` to support cleanup jobs.

---

## Backend changes

### 1. Prisma + service
- Run `prisma db push` / migration, then `npx prisma generate` in `apps/api`.
- New `EmailVerificationService` (or add to `AuthService`):
  - `createToken(userId, email)` → generates crypto.randomBytes(32) hex token, hashes SHA-256, saves `tokenHash`, `expiresAt = now + 24h`, revokes any existing unverified/revoked tokens for the user, returns raw token (only once).
  - `consumeToken(token)` → hash, find token, validate `!used && !revoked && expiresAt > now`, return user.
  - `markVerified(user)` → set `accountStatus = ACTIVE`, `emailVerifiedAt = now`, mark token used.
  - `resendToken(email)` → find user; if unverified and under rate limit, create+send new token. Generic response regardless of whether email exists (no enumeration).
- Rate-limit resend in memory (e.g., `Map<email, {count, windowStart}>`) or a lightweight store; 3/hour per email. (Redis if added later; keep in-memory for MVP, documented as a limitation.)

### 2. Auth controller
- `POST /auth/register`: create user with `accountStatus = PENDING_VERIFICATION` (do **not** issue JWT), create verification token, send verification email, return `201 { message: 'Account created. Verify your email before signing in.' }`. Duplicate email → generic 400 (no enumeration beyond existing).
- `POST /auth/signin`: after password validation, if `user.accountStatus !== ACTIVE` → 401 `Please verify your email before signing in. Check your inbox (or request a new link).` Else issue JWT as today.
- `GET /auth/verify-email?token=`: consume token, mark user verified, issue fresh JWT via `setTokenCookie`, 303 redirect to `${FRONTEND_URL}/dashboard`. On invalid/expired/used token → 400/410 with message, redirect to `${FRONTEND_URL}/sign-in?error=verify_failed`.
- `POST /auth/verify-email/resend`: rate-limited resend; generic success message.

### 3. Mail service

- `sendVerificationEmail({to, name, token, appUrl})` → link `${appUrl}/api/auth/verify-email?token=${token}`, HTML + text, subject "Verify your email", never log token/body (log recipient+subject only, existing pattern).
- `send()` transport: try ZeptoMail HTTPS API first (port 443); on failure, fall back to nodemailer SMTP if SMTP env vars are configured. This guarantees email works on Render's free tier where SMTP ports are blocked.
- ZeptoMail env vars: `ZEPTOMAIL_API_KEY` (required), `ZEPTOMAIL_FROM_EMAIL` (required), `ZEPTOMAIL_API_URL` (optional, default `https://api.zeptomail.com/v1.1/email`).
- Existing SMTP env vars (`SMTP_HOST/PORT/USER/PASS`, `MAIL_FROM`) and nodemailer dependency are kept for the SMTP fallback path.
- Existing `sendWelcomeCredentials` left unchanged (waitlist flow) — uses the same `send()` transport (ZeptoMail primary, SMTP fallback).


### 4. Guards / protected routes
- Add Nest `VerifiedEmailGuard` (checks `request.user.accountStatus === ACTIVE`) applied to protected API controllers/routes (or global with auth routes exempt). Prevents stale JWTs from unverified users accessing API data.
- Web `proxy.ts`: unchanged for JWT signature; unverified users who somehow hold a JWT reach dashboard but API calls 403 → frontend redirects to sign-in/verify. Documented.

### 5. OAuth
- `loginOAuthUser`: mark OAuth-created/linked users `accountStatus = ACTIVE`, `emailVerifiedAt = now` (skip verification).

### 6. Waitlist conversion (note)
- `waitlistConvert` continues to set `accountStatus = ACTIVE` (admin-invited, already vetted) — verify this in `users.service.ts`; if not, set it.

---

## Web (Next.js) changes

- `apps/web/app/sign-up/page.tsx`: on success show "Check your email to verify your account before signing in" (no dashboard redirect, no JWT).
- `apps/web/app/sign-in/page.tsx`: display 401 message "Please verify your email..." with a "Resend verification email" link/action; keep OAuth buttons.
- New `apps/web/app/verify-email/page.tsx` (optional, client): reads `?token=`, calls `GET /api/auth/verify-email?token=`, shows success/failure, then redirects to dashboard. **Alternative (simpler):** the API `GET /auth/verify-email` sets the cookie and 303-redirects to dashboard directly — no web page needed. Chosen: **API handles it directly and redirects**; no web verify page required for MVP. (Link in email points to API.)
- New "Resend verification email" action → `POST /api/auth/verify-email/resend`.
- Keep proxy role-based redirect behavior.

---

## Security & privacy

- Token = SHA-256 hash in DB; raw token only in email and transiently in memory.
- Short expiry (24h), single-use, revoked-on-resend.
- Resend rate limit (3/hour/email) + generic responses to prevent email enumeration & bombing.
- `Set-Cookie`: httpOnly, secure (production), sameSite=strict, 7 days (existing).
- Never log token or email body; log recipient + subject only (existing MailService pattern).
- Token in URL query: mitigated by short expiry + single-use + direct navigation (no Referer leak to third parties); don't log query strings.
- HTTPS required in production; enforce `secure` cookie flag.
- OAuth email treated as verified by provider; no local token for OAuth accounts.

---

## Edge cases & handling

| Case | Handling |
|------|----------|
| Register with existing email | 400 generic (existing behavior) |
| Sign in wrong password / missing user | 401 generic (existing behavior) |
| Sign in unverified | 401 "verify your email" + resend link |
| Sign in OAuth-only user with password | 401 "Invalid email or password" (existing: no passwordHash) |
| Expired token clicked | 410/400, offer resend |
| Used token clicked again | 410 "already used" |
| Resend spam | 3/hr rate limit + 429 |
| Token for deleted/inactive user | lookup fails → 400 |
| Concurrent verify + resend | token single-use + revoke-on-resend prevents double verification |
| Stale JWT from pre-verification users | API `VerifiedEmailGuard` 403s; frontend routes to sign-in |
| SMTP/ZeptoMail not configured | `send()` throws → register returns 500 but user remains pending; user can request resend. At least one of ZeptoMail API key or SMTP creds must be set. |
| User already verified signs up again | duplicate email 400 |

---

## Failure & retry

- `send()` failure: try ZeptoMail HTTPS API first; on failure fall back to nodemailer SMTP if configured. If both fail or neither is configured, register returns 500 but user remains PENDING_VERIFICATION — user can request resend later (retry path).
- Resend rate-limited: return 429 "Too many requests. Try again later."
- Verify endpoint down: token link returns error; user can resend; token remains valid until expiry.
- Token cleanup: periodic delete of expired/used tokens (document as a scheduled job, out of MVP scope; can be a manual `DELETE ... WHERE expiresAt < now()`).

---

## Acceptance criteria

1. **Account creation:** Registering with a new email creates user with `accountStatus = PENDING_VERIFICATION`, sends a verification email with a single-use link, and returns no JWT.
2. **Verification link:** Clicking the link marks `accountStatus = ACTIVE`, sets `emailVerifiedAt`, issues a fresh httpOnly JWT cookie, and redirects to the dashboard. Token is single-use (second click fails).
3. **Sign-in gate:** Signing in with email+password while unverified returns 401 and does not set a JWT; signing in after verification succeeds and sets JWT.
4. **Resend:** "Resend verification email" sends a new link; old token revoked; max 3 resends/hour per email; generic response (no email enumeration).
5. **OAuth:** OAuth sign-up/sign-in skips verification and is ACTIVE immediately.
6. **Expiry:** Token older than 24h cannot verify (410).
7. **No enumeration:** Register/resend/sign-in error responses do not reveal whether an email exists (beyond existing generic messages).
8. **Tests:** e2e tests cover register→pending, verify→active+JWT, sign-in blocked until verified, resend rate limit, expired token; unit tests for token create/consume/hash.

---

## Testing plan

- **Unit** (`apps/api/test/*.spec.ts`): mock PrismaService; test token hashing (SHA-256), create/consume/revoke, expiry check, resend rate limit, mail `sendVerificationEmail` (mock ZeptoMail `fetch` and nodemailer SMTP transporter).
- **E2E** (`apps/api/test/auth.e2e-spec.ts`): register → expect pending (no cookie); call verify endpoint directly with token → expect ACTIVE + cookie; sign-in before verify → 401; sign-in after verify → 200 + cookie; resend ×4 → 429 on 4th; expired token → 410. Update existing e2e tests that assume register issues a JWT/sign-in works immediately after register.
- **Web:** lint + check-types + build (no test script in web); manual sign-in/register/verify flow.
- Run `./scripts/e2e-check.sh` (typecheck → lint → unit → e2e → build) before finishing.

---

## Rollout / migration

- Existing users are backfilled to `accountStatus = ACTIVE`, `emailVerifiedAt = now` (decision: legacy users skip verification to avoid lockout). Only registrations created after this feature require verification.
- Their existing JWTs, if any, remain valid; the `VerifiedEmailGuard` only affects future sign-ins/verification state.
- Rotate `JWT_SECRET` if you additionally want to invalidate all legacy sessions.

---

## Implementation task list (for the executing agent)

1. Add `EmailVerificationToken` model + `emailVerifiedAt` to `schema.prisma`; `prisma db push` + `prisma generate`.
2. Create `EmailVerificationService` (token create/consume/revoke, SHA-256 hash, expiry, resend rate limit).
3. Refactor `MailService.send()`: ZeptoMail HTTPS API primary (port 443), nodemailer SMTP fallback. Add `sendViaZeptoMail()` using `fetch` with `ZEPTOMAIL_API_KEY`/`ZEPTOMAIL_FROM_EMAIL`/`ZEPTOMAIL_API_URL`. Keep SMTP env vars and nodemailer for fallback.
4. Add `sendVerificationEmail` to `MailService` + template (link via `/api/auth/verify-email?token=` through Next.js proxy).
5. Update `AuthService.register` (pending, no JWT, send verify email) and `AuthService.login` (block unverified).
6. Update `loginOAuthUser` to mark ACTIVE/verified.
7. Add controller routes: `GET /auth/verify-email`, `POST /auth/verify-email/resend`; update register/signin responses.
8. Add `VerifiedEmailGuard`; apply to protected API routes.
9. Update web sign-in (unverifed message + resend) and sign-up (check-email message); wrap `useSearchParams` in Suspense for Next.js 16 static prerendering.
10. Add `ZEPTOMAIL_API_KEY`, `ZEPTOMAIL_FROM_EMAIL`, `ZEPTOMAIL_API_URL` to `.env.example`; write tests (unit + e2e).
11. Run `./scripts/e2e-check.sh`.
