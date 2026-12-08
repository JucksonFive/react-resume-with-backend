---
description: "Immutability, pure functions, Remeda usage, point-free callbacks and named predicates"
applyTo: "src/**/*.{ts,tsx},admin/**/*.{ts,tsx},scripts/**/*.{ts,mjs},e2e-tests/**/*.ts"
---

# Functional programming

## Mandatory rules

- Never mutate parameters, React state, shared objects or values owned by another module. A locally owned accumulator, typed-array or pixel loop, or a measured hot path may mutate when clearer.
- Prefer pure functions with explicit inputs and outputs; keep side effects at explicit boundaries.
- Use nonmutating array methods (`toSorted`, `toReversed`, `toSpliced`) instead of `sort`, `reverse` and `splice` on shared data.
- Import Remeda utilities by name and statically: `import { filter, map, pipe, prop } from "remeda"`.
- Preserve strict equality and reference identity. Remeda `isStrictEqual` treats `NaN` as equal to itself; use it only where that cannot change behaviour. Never substitute deep equality without a requirement.
- Readability, type safety and runtime behaviour take priority over point-free concision.

## Decision criteria

| Situation                                              | Use                                                                                                                                                  |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Object.keys/values/entries/fromEntries`, `Array.from` | Remeda `keys`, `values`, `entries`, `fromEntries`, `range`/`map` when equivalent                                                                     |
| Dedupe, sum, group, sort by key                        | `unique`, `sum`/`sumBy`, `groupBy`, `sortBy` instead of `[...new Set()]` or additive `reduce`                                                        |
| Single `map`/`filter`/`find` on an array               | Native method or Remeda — either is fine; keep the surrounding style                                                                                 |
| Three or more pure steps                               | `pipe(data, filter(…), map(…))`; never `pipe` around one operation                                                                                   |
| Property projection                                    | `prop("key")`                                                                                                                                        |
| Single-property equality                               | `piped(prop("key"), isStrictEqual(value))` when `value` is side-effect free and its type is not narrower than the field; otherwise an explicit arrow |
| Existing predicate with a matching signature           | Pass it directly: `.filter(isPublished)`, `.filter(isNonNullish)`                                                                                    |
| Domain rule spanning several fields                    | A named arrow or a named predicate, e.g. `(variant) => variant.available && variant.stock > 0`                                                       |

## Point-free callbacks

- Pass a function directly only when it ignores extra callback arguments and needs no `this`.
- Keep the arrow for `Buffer.from`, `parseInt`, `Math.max`/`Math.min` in `reduce`, data-first Remeda calls and methods such as `map.has`, `font.layout` or `schema.parse`.
- Remeda guards and data-last helpers (`isNonNullish`, `isTruthy`, `prop(…)`, `isStrictEqual(…)`) are safe in native callbacks.
- Keep callbacks with side effects (ID generation, `Map.set`) in eager native chains, not lazy `pipe`.

## Named predicates and guard clauses

- Extract complex validation into cohesive, pure, explicitly typed predicates named `is…`, `has…` or `can…`; put reusable ones in the feature's `utils.ts` and export them only when another module uses them.
- Consolidate guard clauses that return the same error or value when evaluation order and TypeScript narrowing are preserved; never duplicate identical error construction.
- Keep orchestration functions focused on parsing, validation, error handling and returning results.
- Preserve security constraints, short-circuit evaluation and existing error contracts when extracting predicates.
- Do not extract trivial conditions or wrap an existing utility in a renaming helper without a domain reason.

## Justified exceptions

Domain clamp helpers that differ from Remeda `clamp` on `-0` or inverted bounds; typed-array, pixel and geometry loops; React Three Fiber selectors such as `useThree((state) => state.invalidate)`; `page.evaluate` and other browser-context callbacks, where Remeda is unavailable; and `infra/`, which has no Remeda dependency. The full inventory is in `docs/audits/remeda-functional-audit.md`.

## References

- `src/commerce/pricing.ts` — `sumBy` over immutable price lines.
- `src/commerce/orders/utils.ts` — `groupBy`/`sumBy` normalization that keeps a non-empty tuple invariant.
- `src/features/paid-review/database-diagnostics.ts` — `isValidDatabaseEndpoint` names each rule as a `const` and the caller consolidates two guards into one error.
- `src/features/contact/api.ts` — named predicate passed point-free to `filter`, `isStrictEqual` against a constant list.

## Enforcement

| Rule                                             | Status    | Mechanism                                                                    |
| ------------------------------------------------ | --------- | ---------------------------------------------------------------------------- |
| `prefer-const`, no array constructor             | Automatic | Oxlint                                                                       |
| Immutable React state and props                  | Partial   | Oxlint `react/immutability`; other mutation is reviewed manually             |
| Remeda usage, point-free style, named predicates | Manual    | Review; `docs/audits/remeda-functional-audit.md` records the last full audit |
