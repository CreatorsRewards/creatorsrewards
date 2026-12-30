covers: apps/api/*

# Backend
- [verified] `apps/api/src/auth/auth.controller.ts` exposes `POST /auth/register`, `POST /auth/signin`, `GET /auth/:provider`, `GET /auth/:provider/callback`, `GET /auth/verify-email`, `POST /auth/verify-email/resend`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/verify-reset-token`.
- [verified] `apps/api/src/auth/services/oauth.service.ts` manages 6 providers: google, tiktok, facebook, instagram, youtube, x.
- [suspected] `apps/api/src/auth/providers/*.ts` — verify they export `OAuthProvider`-conformant classes (not fully inspected).
- [verified] `apps/api/src/users/users.service.ts` `waitlistConvert(id)` converts waitlist entry to user in a transaction; guards against duplicate email and last-super-admin demotion.
- [verified] `apps/api/src/users/users.controller.ts` exposes waitlist CRUD and user CRUD.
- [verified] Prisma schema at `apps/api/prisma/schema.prisma` — models: User, SocialAccount, Brand, Campaign, CampaignApplication, Submission, Transaction, waitlist_entries, EmailVerificationToken, PasswordResetToken.
- [verified] `apps/api/src/generated/prisma/` is the generated client — regenerate with `npx prisma generate` after schema changes.
- [verified] `apps/api/src/app.module.ts` imports `ConfigModule` (global), `AuthModule`, `JwtModule` (global, secret from `JWT_SECRET`, expiresIn `1d`), `UsersModule`, `MailModule`.
