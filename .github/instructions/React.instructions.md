---
description: "React components, hooks, state ownership and asynchronous lifecycles"
applyTo: "**/*.tsx,src/**/use-*.ts"
---

# React

## Mandatory rules

- Declare components as `export const Name = (props: NameProps): ReactElement => …` with `import type { ReactElement } from "react"` (or `ReactElement | null`). Type props as `Readonly<{ … }>`. Do not introduce `React.FC` or namespace `React.*` types in new code.
- Components describe UI. Keep API requests, validation, data transformation and complex state out of presentation components; call a feature hook or request module instead.
- Every state value has one owner. Derive computed values during render instead of storing them, and never update state during render.
- `useEffect` synchronizes with external systems only. Use `useMemo` and `useCallback` only for a clear performance or referential-stability need.
- Scope asynchronous work to its resource ID and attempt. Abort or ignore stale results after dependency changes or unmount, and recheck ownership before committing a result.
- Model loading, success, failure and retry so a failed request can never leave the UI loading, and duplicate billable actions cannot run concurrently.
- Give every listener, observer, subscription and animation loop explicit cleanup.
- Keep JSX declarative: derive values and decisions before `return`; build no complex payloads inline.
- Display text only through the translation API ([Localization](Localization.instructions.md)).
- Add `"use client"` only to modules that need client state, effects or browser APIs ([NextJS](NextJS.instructions.md)).

## Decision criteria

| Need                                                             | Choice                                                                       |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| States with different payloads                                   | Discriminated union; string-enum discriminants when reused                   |
| Stateful behaviour reused or larger than the component's UI role | Focused `use-*.ts` hook in the owning feature                                |
| Independent region of a large component                          | Child component in its own file                                              |
| One effect coordinating unrelated activities                     | Split into focused hooks                                                     |
| Avoiding a stale closure                                         | Correct dependencies or `useEffectEvent`, not a ref that hides missing state |

Do not extract tiny hooks or components that only move a few lines. Prefer the existing data-fetching approach (feature request modules called from hooks) over new data libraries.

## References

- `src/components/designer/print/automatic-validation-summary.tsx` — `Readonly` props, `ReactElement | null`, translated keys from a pure util.
- `src/features/print-sizing/use-print-specifications.ts` — one `AbortController` per attempt; stale results ignored by attempt.
- `src/features/designer/use-request-scope.ts` — reusable lifetime and pending-request abort scope.
- `src/components/designer/controls/localized-options.test.tsx` — component test through roles with `renderWithLocaleProvider`.

## Enforcement

| Rule                                                                                   | Status    | Mechanism                                                                                                                                                         |
| -------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hook rules, purity, no state set in render or effects, immutability, static components | Automatic | Oxlint `react/rules-of-hooks`, `react/purity`, `react/set-state-in-render`, `react/set-state-in-effect`, `react/immutability`, `react/static-components` (errors) |
| Effect dependencies                                                                    | Partial   | `react/exhaustive-deps` is a warning                                                                                                                              |
| Accessibility attributes                                                               | Partial   | `jsx-a11y` rules are warnings                                                                                                                                     |
| No hardcoded copy                                                                      | Automatic | `scripts/check-localized-copy.mjs`                                                                                                                                |
| Component boundaries, state ownership, cancellation                                    | Manual    | Review and hook tests                                                                                                                                             |
