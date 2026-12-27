# Plan: Fetch Figma node 2271-2606 with a Personal Access Token and implement the screen

**Figma file:** `DVtgRhderukJNou2871YwW` / `creators-rewards`
**Target node:** `2271-2606`
**Auth path:** Figma REST API with the user's personal access token (`X-Figma-Token` header).
The Figma cloud MCP at `https://mcp.figma.com/mcp` (`.kilo/kilo.jsonc`) remains `status=needs_auth` (OAuth not completed), so no Figma MCP tools are exposed. REST + PAT is the working path (already used for nodes `2271-2534` and `2271-2587`).

**Secret handling:** the PAT was supplied by the user in this session. Do **not** write it into git-tracked files (`.kilo/plans/*` and `.kilo/kilo.jsonc` are tracked) and do not commit it. Pass it inline as an env var for the curl call, or put `FIGMA_TOKEN=<pat>` in the gitignored `.env` and source it. If the implementing agent cannot see the token, ask the user for it.

## Context (verified in repo)

- `/creator/*` routes inherit `apps/web/app/creator/layout.tsx` (renders `CreatorSidebar` + `CreatorBottomNav`).
- `apps/web/app/components/creator/CreatorNav.tsx:24-31` defines `NAV_ITEMS`: Dashboard `/creator`, Campaigns `/creator/campaigns`, Earnings `/creator/earnings`, My Videos `/creator/uploads`, Analytics `/creator/analytics`, Profile `/creator/profile`.
- `apps/web/app/creator/page.tsx` = Home dashboard using `EarningsCard`, `VerificationBanner`, `SectionHeader`, `ActiveCampaignCard`, `CampaignMatchCard` from `apps/web/app/components/creator/DashboardParts.tsx` (dummy data, `dynamic = "force-dynamic"`).
- `apps/web/app/components/creator/DashboardParts.tsx:192,251` link cards to `/creator/campaigns/${campaign.id}` — no `[id]` dynamic route exists yet.
- `apps/web/app/discovery/page.tsx` = Discover screen (filter chips, search, 3 campaign cards) with its own `apps/web/app/discovery/layout.tsx` wrapping `CreatorLayout`.
- `apps/web/app/creator/campaigns/page.tsx` currently re-renders `DiscoveryPage` (known gap).
- Stub routes `apps/web/app/creator/{earnings,uploads,analytics,profile}/page.tsx` wrap `<CreatorLayout>` internally even though `apps/web/app/creator/layout.tsx` already wraps them — this double-renders sidebar/bottom nav; fix when editing those pages.
- Figma tokens live in `apps/web/app/globals.css`: `--figma-bg-page: #fafafa`, `--figma-text-primary: #1c1917`, `--figma-pink: #fa7085`, `--figma-growth-pill: #d1fae5`, `--figma-verification-bg: #ffdebf`, `--figma-brand-icon-bg: #bae6fd`. Fonts: `--font-display` (Clash Display), `--font-body` (Cabinet Grotesk). Tailwind v4 variable syntax: `bg-(--figma-pink)`, `font-(family-name:--font-body)`.
- `@/*` alias resolves to `apps/web/*` (`@/components/...`, `@/app/...`, `@/lib/...`).
- `apps/web/lib/routes.ts` holds `ROUTES` (`home`, `signIn`, `signUp`, `discovery`, `campaigns`) + `signUpHref`/`signInHref`.
- `AGENTS.md` requires updating `docs/CODEBASE_MAP.md` in the same turn as code changes, preserving its existing section structure.

## Ordered tasks

### 1. Fetch the design data (PAT)

```bash
# Token is in the user's session message (figd_...). Do not persist it to tracked files.
curl -s -H "X-Figma-Token: $FIGMA_TOKEN" \
  "https://api.figma.com/v1/files/DVtgRhderukJNou2871YwW/nodes?ids=2271-2606" \
  -o /tmp/figma_2606.json
```

- Endpoint: `https://api.figma.com/v1/files/:file_key/nodes?ids=<node-id>`; node ids may be passed as `2271-2606` (response JSON keys use `2271:2606`).
- A `401`/`403` means the PAT is invalid/expired → ask the user for a fresh token; do not guess.

### 2. Parse the node (same extraction as nodes 2271-2534 / 2271-2587)

Use `python3` on `/tmp/figma_2606.json` to dump:
- document/frame name, type, `absoluteBoundingBox`, child tree names/types;
- every `TEXT` node: `characters`, `style.fontFamily`, `fontWeight`, `fontSize`, `lineHeightPx`, fills;
- all `fills`/`strokes`: RGBA + `boundVariables.color.id` (variable IDs);
- layout props: `layoutMode`, `itemSpacing`, padding (`paddingTop/Bottom/Left/Right`), widths/heights;
- `styles` map (e.g. `body/small` → `var(--cr-text-body-small)`).
- If the response is truncated, fetch child nodes individually with `?ids=<child-id>`.

### 3. Identify the screen and map to a route

Determine the frame's purpose from its name/structure. Likely candidates and targets:
- Campaign detail → create `apps/web/app/creator/campaigns/[id]/page.tsx` (cards already link here)
- Earnings → `apps/web/app/creator/earnings/page.tsx`
- My Videos → `apps/web/app/creator/uploads/page.tsx`
- Analytics → `apps/web/app/creator/analytics/page.tsx`
- Profile → `apps/web/app/creator/profile/page.tsx`
- Campaigns list → fix `apps/web/app/creator/campaigns/page.tsx` (renders `DiscoveryPage` today)
- Unknown/new screen → create a page under `apps/web/app/creator/...`, add path to `ROUTES` in `apps/web/lib/routes.ts`; update `NAV_ITEMS` only if the design's tab bar differs.
- If the screen or its route is genuinely ambiguous after parsing, ask the user before creating a new route.

### 4. Implement the screen

- Pages under `/creator/*` must **not** wrap `CreatorLayout` again (layout comes from `apps/web/app/creator/layout.tsx`). When modifying the stub pages above, remove their inner `<CreatorLayout>` wrapper to fix the double-nav bug.
- Reuse `apps/web/app/components/creator/DashboardParts.tsx` components (`CampaignMatchCard`, `ActiveCampaignCard`, `EarningsCard`, `SectionHeader`, `VerificationBanner`) where the design matches; add new components under `apps/web/app/components/creator/` if needed.
- Use existing `--figma-*` CSS variables and `font-(family-name:--font-display|--font-body)` classes (Tailwind v4 syntax). No new icon libraries — use `lucide-react` icons already used in `DashboardParts.tsx`/`CreatorNav.tsx`.
- Apply Figma typography (Cabinet Grotesk body / Clash Display display), spacing, radii (`rounded-3xl`, `border-black/10`), and mobile-first responsive behavior (390px base frame, `sm:`/`lg:` grids as used in `apps/web/app/discovery/page.tsx`).
- Interactive elements (filter chips, search, tabs, presses) follow the `"use client"` + `useState` pattern in `apps/web/app/discovery/page.tsx`.
- Use exact text/content from the Figma node. Follow the existing dummy-data pattern (clearly marked, like `apps/web/app/creator/page.tsx`) since no real campaign API integration exists yet.

### 5. Validate

- `pnpm --filter web lint` (web runs `eslint --max-warnings 0`; note pre-existing warnings in unrelated files — ensure no new errors/warnings from touched files)
- `pnpm --filter web check-types` (runs `next typegen && tsc --noEmit`)
- `pnpm --filter web build` (Next 16 / Turbopack; confirm new route compiles)
- Optional: `pnpm --filter web dev` for visual check of the route.

### 6. Update docs

- Update `docs/CODEBASE_MAP.md`: add entries for new/modified pages, components, routes, and remove deleted/renamed ones (keep the existing 4-section outline; link to file paths/lines).

## Out of scope

- Figma MCP OAuth setup (server remains `needs_auth`; no MCP tool calls in this plan).
- Committing or persisting the PAT anywhere in git.
- Backend/API changes (`apps/api`) — no real data fetching planned.
