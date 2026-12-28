#!/bin/sh
# End-to-end verification script for creatorsrewards.
# Runs typecheck, lint, unit tests, e2e integration tests (against a test
# database), and build. Prints PASS/FAIL and exits non-zero on the first failure.
set -e

if [ -z "$DATABASE_URL_TEST" ]; then
  echo "ERROR: DATABASE_URL_TEST environment variable is required."
  echo "Set it to a PostgreSQL connection string for a separate test database."
  echo "Example: DATABASE_URL_TEST=postgresql://user:pass@localhost:5432/creatorsrewards_test ./scripts/e2e-check.sh"
  exit 1
fi

echo "=== typecheck ==="
pnpm check-types

echo "=== lint ==="
pnpm lint

echo "=== unit tests (api) ==="
pnpm --filter api test

echo "=== e2e setup: push schema to test database ==="
DATABASE_URL="$DATABASE_URL_TEST" pnpm --filter api exec prisma db push

echo "=== e2e tests (api) ==="
DATABASE_URL="$DATABASE_URL_TEST" pnpm --filter api test:e2e

echo "=== build ==="
pnpm build

echo ""
echo "PASS: all verification steps succeeded"
exit 0
