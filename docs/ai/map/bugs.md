covers: apps/web/lib/actions/auth.ts, apps/web/app/creator/campaigns/[id]/workspace/page.tsx, apps/web/app/components/creator/WorkspaceParts.tsx, apps/web/app/forgot-password/page.tsx, apps/web/app/reset-password/page.tsx, apps/web/app/onboarding/*, apps/web/app/components/onboarding/*, apps/web/app/brand/*, apps/web/app/components/brand/*, apps/web/app/creator/{uploads,analytics}/page.tsx, apps/web/app/creator/notifications/page.tsx, apps/web/app/creator/profile/*, apps/web/app/components/creator/ProfileParts.tsx, apps/web/app/creator/earnings/*, apps/web/app/components/creator/EarningsParts.tsx, apps/web/app/creator/campaigns/*, apps/web/app/creator/page.tsx, apps/web/app/discovery/page.tsx, apps/web/app/components/creator/NotificationParts.tsx, apps/web/app/proxy.ts, apps/api/src/auth/providers/*, apps/api/src/generated/prisma/*, apps/api/prisma/schema.prisma, turbo.json

# Bugs
- [suspected] `apps/web/app/forgot-password/page.tsx` — treats 404 from `/api/auth/forgot-password` as mock success; any 6-digit code accepted in reset flow.
- [suspected] `apps/web/app/creator/notifications/page.tsx` — mark-read/mark-all-read not persisted; Home bell badge reflects initial count only.
- [suspected] `apps/web/app/components/creator/NotificationParts.tsx` — Figma copy typos normalized ("Yeterday" → "Yesterday", "3days ago" → "3 days ago").
- [verified] `turbo.json:3` — `globalEnv` missing comma between `NEXT_PUBLIC_API_URL` and `JWT_SECRET`.
- [suspected] `apps/web/app/brand/*` — brand home bell badge hardcoded to 2 while notifications panel shows 3 unread.
- [suspected] `apps/web/app/components/creator/ProfileParts.tsx` — verification upload only records filename, not file contents.
- [suspected] `apps/web/app/creator/earnings/withdraw/page.tsx` — withdrawal confirm→success transition is client state only; no balance mutation.
