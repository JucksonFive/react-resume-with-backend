---
description: "Type safety, assertions, function declarations, enums, imports and async error handling for TypeScript and JavaScript"
applyTo: "**/*.{ts,tsx,mts,cts,mjs,js}"
---

# TypeScript

## Mandatory rules

- Keep the strict compiler configuration in `tsconfig.json`, including `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. Never relax a compiler option to make code compile.
- Never use `any`. Accept untrusted values as `unknown` and narrow them with a type guard or a Zod schema at the boundary.
- Give exported functions explicit parameter and return types; do the same for nontrivial local functions. Let TypeScript infer obvious local expressions.
- Never use non-null assertions (`value!`). Narrow, return early or use an assertion helper such as `src/test/assert-defined.ts` in tests.
- Use `===` and `!==` only.
- Distinguish `null` from `undefined` intentionally and preserve established contracts.
- Prefer `Readonly<T>`, `ReadonlyArray<T>` and `readonly` fields on boundaries that must not be mutated; use discriminated unions when variants carry different data.

## Type assertions

Decision order: a proper type → narrowing (`typeof`, `in`, type predicate) → schema validation (`schema.parse` / `safeParse`) → `satisfies` → a justified assertion.

- **Allowed:** `as const`, `satisfies`, and assertions that only widen.
- **Prohibited in production code:** `as any`, double assertions (`as unknown as T`), asserting `response.json()` or other external data instead of validating it, and object-literal assertions (`{ … } as T`; annotate the variable instead).
- **Justified exception:** a genuine library or platform typing gap, with `// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- <reason>` on the line before. `src/features/manual-studio/client-fonts.ts` is an example.
- **Tests:** build fixtures with the production type or schema instead of casting partial objects. Use `buildDbMock` from `src/test/db-mock-builder.ts` to create Supabase `Db` fixtures; it centralizes the single necessary unsafe cast. For partial browser-interface stubs (`DOMRect`, `Response`, `IntersectionObserver`), use `as unknown as T` with a narrow `// oxlint-disable-next-line` comment that names the fields the test reads.

## Functions

- Declare ordinary functions as `const` arrow functions (`export const` for exports) — components, hooks, route handlers, callbacks, utilities and tests alike.
- Keep a `function` declaration only for generators, overloads, required hoisting, dynamic `this` or a framework contract, and put `function declaration retained: <reason>` in its leading comment. Do not convert class or object methods.
- Preserve overloads, type predicates, generics, async behaviour and JSDoc when converting. In `.tsx`, write a single-parameter generic arrow as `<T,>`.
- Remove `async` or a `Promise` return type only when the API contract and every caller can be updated safely.
- Prefer `const`; use `let` only when it clearly improves clarity or a measured hot path. Do not replace straightforward control flow with nested ternaries to avoid it.

## Reusable states and enums

- Model fixed, reusable domain or application state identifiers (lifecycle statuses, modes, payment and fulfillment states, recurring actions) as **string enums** with PascalCase members and explicit stable values. Avoid `const enum`.
- Keep literal unions for external contracts, one-off constraints and cases where an enum would break compatibility. Do not convert third-party types.
- Validate an external string before mapping it to an enum, e.g. `zodEnum(PrivatePurchaseState)` in `src/commerce/private-purchase-model.ts`. Never change serialized values in a style refactor.

## Imports

- Use static ES imports at the top of the file. Dynamic `import()` and `require()` are allowed only for a concrete technical need — intentional code splitting, SSR-unsafe or optional modules, test isolation after module resets, or verified circular-initialization constraints — and every exception must be registered in `scripts/check-static-imports.mjs` with its reason.
- Import modules inside `src/` with absolute `src/...` paths, including same-directory imports; never `./`, `../` or the legacy `@/` alias.
- Use named imports (`import { object, string } from "zod"`, `import { readFile } from "node:fs/promises"`) and `import type` for type-only imports. Keep default or namespace imports only when the library or framework requires them.
- Prefer named exports; keep framework-required default exports. Do not add barrel files or import cycles.

## Errors and asynchronous code

- Use `async`/`await` for multi-step flows and handle errors at the boundary that can act on them. Preserve the cause when adding context and distinguish a missing value from a failed operation.
- Never leave a Promise floating or indefinitely pending; handle success, failure and abort.
- Parallelize independent work, bound rate-limited batches, and make duplicate-sensitive operations idempotent.
- Wrap a single-result callback API in a Promise only with full completion, error, cancellation and cleanup handling. Never promise-wrap subscriptions, observers or animation loops.

## References

- `src/commerce/pricing.ts` — explicit signatures, `Readonly` types, schema and type side by side.
- `src/features/contact/api.ts` — `unknown` response narrowed with `safeParse` into a `Readonly` discriminated union.
- `src/features/contact/schema.ts` — named Zod imports, `type infer as ZodInfer` and string-enum error codes.

## Enforcement

| Rule                                                                                                        | Status    | Mechanism                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Strict compiler options                                                                                     | Automatic | `pnpm typecheck`                                                                                                                                                                                                  |
| No `any`, no non-null assertion, `===`, explicit module boundary types, `import type`, no floating promises | Automatic | Oxlint `typescript/no-explicit-any`, `no-non-null-assertion`, `eqeqeq`, `explicit-module-boundary-types`, `consistent-type-imports`, `no-floating-promises`                                                       |
| No unsafe or object-literal assertions                                                                      | Partial   | Oxlint `typescript/no-unsafe-type-assertion` and `consistent-type-assertions` are errors in all `src/` and `admin/` files including tests; `scripts/` and `e2e-*` are not yet covered (17 and 11 findings remain) |
| `const` arrow functions                                                                                     | Automatic | `scripts/check-function-declarations.mjs` in `pnpm lint`                                                                                                                                                          |
| Absolute `src/` imports                                                                                     | Automatic | `scripts/check-src-imports.mjs`                                                                                                                                                                                   |
| Static imports                                                                                              | Automatic | `scripts/check-static-imports.mjs` with a bounded exception list                                                                                                                                                  |
| String enums, named imports, `Readonly` boundaries, async lifecycles                                        | Manual    | Review; no lint rule for enums, because it would reject legitimate literal unions                                                                                                                                 |
