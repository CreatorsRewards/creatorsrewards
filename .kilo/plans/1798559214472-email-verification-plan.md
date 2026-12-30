# Centralized Transactional Email System — Implementation Plan

**Goal:** A single, DRY, provider-agnostic email-sending layer that all features (verify-email, password-reset, forgot-password, welcome-credentials, etc.) call through one simple interface, with ZeptoMail (HTTPS, port 443) as primary and nodemailer SMTP as fallback. No duplicate sends, configurable provider order, templates separated from sending logic.

**Stack:** NestJS 11 + Prisma + PostgreSQL (apps/api), Next.js 16 (apps/web), pnpm, Turborepo monorepo.

---

## Decisions (resolved with user)

| # | Decision | Value |
|---|----------|-------|
| 1 | Provider order | ZeptoMail primary, SMTP fallback (configurable via `EMAIL_PROVIDER_ORDER` later) |
| 2 | Dedup storage | In-memory `Map` with 5-minute TTL, keyed by recipient+template+variables hash |
| 3 | Password reset token storage | Prisma `PasswordResetToken` model (mirrors `EmailVerificationToken`) |
| 4 | Template format | Inline TypeScript render functions in a registry (type-safe, no new file format) |
| 5 | Public API | Single `sendEmail({ type, to, variables })` method on `EmailService` |

---

## Reused (existing code)

- `apps/api/src/mail/mail.service.ts` — `MailService` with ZeptoMail-primary + SMTP-fallback `send()` (refactor into adapters)
- `apps/api/src/mail/mail.module.ts` — `MailModule` (providers + exports)
- `apps/api/src/auth/services/email-verification.service.ts` — `EmailVerificationService` (calls `mail.sendVerificationEmail`)
- `apps/api/prisma/schema.prisma` — `User`, `EmailVerificationToken`, `AccountStatus` enum
- `apps/api/src/auth/auth.controller.ts` — `POST /auth/register`, `POST /auth/signin`, `GET /auth/verify-email`, `POST /auth/verify-email/resend`
- `apps/api/src/auth/services/auth.service.ts` — `register`, `login`, `loginOAuthUser`

---

## Data model additions (`apps/api/prisma/schema.prisma`)

Add `PasswordResetToken` model:

```prisma
model PasswordResetToken {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  tokenHash String   @unique
  expiresAt DateTime
  used      Boolean  @default(false)
  revoked   Boolean  @default(false)
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([expiresAt])
}
```

Run `prisma db push` + `prisma generate` after schema change.

---

## Architecture

### Layer 1: Provider interface (`apps/api/src/mail/providers/email-provider.interface.ts`)

```ts
export interface EmailProvider {
  readonly name: string;
  readonly isConfigured: boolean;
  send(input: SendMailInput): Promise<void>;
}

export interface SendMailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}
```

### Layer 2: Provider adapters

- `ZeptoMailProvider` (`apps/api/src/mail/providers/zeptomail.provider.ts`) — `fetch` POST to `https://api.zeptomail.com/v1.1/email`, header `Authorization: Zoho-enczapikey <KEY>`
- `SmtpProvider` (`apps/api/src/mail/providers/smtp.provider.ts`) — nodemailer `createTransport` + `sendMail`

Each provider validates its own env vars in `isConfigured` and throws a descriptive error if missing. Neither logs tokens/bodies.

### Layer 3: Dedup / idempotency (`apps/api/src/mail/email-idempotency.ts`)

```ts
interface DedupRecord { count: number; windowStart: number; }

export class EmailIdempotency {
  private readonly store = new Map<string, DedupRecord>();
  private readonly ttlMs = 5 * 60 * 1000; // 5 minutes

  keyFor(to: string, templateId: string, variables: Record<string, unknown>): string {
    const payload = JSON.stringify({ to, templateId, variables });
    return crypto.createHash('sha256').update(payload).digest('hex');
  }

  isAllowed(key: string): boolean {
    const now = Date.now();
    const record = this.store.get(key);
    if (!record) return true;
    if (now - record.windowStart > this.ttlMs) {
      this.store.set(key, { count: 1, windowStart: now });
      return true;
    }
    return record.count < 1; // max 1 send per key per TTL window
  }

  record(key: string): void {
    const now = Date.now();
    const record = this.store.get(key);
    if (!record || now - record.windowStart > this.ttlMs) {
      this.store.set(key, { count: 1, windowStart: now });
      return;
    }
    record.count += 1;
  }
}
```

### Layer 4: Orchestrator (`apps/api/src/mail/email-sender.ts`)

`EmailSender` holds an ordered list of `EmailProvider` instances. `send(input)`:

1. Compute idempotency key; if already sent within TTL, return early (no duplicate).
2. Iterate providers in configured order:
   - Skip if `!provider.isConfigured`.
   - Try `provider.send(input)`.
   - On **network/transport error** (fetch timeout, ECONNREFUSED, ECONNRESET): retry same provider up to `MAX_PROVIDER_RETRIES` (default 2) with short backoff; if still failing, continue to next provider.
   - On **4xx/auth/config error** from provider: do NOT retry same provider; log and continue to next provider.
   - On success: record idempotency key, return.
3. If all providers fail/exhausted: throw `EmailSendError` listing all failures. Do not silently drop.

Provider order from `EMAIL_PROVIDER_ORDER` env var (comma-separated, e.g. `zeptomail,smtp`), default `zeptomail,smtp`.

### Layer 5: Application service + templates (`apps/api/src/mail/email.service.ts` + `email-templates.ts`)

**`EmailTemplateRegistry`** — map of `templateId` to `{ subject(variables), text(variables), html(variables) }`.

**`EmailService`** — single public method:

```ts
await emailService.sendEmail({
  templateId: 'password-reset',
  to: 'ada@example.com',
  variables: { name: 'Ada', resetUrl: 'https://app.example.com/reset-password?token=abc' },
});
```

It renders subject/text/html from the template registry, computes the dedup key, and delegates to `EmailSender.send()`.

**Built-in templates:**
- `verify-email` — verification link (existing content moved here)
- `welcome-credentials` — temp password (existing content moved here)
- `password-reset` — reset link + expiry
- `forgot-password` — same as password-reset (alias), or separate if copy differs

New email types: add one entry to `EmailTemplateRegistry`; no changes to sending logic.

New providers: implement `EmailProvider`, add to `EmailProvider` list in `EmailSender`; no changes to `EmailService` or templates.

---

## Configuration & secrets

| Env var | Required | Default | Notes |
|---------|----------|---------|-------|
| `ZEPTOMAIL_API_KEY` | Yes (for ZeptoMail) | — | From Zoho ZeptoMail dashboard |
| `ZEPTOMAIL_FROM_EMAIL` | Yes (for ZeptoMail) | — | Verified sender address |
| `ZEPTOMAIL_API_URL` | No | `https://api.zeptomail.com/v1.1/email` | Override for testing |
| `SMTP_HOST` | Yes (for SMTP) | — | |
| `SMTP_PORT` | No | `587` | `465` = implicit TLS |
| `SMTP_USER` | Yes (for SMTP) | — | |
| `SMTP_PASS` | Yes (for SMTP) | — | |
| `MAIL_FROM` | No | `SMTP_USER` | Fallback from address |
| `EMAIL_PROVIDER_ORDER` | No | `zeptomail,smtp` | Comma-separated provider names |
| `FRONTEND_URL` | Yes | `http://localhost:3000` | For reset/verify URLs |

Secrets are read only inside provider `isConfigured`/`send` methods, never logged. Error messages exclude API keys and passwords. `MAIL_FROM_NAME` optional (default `CreatorsRewards`).

---

## Forgot-password / password-reset flow

1. User submits email to `POST /auth/forgot-password`.
2. `AuthService.forgotPassword(email)`:
   - Looks up user by email (generic response — no enumeration).
   - Creates `PasswordResetToken` (tokenHash SHA-256, expiresAt = now + 1h, revokes prior tokens for user).
   - Calls `emailService.sendEmail({ templateId: 'password-reset', to, variables: { name, resetUrl } })`.
   - Email send failure: token remains in DB; user can request resend. Returns success regardless (generic message).
3. User clicks link → `GET /auth/reset-password?token=xxx`:
   - Validates tokenHash, unused, unrevoked, unexpired.
   - Shows reset-password form (frontend).
4. User submits new password → `POST /auth/reset-password`:
   - Validates token, hashes new password, updates `User.passwordHash`, marks token used, clears `mustChangePassword` if set.
5. Resend rate-limited (same 3/hr pattern as verify-email).

---

## Retry & fallback rules (clear)

| Error type | Same provider retry? | Switch to next provider? | Log level |
|------------|---------------------|-------------------------|-----------|
| Network timeout / ECONNREFUSED / ECONNRESET | Yes, up to `MAX_PROVIDER_RETRIES` (2) | Yes, after retries exhausted | `error` per attempt |
| HTTP 4xx (auth, config, bad request) | No | Yes immediately | `error` |
| HTTP 5xx (provider overloaded) | Yes, up to `MAX_PROVIDER_RETRIES` | Yes after retries | `warn` |
| All providers exhausted | — | — | `error` + throw `EmailSendError` |

Dedup key prevents re-sending the same email within the TTL window even if caller retries at the application level.

---

## Error handling & logging

- Log recipient + subject + templateId only. Never log token, reset link, API key, or SMTP password.
- Provider-specific errors wrapped with provider name: `ZeptoMailProviderError`, `SmtpProviderError`.
- Top-level `EmailSendError` aggregates all provider failures.
- Callers decide: `forgotPassword` swallows send errors (token remains valid, user can resend); `verifyEmail` swallows send errors (token remains valid); other features may throw.

---

## Tests

**Unit** (`apps/api/src/mail/`):
- `email-provider.interface.ts` — no test needed (interface)
- `zeptomail.provider.spec.ts` — builds correct payload/headers, throws on non-2xx, `isConfigured` false when env missing
- `smtp.provider.spec.ts` — calls nodemailer `sendMail` with correct args, `isConfigured` false when env missing
- `email-idempotency.spec.ts` — allows first send, blocks duplicate within TTL, allows after TTL expiry, different keys independent
- `email-sender.spec.ts` — sends via first configured provider, falls back to second on first failure, skips unconfigured providers, throws when all fail, dedup blocks second call
- `email.service.spec.ts` — renders correct subject/text/html for each templateId, passes variables, computes dedup key
- `mail.service.spec.ts` (existing) — update or replace to test new `EmailService`/`EmailSender`; keep coverage for verify-email + welcome-credentials

**E2E** (`apps/api/test/auth.e2e-spec.ts`):
- Forgot password: POST returns generic success, creates `PasswordResetToken`, token works for reset, expired token rejected, used token rejected, wrong password hash not returned
- Resend rate limit: 4th resend → 429

**Web:** `check-types` + `lint` + `build` (no test script in web)

---

## Acceptance criteria

1. **Unified interface:** `emailService.sendEmail({ templateId, to, variables })` is the only method features call to send email.
2. **ZeptoMail primary:** When `ZEPTOMAIL_API_KEY`/`ZEPTOMAIL_FROM_EMAIL` set, emails go via ZeptoMail HTTPS (port 443).
3. **SMTP fallback:** When ZeptoMail fails or is unconfigured, emails go via SMTP if `SMTP_HOST/USER/PASS` set.
4. **No duplicate sends:** Same `templateId`+`to`+`variables` within TTL window sends only once.
5. **Invalid config:** Neither provider configured → clear error listing required env vars.
6. **Password reset:** Forgot password creates token, reset link verifies token, expired/used token rejected, new password set, token marked used.
7. **No enumeration:** Forgot-password/resend responses generic (don't reveal email existence).
8. **Templates separate:** Adding `account-deleted` template requires only a new registry entry, no changes to `EmailService` or providers.
9. **Providers separate:** Adding `sendgrid.provider.ts` requires only implementing `EmailProvider` and adding to `EmailSender` list.
10. **Tests pass:** Unit tests cover normal send, API failure, SMTP fallback, invalid config; e2e covers forgot-password/reset/resend.

---

## Implementation task list (for executing agent)

1. Create `EmailProvider` interface + `SendMailInput` type.
2. Create `ZeptoMailProvider` and `SmtpProvider` adapters.
3. Create `EmailIdempotency` class (in-memory Map with TTL).
4. Create `EmailSender` orchestrator (provider order, retry rules, fallback, dedup).
5. Create `EmailTemplateRegistry` with `verify-email`, `welcome-credentials`, `password-reset`, `forgot-password` templates (move inline HTML from current `MailService`).
6. Create `EmailService` with `sendEmail({ templateId, to, variables })` public method.
7. Refactor `MailService` to delegate to `EmailService` (or replace `MailService` usage in `EmailVerificationService` with `EmailService`).
8. Add `PasswordResetToken` model to `schema.prisma`; `prisma db push` + `prisma generate`.
9. Add `forgotPassword`, `resetPassword` to `AuthService`; add routes to `AuthController`.
10. Add `ZEPTOMAIL_*` env vars to `.env.example`.
11. Write unit tests (providers, idempotency, sender, service, templates).
12. Write/update e2e tests (forgot-password, reset-password, resend rate limit).
13. Run `./scripts/e2e-check.sh` (typecheck → lint → unit → e2e → build).

---

## Risks / notes

- In-memory dedup is lost on server restart — acceptable for MVP; document as limitation, can migrate to Prisma table later.
- ZeptoMail won't deliver until credits purchased; SMTP fallback covers this.
- `EMAIL_PROVIDER_ORDER` parsing should be case-insensitive and ignore unknown providers gracefully.
- Provider retry backoff: fixed short delay (e.g., 500ms) between retries, no exponential backoff needed for MVP.
- Do not log `ZEPTOMAIL_API_KEY`, `SMTP_PASS`, or reset tokens anywhere.
- Web frontend: forgot-password/reset-password pages are Next.js pages that call the API; not in scope of this plan's backend tasks but referenced for route URLs.
