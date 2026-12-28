# Plan: tool-agnostic AI onboarding system (creatorsrewards)

**Status:** implementation-ready. All decisions resolved.
**Target branch:** `auth-auth` (current branch per AGENTS.md:32). Do not use `.kilo/worktrees/*` as source of truth.
**Plan file:** `.kilo/plans/1798457827-ai-onboarding-plan.md`

## Decisions (resolved)

- Q1: Keep both `docs/CODEBASE_MAP.md` (detailed human map) and `docs/ai/map/` shards (thin AI layer). Repoint AGENTS.md's maintenance clause to shards for AI-relevant changes; CODEBASE_MAP.md sync optional.
- Q2: Git hooks via `.githooks/pre-commit` + `git config core.hooksPath .githooks`. No Husky present.
- Q3: GitHub Actions CI `.github/workflows/repomap.yml` on pull_request (`fetch-depth: 0`, `python3 scripts/repomap.py check origin/${{ github.base_ref }}`), plus lint/check-types/build and api jest unit+e2e.
- Q4: Global bootstrap skill at `~/.agents/skills/repo-init/` + `~/.claude/skills/repo-init` symlink. Windows copies skill folders instead of symlinking.
- Q5: Skip `payments.md` — no payment code exists (grep for stripe|payment|checkout|invoice found only legal/privacy text).
- Q6: Team uses Claude Code and Kilo Code.

## Context (inspected)

- `AGENTS.md` exists (42 lines): commands, structure, gotchas, conventions, Codebase Map Maintenance → `docs/CODEBASE_MAP.md`.
- `docs/CODEBASE_MAP.md` exists (116 lines): detailed code summaries — overlaps proposed map; keep both.
- No `CLAUDE.md`, no `.github/` CI, no `.githooks`/`.husky`, no `.agents/`/`.claude/` skills, no `scripts/`.
- Stack: TS, pnpm@9.0.0, Turborepo. Next.js 16 (web:3000, docs:3001), NestJS 11 + Prisma + Jest (api).
- Commands: root `pnpm build|dev|lint|format|check-types`; api `pnpm test` (jest `*.spec.ts`), `pnpm test:e2e`; web/docs `lint --max-warnings 0`, `check-types` (`next typegen && tsc --noEmit`), `build`. No web/docs test script.
- `python3` at `/usr/bin/python3`. `turbo.json:3` typo `"NEXT_PUBLIC_API_URL, JWT_SECRET"` (missing comma), logged in CODEBASE_MAP.md:113.

## Ordered tasks (verify after each)

### Phase 1 — Enforcement script
1. Create `scripts/repomap.py` with `inventory | which FILE... | check [BASE_REF]` (Python 3 + git only, per proposal).
2. Run `python3 scripts/repomap.py inventory` — verify folders/manifests/TODO output.
3. Run `python3 scripts/repomap.py which apps/api/src/main.ts apps/web/app/layout.tsx` — verify shard naming + gap/bug lines printed.
4. Run `python3 scripts/repomap.py check` (staged) and `check --all` — verify exit 0, review list printed.

### Phase 2 — Map shards
5. Create `docs/ai/map/architecture.md`, `ui.md`, `backend.md`, `gaps.md`, `bugs.md`.
   - Each: `covers:` line of comma-separated glob patterns (`*` crosses folders).
   - Entries: one line, real file path in backticks, traps/decisions/gaps/bugs/commands only — no obvious code summaries.
   - Bugs marked `[verified]` or `[suspected]`; gaps/bugs lines include affected file path so `which` surfaces them.
   - Each file <150 lines (script enforces).
6. Seed facts from AGENTS.md + CODEBASE_MAP.md (placeholder `submitAuth`, client-only workspace, missing forgot-password endpoints, turbo.json env typo, stub packages/ui components).
7. Run `python3 scripts/repomap.py check --all` — fix every error.

### Phase 3 — Router
8. Restructure `AGENTS.md` into compact router (<60 lines): Commands; Ground truth (code wins, report conflicts); Search-before-editing; Before editing (`which`, read listed map files, list reusable files/functions + approval for >tiny fix); Write-less-code ladder (5 steps, never cut validation/error handling/security/a11y); Before finishing (tests/typecheck/lint, `git add -A -n`, `repomap.py check`, update only changed map facts, report reuse).
   - Keep existing command/gotcha/convention content; move code summaries to CODEBASE_MAP.md/shards.
9. Create `CLAUDE.md`: one line `@AGENTS.md`.
10. Run `python3 scripts/repomap.py check` on staged AGENTS.md/CLAUDE.md.

### Phase 4 — Skills
11. Create repo `.agents/skills/` directory for repo-specific procedures.
12. Create global bootstrap skill `~/.agents/skills/repo-init/SKILL.md` + `references/agents-template.md` (router template); copies `scripts/repomap.py` into target repo; refuses if `docs/ai/map` exists; runs `inventory`; writes map + AGENTS.md; runs `check --all`; reports unread files; never changes application code.
13. Link `~/.claude/skills/repo-init -> ../../.agents/skills/repo-init` (skip if exists).
14. Add code-wins-over-docs rule to `~/.claude/CLAUDE.md` and `~/.config/kilo/AGENTS.md`.
15. Kilo loads `.agents/skills/` by default; if skill shows twice, disable Claude Code compatibility.

### Phase 5 — Git hook
16. Create `.githooks/pre-commit`: `#!/bin/sh\nexec python3 scripts/repomap.py check`; `chmod +x`.
17. Run `git config core.hooksPath .githooks` (each clone once).
18. Husky note: none present; if added later, register `check` there and drop core.hooksPath.
19. Windows: `.githooks/pre-commit` is POSIX shell (runs under Git Bash); skill symlinks unsupported → copy folders.

### Phase 6 — CI
20. Create `.github/workflows/repomap.yml`: `pull_request`, `fetch-depth: 0`, step `python3 scripts/repomap.py check origin/${{ github.base_ref }}`.
21. Add lint/check-types/build jobs; `apps/api` jest unit (`pnpm test`) + e2e (`pnpm test:e2e`). Web/docs: lint+check-types+build (no test script).

### Phase 7 — Rollout validation
22. Success criteria: `check` green on main and PRs; pre-commit blocks unmapped/oversized map; onboarding a fresh clone via bootstrap skill + `check --all` green with zero application-code changes.
23. Minimality measurement: track per-task map lines read vs full-file reads; team retrospective after N PRs on whether split map cut context or added cost (ETH Zurich study: context files raised inference cost >20% without reliably improving success — keep map minimal).
24. Rollback: remove `core.hooksPath`, delete `.githooks`, `.github/workflows/repomap.yml`, `docs/ai/map/`, `CLAUDE.md`, restore AGENTS.md from git; script/skill removal optional. Application code untouched by design.
25. Risks: duplicate maintenance (CODEBASE_MAP.md vs shards) → mitigated by Q1; stale map facts → `which`/`check` on every edit; `check` false positives on new folders → update `covers:` lines; Windows symlinks → copy fallback.

## Files to create / modify

| File | Action |
|---|---|
| `scripts/repomap.py` | create |
| `docs/ai/map/architecture.md` | create |
| `docs/ai/map/ui.md` | create |
| `docs/ai/map/backend.md` | create |
| `docs/ai/map/gaps.md` | create |
| `docs/ai/map/bugs.md` | create |
| `AGENTS.md` | modify (restructure to <60-line router) |
| `CLAUDE.md` | create (one line: `@AGENTS.md`) |
| `.githooks/pre-commit` | create |
| `.github/workflows/repomap.yml` | create |
| `.agents/skills/` | create dir |
| `~/.agents/skills/repo-init/SKILL.md` | create |
| `~/.agents/skills/repo-init/references/agents-template.md` | create |
| `~/.claude/skills/repo-init` | symlink -> `../../.agents/skills/repo-init` |

## First concrete action

Create `scripts/repomap.py` and run `python3 scripts/repomap.py inventory` from the repo root. Then create `docs/ai/map/architecture.md` and run `check --all`.

No open questions remain. Plan is implementation-ready; switch to an implementation-capable agent to execute.