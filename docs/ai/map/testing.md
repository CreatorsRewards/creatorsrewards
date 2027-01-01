covers: scripts/e2e-check.sh, apps/api/package.json, apps/api/.env.example, apps/api/test/*

# Testing
- Unit tests (`*.spec.ts`) run via `pnpm --filter api test`; mock `src/prisma.service` and `src/generated/prisma/client` so no real PostgreSQL connection is attempted.
- Jest `moduleNameMapper` maps `^src/(.*)$` to `<rootDir>/$1` so `src/` imports resolve in tests (set in `apps/api/package.json`).
- E2E integration tests (`*.e2e-spec.ts`) run via `pnpm --filter api test:e2e` against a separate test database (`DATABASE_URL_TEST`); push schema with `prisma db push` first.
- `scripts/e2e-check.sh` runs typecheck → lint → unit → e2e → build and prints PASS/FAIL.
- `apps/api/.env.example` documents required env vars (no secrets committed) — includes `ZEPTOMAIL_API_KEY`/`ZEPTOMAIL_FROM_EMAIL`/`ZEPTOMAIL_API_URL` for the ZeptoMail primary transport plus the `SMTP_*` fallback, and `EMAIL_PROVIDER_ORDER`.
- `apps/api/test/auth.e2e-spec.ts` covers register → PENDING_VERIFICATION (no cookie), verify-email token consumption → ACTIVE + JWT, sign-in gated until verified, verify-email/resend rate limit, and forgot/reset-password (token create → reset → used/expired rejection) and no-enumeration responses.
- Unit tests for the email layer (`mail/*.spec.ts`, `email-idempotency.spec.ts`, `email-sender.spec.ts`) cover ZeptoMail/SMTP adapters, retry/fallback, idempotency dedup, and template rendering.
