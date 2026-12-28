# creatorsrewards

Turborepo monorepo with pnpm@9.0.0 (lockfile: pnpm-lock.yaml). Do not use npm/yarn.
Apps: `apps/web` (Next.js 16, port 3000), `apps/docs` (Next.js 16, 3001), `apps/api` (NestJS 11 + Prisma).
Packages: `packages/ui`, `packages/types`, `packages/eslint-config`, `packages/typescript-config`.

## Commands (run from repo root)
- Install: `pnpm install`
- Test one file: `pnpm --filter api test <file>` / `pnpm --filter api test:e2e`
- Typecheck and lint: `pnpm check-types` && `pnpm lint`
- Per-package: `pnpm --filter <name> <script>`; turbo filter: `pnpm turbo run build --filter=web`

## Ground truth
- If documentation (including this file and `docs/ai/map/`) disagrees with existing code, follow the code and tell me about the conflict.
- Do not assume a file, function, route or package exists. Search first. If you cannot find it, say so and list what you searched.

## Before editing
1. Run `python3 scripts/repomap.py which <files you expect to touch>`.
2. Read only the map files it lists, plus the gap and bug lines it prints.
3. If you do not know which files to touch, read `docs/ai/map/architecture.md` and search the code.
4. For anything bigger than a tiny fix, first list the existing files and functions you will reuse, with paths, and what you will create. For anything you say is missing, show what you searched. Do not edit until I approve.

## Write less code (stop at the first that works)
1. Does this need to be built at all?
2. Is there already something in this repo that does it?
3. Does the standard library or platform do it?
4. Does an installed dependency do it?
5. Otherwise write the smallest clear change.
Never cut input validation, error handling, security or accessibility.

## Before finishing
1. Run `./scripts/e2e-check.sh` (typecheck → lint → unit tests → e2e integration tests → build). It prints PASS/FAIL and exits non-zero on the first failure.
2. Run `git add -A -n` to review changes, stage them, then `python3 scripts/repomap.py check`.
3. Update a map file only if a fact in it changed or a new trap, gap or bug appeared. Delete fixed bugs.
4. Say what you reused, or why nothing fitted.

## Gotchas
- Next.js `check-types` runs `next typegen` first — don't run `tsc --noEmit` alone in `apps/web`/`apps/docs`.
- Prisma: regenerate the client after schema changes (`npx prisma generate` in `apps/api`).
- `apps/api` lint uses `eslint --fix` (mutates files).
- `apps/api` tests: `pnpm test` (unit), `pnpm test:e2e` (e2e). Web/docs have no test script — verify with lint + check-types + build.
- No `.env` exists; create one with `NEST_API_URL`, `NEXT_PUBLIC_API_URL`, `JWT_SECRET` before building/developing.
- Current branch is `auth-auth`; `.kilo/worktrees/*` are not the source of truth.
