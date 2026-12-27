# creatorsrewards

Turborepo monorepo managed with **pnpm** (`packageManager: pnpm@9.0.0`, lockfile is `pnpm-lock.yaml`). Do not use npm/yarn — `package-lock.json` is stale. `node_modules` is already installed.

## Structure
- `apps/web` — Next.js 16 app, port 3000. Deps: `@repo/ui`, `@repo/types`, tailwindcss v4, jose, jwt-decode.
- `apps/docs` — Next.js 16 app, port 3001. Deps: `@repo/ui`.
- `apps/api` — NestJS 11 API + Prisma ORM (`apps/api/prisma/schema.prisma`, generated client under `apps/api/src/generated`, migrations in `apps/api/prisma/migrations`). Tests: Jest unit (`*.spec.ts`) and e2e (`test/jest-e2e.json`).
- `packages/ui` — `@repo/ui` shared React component library; scaffolding via `turbo gen react-component`.
- `packages/types` — `@repo/types` shared types, entry `src/index.ts`.
- `packages/eslint-config` — `@repo/eslint-config` flat configs: `base`, `next-js`, `react-internal` (eslint 9).
- `packages/typescript-config` — `@repo/typescript-config` base tsconfigs.

## Commands (run from repo root)
- `pnpm install` — install dependencies.
- `pnpm dev` — `turbo run dev` (web:3000, docs:3001, api watch).
- `pnpm build` — `turbo run build` (build order enforced via `^build` deps; build inputs include `.env*`).
- `pnpm lint` — `turbo run lint` (web/docs/eslint-config fail on warnings via `--max-warnings 0`; api lints with `--fix`, which mutates files).
- `pnpm check-types` — `turbo run check-types` (web/docs run `next typegen && tsc --noEmit` — `next typegen` must run before `tsc`).
- `pnpm format` — `prettier --write "**/*.{ts,tsx,md}"`.
- Per-package: `pnpm --filter <name> <script>` or `cd apps/api && pnpm <script>`.
- Turbo filter: `pnpm turbo run build --filter=web`.

## Environment
No `.env` exists in the repo. `turbo.json` declares `globalEnv: ["NEST_API_URL", "NEXT_PUBLIC_API_URL", "JWT_SECRET"]`. Create a local `.env` with those vars before building/developing; web reads `NEXT_PUBLIC_API_URL`, api reads `NEST_API_URL`/`JWT_SECRET`.

## Gotchas
- Next.js `check-types` runs `next typegen` first — don't run `tsc --noEmit` alone in `apps/web`/`apps/docs` (generated types may be missing).
- Prisma: regenerate the client after schema changes (`npx prisma generate` in `apps/api`).
- `apps/api` lint uses `eslint --fix` (mutates files).
- `apps/api` tests: `pnpm test` (unit), `pnpm test:e2e` (e2e). Web/docs have no test script — verify with lint + check-types + build.
- Current git branch is `auth-auth`; `.kilo/worktrees/daffy-office` is a Kilo-managed worktree off `main` — don't treat it as the source of truth.

## Conventions
- TypeScript throughout; eslint flat config via `@repo/eslint-config`; prettier formatting; turbo remote cache disabled locally by default (`.turbo/` is gitignored).

## Codebase Map Maintenance
- Maintain `docs/CODEBASE_MAP.md` as the concise source of truth for existing functions/modules, implemented UI/design components, and data/event wiring.
- After any task that adds, renames, refactors, or deletes code or styles, update `docs/CODEBASE_MAP.md` in the same turn.
- Always **remove** entries for deleted files, functions, routes, props, or tokens—never leave "deprecated/removed" ghosts unless still present in code.
- Keep entries factual and file-backed; if unsure about an uninspected area, mark it `UNVERIFIED` rather than guessing.
- Do not dump raw symbol lists or full source snippets; summarize responsibilities, exports, and connections.