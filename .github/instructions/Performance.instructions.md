---
description: "Measured performance work: code splitting, the 3D viewer, images and Lighthouse"
applyTo: "src/features/garment-3d/**,src/components/designer/preview/**,lighthouserc.cjs,next.config.ts"
---

# Performance

## Mandatory rules

- Optimize only with a measurement or concrete constraint (Lighthouse, profiling, bundle output); state it in the PR.
- Keep `three` and `@react-three/*` imports inside `src/features/garment-3d/`, and load the viewer client-only through `next/dynamic` with `ssr: false`, as `src/components/designer/preview/studio-preview.tsx` does.
- Do not make an existing lazy import eager, or an eager import lazy, without measuring the bundle and SSR impact; every dynamic import is registered in `scripts/check-static-imports.mjs`.
- Use `next/image` for raster images; a raw `<img>` needs a reason.
- Prefer readable control flow over micro-optimizations. Typed-array, pixel and geometry loops may use mutation and `let` ([FunctionalProgramming](FunctionalProgramming.instructions.md)).
- Avoid unnecessary `useMemo`/`useCallback`; add them only for a measured or referential-stability need.

## Lighthouse

`pnpm lighthouse:isolated` (part of `verify:full`) audits the public routes listed in `lighthouserc.cjs`: accessibility ≥ 0.8 and SEO ≥ 0.8 are errors, performance ≥ 0.5 and best practices ≥ 0.9 are warnings. There are no resource-size budgets.

## Enforcement

| Rule                                          | Status    | Mechanism                                                  |
| --------------------------------------------- | --------- | ---------------------------------------------------------- |
| Registered dynamic imports                    | Automatic | `scripts/check-static-imports.mjs`                         |
| Raw `<img>`                                   | Partial   | Oxlint `nextjs/no-img-element` (warning)                   |
| Lighthouse scores                             | Automatic | `lighthouserc.cjs` assertMatrix (errors/warnings as above) |
| Measurement before optimization, 3D isolation | Manual    | Review                                                     |
