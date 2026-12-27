# Plan: Implement Home and Discovery pages from Figma design

**Figma file:** `DVtgRhderukJNou2871YwW` / `creators-rewards`
**Target node:** `2271-2534`
**Prerequisite:** Figma cloud MCP at `https://mcp.figma.com/mcp`. Update `.kilo/kilo.jsonc` to point at the cloud endpoint instead of local Desktop:

```json
{
  "mcp": {
    "figma": {
      "type": "http",
      "url": "https://mcp.figma.com/mcp"
    }
  }
}
```

Restart Kilo after saving so it connects to the cloud MCP. Verify connectivity before proceeding to Phase 1.

## Current codebase state (verified)

| Area | Path | Notes |
|------|------|-------|
| Home page route | `apps/web/app/(landing)/page.tsx` | Renders `LandingPage` component |
| Home layout | `apps/web/app/(landing)/layout.tsx` | Wraps with `Navbar` + `Footer` |
| Landing page component | `apps/web/components/landing/LandingPage.tsx` | Sections: Hero, StatsTicker, CreatorSection, BrandSection, HowItWorksSection, ParallaxShowcaseSection, EarningsCalculator, WhyCreatorsRewards, CampaignPreviewSection |
| Landing sections | `apps/web/components/landing/sections/` | 9 section components + showcase sub-components |
| UI primitives | `apps/web/components/ui/` | Button, Logo, BackButton, ChoiceOption |
| Layouts | `apps/web/components/layouts/` | Navbar, Footer, MobileMenu, nav-links.ts, footer-links.ts |
| Backgrounds | `apps/web/components/background/` | DynamicScrollBackground, InteractiveGridBackground, etc. |
| Animations | `apps/web/components/animation/AnimatedComponents.tsx` | ClipPathReveal, TextRotator |
| API content types | `apps/web/lib/api/types.ts` | `LandingContent` and sub-interfaces |
| Static landing content | `apps/web/lib/api/landing.ts` | Aggregates all section data |
| Routes | `apps/web/lib/routes.ts` | Only `home`, `signIn`, `signUp` defined |
| Path alias | `@/*` → `./*` from `apps/web/` | tsconfig `paths` |
| Tech stack | Next.js 16 App Router, Tailwind CSS v4, React 19, motion, lucide-react | Tailwind config uses CSS variables (`--cr-pink`, `--cr-yellow`, etc.) in `globals.css` |
| Design tokens | `apps/web/app/globals.css` | Matcha & Coral palette; `--cr-pink`, `--cr-yellow`, `--cr-blush`, `--cr-dark`, `--cr-orange`, `--cr-purple`, `--cr-green` |

**No Discovery page exists.** No route, no component, no entry in `ROUTES` or `NAV_LINKS`.

## Open decisions (require user confirmation before implementation)

1. **Does Figma node `2271-2534` contain both Home and Discovery frames, or just one?** The plan below assumes both are present as separate frames within that node.
2. **What route should Discovery use?** Recommended: `/discovery` as a new top-level route (parallel to `/`).
3. **Should Discovery be added to Navbar `NAV_LINKS`?** Recommended: yes, if the design shows a Discovery nav entry.
4. **What specific design elements differ from the current Home?** Colors, typography, layout, components — must be extracted from Figma via MCP `get_design_context` and `get_screenshot`.

## Implementation steps

### Phase 1: Inspect Figma design (requires MCP connection)

0. Confirm `.kilo/kilo.jsonc` points at `https://mcp.figma.com/mcp` and Kilo is restarted. Verify MCP connectivity by calling any Figma tool.
1. Run `get_design_context(fileKey="DVtgRhderukJNou2871YwW", nodeId="2271-2534")` to get the full node structure.
2. Run `get_metadata(fileKey="DVtgRhderukJNou2871YwW", nodeId="2271-2534")` if context is truncated, to identify child node IDs for Home and Discovery frames.
3. For each major section (Home hero, Home sections, Discovery hero, Discovery content, etc.), run `get_design_context` with the specific child node ID.
4. Run `get_screenshot(fileKey="DVtgRhderukJNou2871YwW", nodeId="2271-2534")` for visual reference (and per-frame screenshots if available).
5. Download any assets (images, icons, SVGs) returned by the MCP assets endpoint. Cloud MCP may return asset URLs directly — use them as-is.

### Phase 2: Update Home page to match Figma

6. Compare current `LandingPage` sections against Figma Home design. Identify sections that need restructuring, restyling, or replacement.
7. Update section components in `apps/web/components/landing/sections/` to match Figma specs (colors, typography, spacing, layout, interactive states).
8. Update `LandingPage.tsx` composition if section order or structure changes.
9. Update `globals.css` design tokens if Figma introduces new colors or typography values (add `--cr-*` variables, update existing ones).
10. Update `Navbar`/`nav-links.ts` if Figma Home design shows different navigation.
11. Update `apps/web/lib/api/landing.ts` and `types.ts` if content data shape changes.

### Phase 3: Create Discovery page

12. Create route file: `apps/web/app/discovery/page.tsx` (or under a route group if Figma shows it shares layout).
13. Create layout if Discovery needs a different shell (e.g., no Footer, different Navbar).
14. Create Discovery page components under `apps/web/components/discovery/` (or reuse landing sections where applicable).
15. Add Discovery route to `apps/web/lib/routes.ts` (`ROUTES.discovery = "/discovery"`).
16. Add Discovery to `NAV_LINKS` in `apps/web/components/layouts/nav-links.ts` if shown in Navbar.
17. Add Discovery to mobile menu (`MobileMenu.tsx`) if applicable.

### Phase 4: Responsive and interactive details

18. Apply responsive breakpoints from Figma constraints (mobile, tablet, desktop).
19. Implement interactive states (hover, active, disabled, focus) matching Figma.
20. Add animations (motion/framer-motion) matching Figma transitions.
21. Ensure accessibility (aria labels, focus management, color contrast).

### Phase 5: Verify

21. Run `pnpm --filter web dev` and confirm both pages load at `http://localhost:3000` and `http://localhost:3000/discovery`.
22. Run `pnpm --filter web lint` (web lint uses `--max-warnings 0`).
23. Run `pnpm --filter web check-types` (runs `next typegen && tsc --noEmit` — `next typegen` must run first).
24. Run `pnpm --filter web build` to verify production build succeeds.
25. Visual validation: compare rendered pages against Figma screenshots (layout, spacing, typography, colors, interactive states, responsive behavior).

## Files expected to be affected

| File | Change type | Reason |
|------|-------------|--------|
| `apps/web/app/(landing)/page.tsx` | Modify | May need layout/props changes for redesigned Home |
| `apps/web/components/landing/LandingPage.tsx` | Modify | Section composition may change |
| `apps/web/components/landing/sections/*.tsx` | Modify | Restyle to match Figma Home specs |
| `apps/web/app/globals.css` | Modify | Update/add design tokens from Figma |
| `apps/web/components/layouts/Navbar.tsx` | Modify | If navigation changes for Home or Discovery |
| `apps/web/components/layouts/nav-links.ts` | Modify | Add Discovery link if in design |
| `apps/web/lib/routes.ts` | Modify | Add Discovery route |
| `apps/web/lib/api/landing.ts` | Modify | If content data shape changes |
| `apps/web/lib/api/types.ts` | Modify | If types change |
| `apps/web/app/discovery/page.tsx` | Create | New Discovery route |
| `apps/web/app/discovery/layout.tsx` | Create | If Discovery needs custom layout |
| `apps/web/components/discovery/*.tsx` | Create | New Discovery page components |
| `apps/web/components/layouts/MobileMenu.tsx` | Modify | If Discovery added to mobile menu |

## Verification checklist

- [ ] Home page loads at `/` and matches Figma Home design (layout, colors, typography, spacing)
- [ ] Discovery page loads at `/discovery` and matches Figma Discovery design
- [ ] Responsive breakpoints match Figma constraints on mobile/tablet/desktop
- [ ] Interactive states (hover, active, focus) work as designed
- [ ] `pnpm --filter web lint` passes with zero warnings
- [ ] `pnpm --filter web check-types` passes
- [ ] `pnpm --filter web build` succeeds
- [ ] Assets (images, icons) render correctly, no broken references

## Rollback

- All changes are additive or in-place edits; no database migrations or API changes required.
- Git is available — commit before starting, revert if needed.
- `apps/api` is untouched by this plan.
