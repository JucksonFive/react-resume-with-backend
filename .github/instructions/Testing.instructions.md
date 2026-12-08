---
description: "Unit, integration and contract tests: what to test, fixtures, isolation and zero-cost provider safety"
applyTo: "**/*.test.{ts,tsx,mjs},src/test/**,scripts/test/**,vitest.config.ts,src/**/fixtures.ts,src/**/test/**"
---

# Testing

## Principles

- **Test the feature, not the change.** Describe the behaviour a user or caller relies on; a test must stay valid after a correct refactor.
- **Assert what leaves the unit:** return values, rendered output, emitted requests, persisted rows and thrown errors — not private state or call order that callers cannot observe.
- Fake **external boundaries** (providers, storage, auth, clock, network, database client), never the behaviour under test.
- Cover the relevant failure paths: validation, authorization, provider failure, cancellation, retry and idempotency.
- Never weaken an assertion, skip a failing test, add arbitrary retries or lower a threshold to get a passing run. Fix the code or the test's wrong expectation.
- Compute expected values independently; never copy the production algorithm into the test.
- Keep tests deterministic and independent: no shared mutable state, real time or ordering assumptions.

## Zero-cost and isolation — mandatory

- Default tests never call paid AI APIs, live third-party services, production databases, storage, payments, email or customer accounts.
- Run tests only through the guarded scripts (`pnpm test`, `pnpm test:gates`, `pnpm test:integration`, `pnpm test:coverage`, `pnpm verify:*`). `scripts/test/run-isolated.mjs` clears credentials and `scripts/test/network-guard.mjs` blocks non-local network access. Mechanics are documented in `TESTING.md`.
- When adding or changing a test command, confirm it goes through the isolated runner. Never weaken the network guard or credential scrubbing.
- Keep provider boundaries injectable so tests can pass fakes.

## Test types

| Subject                               | Test                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Pure domain function                  | Direct unit test with `it.each` for rule tables                                                                                  |
| Hook                                  | State and lifecycle through `renderHook`, including abort and stale results                                                      |
| Component                             | User-visible behaviour through roles, wrapped in `renderWithLocaleProvider`                                                      |
| Route handler                         | Request in, response status and body out; auth, validation and error codes                                                       |
| Migration or SQL function             | PGlite integration test ([Database](Database.instructions.md))                                                                   |
| Provider payload or response contract | Contract test: a representative fixture must parse with the production schema, and invalid or unsigned payloads must be rejected |

Colocate tests with the implementation (`name.test.ts`). Vitest runs `src/**/*.test.{ts,tsx}`; repository scripts use `node:test` (`scripts/*.test.mjs`). Coverage must stay at or above the configured 80% for statements, branches, functions and lines.

## Fixtures

- Prefer shared, typed fixture builders that start from a valid production-shaped object and override only what the test varies.
- Validate fixtures that represent external payloads with the production schema, so a schema change breaks the fixture rather than silently diverging.
- Do not hide invalid fixture data behind `as unknown as` or other assertions ([TypeScript](TypeScript.instructions.md)).

## References

- `src/commerce/pricing.test.ts` — pure unit test with rejected-input table.
- `src/features/print-sizing/use-print-specifications.test.tsx` — hook test including retry.
- `src/components/designer/controls/localized-options.test.tsx` — component test through roles in Finnish.
- `src/app/api/locale/route.test.ts` — route handler response contract.
- `src/commerce/fourthwall/webhooks.test.ts` — signature verification and payload contract.
- `src/test/render-with-locale-provider.tsx`, `src/test/assert-defined.ts`, `src/test/db-mock-builder.ts`, `src/features/print-sizing/fixtures.ts` — shared helpers and fixtures.
- `src/test/network-guard.test.ts` — proves the network guard stops a real provider SDK call.

## Known gaps

- `src/commerce/fourthwall/test/order-fixtures.ts` builds untyped `Record<string, unknown>` payloads that are not validated against the provider schema.
- Narrow `as unknown as T` stubs for browser platform interfaces (`DOMRect`, `Response`, `IntersectionObserver`) remain in several tests; each is guarded by an `oxlint-disable-next-line` comment naming the fields the test reads.

## Enforcement

| Rule                                                   | Status    | Mechanism                                                                                  |
| ------------------------------------------------------ | --------- | ------------------------------------------------------------------------------------------ |
| No network, no credentials                             | Automatic | `scripts/test/run-isolated.mjs`, `scripts/test/network-guard.mjs`, network namespace in CI |
| Coverage ≥ 80%                                         | Automatic | `vitest.config.ts` thresholds in `verify:full` and CI                                      |
| Tests pass                                             | Automatic | `unit-fast` in `verify:fast`; full suite in `verify:full` and CI                           |
| Observable assertions, failure paths, fixture validity | Manual    | Review                                                                                     |
