covers: apps/web/*, apps/web/app/*, apps/web/components/*, apps/web/lib/*, apps/web/hooks/*, packages/ui/*, apps/docs/*

# UI
- [verified] Server data goes through `apps/web/hooks/useAuthFlow.ts`; components should not call fetch directly.
- [suspected] `apps/web/lib/actions/auth.ts` `submitAuth` is a placeholder (600ms timeout, always `{ ok: true }`) — needs `"use server"` and real API fetch.
- [verified] `packages/ui/src/button.tsx`, `card.tsx`, `code.tsx` are stubs.
- [verified] `apps/web/app/components/onboarding/OnboardingParts.tsx` exports shared auth primitives (AuthShell, FormField, PrimaryButton, etc.).
- [verified] `apps/web/lib/routes.ts` exports `ROUTES`, `campaignDetailHref`, `campaignWorkspaceHref`, `signUpHref`, `signInHref`.
- [verified] Creator dashboard client pages use `history.replaceState` to keep `?stage=` in sync — client-side only, no persistence.
- [suspected] `apps/web/app/creator/{uploads,analytics}/page.tsx` are placeholder stubs with no Figma frames.
- Command: `pnpm --filter web lint --max-warnings 0` (fails on warnings).
- Command: `pnpm --filter web check-types` runs `next typegen && tsc --noEmit` — must run typegen first.
