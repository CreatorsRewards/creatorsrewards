covers: apps/web/*, apps/web/app/*, apps/web/components/*, apps/web/lib/*, apps/web/hooks/*, packages/ui/*, apps/docs/*

# UI
- [verified] Server data goes through `apps/web/hooks/useAuthFlow.ts`; components should not call fetch directly.
- [suspected] `apps/web/lib/actions/auth.ts` `submitAuth` is a placeholder (600ms timeout, always `{ ok: true }`) — needs `"use server"` and real API fetch.
- [verified] `packages/ui/src/button.tsx`, `card.tsx`, `code.tsx` are stubs.
- [verified] `apps/web/app/components/onboarding/OnboardingParts.tsx` exports shared auth primitives (AuthShell, FormField, PrimaryButton, etc.).
- [verified] `apps/web/lib/routes.ts` exports `ROUTES`, `campaignDetailHref`, `campaignWorkspaceHref`, `signUpHref`, `signInHref`.
- [verified] Creator dashboard client pages use `history.replaceState` to keep `?stage=` in sync — client-side only, no persistence.
- [suspected] `apps/web/app/creator/{uploads,analytics}/page.tsx` are placeholder stubs with no Figma frames.
- [verified] `apps/web/app/forgot-password/page.tsx` (email → `/reset-password?email=`) and `apps/web/app/reset-password/page.tsx` (link flow: `?token=` shows the password form calling `POST /api/auth/reset-password`; `?email=` shows "Check your email" with a working Resend button calling `POST /auth/forgot-password`; neither shows an invalid/expired state).
- [verified] Pages using `useSearchParams` must be wrapped in `<Suspense>` or `next build` fails (Next.js 16 static prerender) — see `reset-password/page.tsx`, `verify-email/page.tsx`, `sign-in/page.tsx`.
- Command: `pnpm --filter web lint --max-warnings 0` (fails on warnings).
- Command: `pnpm --filter web check-types` runs `next typegen && tsc --noEmit` — must run typegen first.
