---
description: "SQL style, PostgreSQL/Supabase migrations, RLS, database types and SQL lint workflow"
applyTo: "**/*.sql,src/db/**,admin/migrations/**,supabase/**"
---

# Database

Installation, historical inventory, safe formatting and isolated-database lint are documented in `docs/sql-quality.md`; this file holds the rules.

## Migrations

- Put every migration in a `migrations/` directory so the safety gate discovers it: `src/db/migrations/` for the application schema applied to Supabase; `admin/migrations/` only for local disposable admin databases. `supabase/` contains only `config.toml`.
- Name files `YYYYMMDD_snake_case_purpose.sql` and keep the date order equal to the apply order.
- Start with a header comment covering purpose, affected objects, dependencies ("Apply after …"), security guarantees, locking and performance, and the rollback or forward-recovery strategy. Comments explain decisions, not syntax.
- Use explicit transaction boundaries with bounded timeouts (`BEGIN; SET LOCAL lock_timeout = '1s'; SET LOCAL statement_timeout = '5s';`). Concurrent indexes need a separate nontransactional phase.
- Stage blocking constraint validation, backfills, type changes, removals and application-breaking changes instead of silencing Squawk.
- **Never edit or reformat a migration that exists on `origin/main` or in the historical inventory**, even for a typo. Fix a deployed schema with a new corrective migration, and never add new migrations to the historical baseline.
- Update `src/db/schema.sql` and the hand-written `src/db/database.types.ts` in the same change when the schema changes.

## SQL style

- Uppercase keywords, lowercase `snake_case` identifiers, four-space indentation, readable multiline queries; keep lines within 100 characters where practical.
- Prefer explicit constructs; avoid unnecessary aliases and redundant expressions.
- Write English comments for nontrivial functions, triggers, RLS policies and migrations.

## Integrity and security

- Preserve RLS, ownership, grants, triggers, constraints, indexes and data-integrity guarantees. Formatting never authorizes renaming objects or changing behaviour.
- Use parameterized queries from application code.
- Never run destructive operations, production migrations or production database lint without explicit authorization. Automated checks target only isolated local or disposable databases without production credentials. Missing database prerequisites are failures, not skips.

## Suppressions

Name the rule, use the narrowest scope and precede the directive with `-- SQL lint justification: …`, e.g. `-- noqa: RF04` or `-- squawk-ignore <rule>`. Blanket disables and disabled ranges are forbidden; never suppress only to get a green check. Keep immutable bootstrap SQL exceptions narrowly file-, digest- and rule-scoped, and review a deliberate bootstrap change together with its corrective migration.

## Testing

Run `pnpm lint:sql`, `pnpm format:sql:check` and `pnpm lint:sql:migrations` before delivery, and `pnpm lint:db` when its isolated local prerequisites are available. Test each migration in PGlite: apply it on top of the prerequisite schema, assert behaviour and permissions, and apply it twice when it must be idempotent.

## References

- `src/db/migrations/20261203_snapshot_checkout_binding.sql` — complete header, transaction and timeouts.
- `src/db/migrations/20261202_retire_paid_review_actions.sql` — justified `squawk-ignore`.
- `src/db/print-verification-events.test.ts` — smallest PGlite migration test, applied twice.
- `src/db/delete-design.test.ts` — full migration chain with stubbed `auth` and `storage` schemas.

## Known gaps

PGlite tests each hardcode their migration list; there is no shared migration-chain helper.

## Enforcement

| Rule                                              | Status    | Mechanism                                                                            |
| ------------------------------------------------- | --------- | ------------------------------------------------------------------------------------ |
| SQL style                                         | Automatic | SQLFluff via `pnpm lint:sql` and `pnpm format:sql:check` (`verify:fast`, CI)         |
| Migration safety                                  | Automatic | Squawk via `pnpm lint:sql:migrations` for migrations not in the historical inventory |
| Immutable applied migrations                      | Automatic | `scripts/sql/check.mjs` compares against the inventory and `origin/main`             |
| Supabase DB lint                                  | Partial   | `pnpm lint:db` requires a local Supabase project; not run in `verify:*`              |
| Header content, RLS preservation, staged rollouts | Manual    | Review and PGlite tests                                                              |
