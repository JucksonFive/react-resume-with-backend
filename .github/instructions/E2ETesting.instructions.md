---
description: "Playwright end-to-end tests: locators, waiting, isolation, mocks and when to run them"
applyTo: "e2e-tests/**,e2e-admin/**,playwright.config.ts,playwright.admin.config.ts,playwright.live.config.ts"
---

# E2E testing

Running, ports, coverage limits and the live suite are documented in `e2e-tests/README.md`.

## When to run

- Playwright is not part of `verify:fast`, `verify:full` or the hooks. Run `pnpm test:e2e` (or `pnpm verify:e2e` for a summarized report) only when the task explicitly requires it, and never add it to the standard gates.
- When diagnosing one failure, run only the affected spec or project (`pnpm test:e2e --project=chromium --grep '<title>'`), not the whole suite repeatedly.
- `pnpm test:e2e:live` reaches real services and runs only with separate explicit authorization. Never run destructive E2E against production.

## Mandatory rules

- Write user-oriented tests: arrange, act, assert. Locate elements with `getByRole`, then `getByLabel`, unambiguous `getByPlaceholder`/`getByText`, and `getByTestId` only for elements without an accessible handle.
- Avoid DOM-depth, styling and XPath selectors and positional `nth()`.
- Use auto-waiting and retrying assertions (`toBeVisible`, `toHaveText`, `expect.poll`). Never use `waitForTimeout()`.
- Mock payment, fulfillment and AI boundaries with `page.route` or the existing fixtures; the default suite must not reach external hosts (the isolated runner rejects them).
- Use unique, disposable data and explicit cleanup; each test gets a fresh browser context. Never commit authentication state.
- Put reusable infrastructure in `e2e-tests/support/`. Browser-side `page.evaluate` callbacks must be self-contained (no Remeda or imports).
- Use page objects only for substantial repeated interactions; prefer `test.step` boundaries.
- Use the configured `baseURL` and `webServer`; keep traces and screenshots as configured and free of secrets.
- Fix flaky tests at the root; CI allows one retry only for diagnosis.

## References

- `e2e-tests/contact.spec.ts` — role-based locators, focus assertions and `page.route` mocks.
- `e2e-tests/bulk-cart-validation.spec.ts` — compact API-boundary spec.
- `e2e-tests/support/fixtures.ts` — extended `test` with per-context isolation and studio helpers.

## Enforcement

| Rule                                       | Status    | Mechanism                                               |
| ------------------------------------------ | --------- | ------------------------------------------------------- |
| Lint and formatting of specs               | Automatic | `pnpm lint` (root Oxlint and Oxfmt) and `pnpm lint:e2e` |
| No external network in the default suite   | Automatic | `scripts/test/reject-proxy.mjs` and the isolated runner |
| Locator priority, no fixed sleeps, cleanup | Manual    | Review                                                  |
