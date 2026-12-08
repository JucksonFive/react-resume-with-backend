---
description: "Layer ownership, feature-oriented file organization and single sources of domain truth"
applyTo: "src/**/*.{ts,tsx},admin/**/*.{ts,tsx}"
---

# Architecture

## Repository layout

| Location                    | Owns                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------ |
| `src/app/`                  | Next.js routes, layouts and route handlers (`src/app/api/`) — thin entry points                  |
| `src/features/<feature>/`   | Feature logic: hooks, request modules, schemas, types, domain rules, server services             |
| `src/components/<feature>/` | Feature UI components; `src/components/ui/` holds shared primitives                              |
| `src/commerce/`             | Commerce domain: pricing, cart, checkout, Fourthwall provider adapter, orders                    |
| `src/services/`             | Adapters for email, image generation and storage                                                 |
| `src/lib/`                  | Cross-cutting infrastructure: environment, i18n, logging, rate limiting, shared validation       |
| `src/db/`                   | Schema, migrations, hand-written `database.types.ts`, PGlite tests                               |
| `admin/`                    | Separate Next.js review application; reuses `src/features`, `src/lib` and `src/commerce` modules |
| `infra/`                    | Separate package with its own toolchain and no Remeda                                            |

UI components live in `src/components/<feature>/`, not in `src/features/` (the exception is `src/features/garment-3d/components/`, which keeps Three.js isolated).

## Layer ownership

| Layer                                               | Owns                                                                | Must not implement                                   |
| --------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------- |
| Presentation component                              | Rendering, accessible interaction, typed callbacks                  | Domain calculations, persistence, HTTP orchestration |
| Feature hook (`use-*.ts`)                           | Cohesive React state and lifecycle; coordinating focused operations | Unrelated state, HTTP parsing, domain algorithms     |
| Domain module                                       | Pure validation, calculations, decisions, transformations           | React, browser globals, network or storage access    |
| Request/adapter module (`api.ts`, provider clients) | Transport, payload validation, error normalization, cancellation    | Rendering or domain policy                           |
| Route handler                                       | Parse, authorize, delegate, map to HTTP                             | Business rules                                       |

Components and hooks may coordinate across layers without implementing every detail themselves.

## Feature file roles

Create only the files a feature needs:

- `use-*.ts` — custom hooks (state, effects, orchestration).
- `api.ts` — typed client requests and transport errors.
- `schema.ts` — Zod schemas and their derived types.
- `types.ts` — feature types, interfaces and enums shared within the feature.
- `utils.ts` — pure feature helpers; trivial or single-use expressions stay with their caller.

Keep types private to one module inside that module. Put separately reusable components in their own files and colocate tests with their implementation.

## Decision criteria

- Place a new responsibility at the narrowest boundary that owns it; prefer the owning feature over a global module.
- Keep each domain rule — print sizing, effective DPI, pricing, credit consumption, order eligibility, validation — in one owning module, and import it rather than re-deriving it.
- Introduce a shared abstraction only when several features need the same cohesive responsibility; see [SharedModels](SharedModels.instructions.md).
- Pass dependencies explicitly as parameters instead of opaque globals or service factories.
- When modifying existing code: read the code, contracts and tests; find the authoritative helpers; choose the narrowest boundary; add focused tests; preserve public interfaces.
- Separate a behavioural change from a large refactor when practical, and explain both when combined.

## Prohibited

- God-components, god-hooks, or moving a monolith to another file without separating its responsibilities.
- Authoritative calculations inside UI components.
- Circular dependencies, broad barrel exports, miscellaneous global utility files and magic constants.

## References

- `src/features/print-sizing/` with `src/components/designer/print/` — complete split: `api.ts`, `schema.ts`, `types.ts`, `utils.ts`, focused `use-*.ts` hooks and pure domain modules, with UI in the components tree.
- `src/features/contact/` with `src/components/contact/contact-form.tsx` — small feature with request module, schema, types, validation and hook.
- `src/components/designer/print/automatic-validation-summary.tsx` — the domain util returns translation keys and the component only renders them.

## Known gaps

- Import boundaries between layers are not checked automatically; dependency-cruiser is not installed.

## Enforcement

| Rule                                               | Status    | Mechanism                       |
| -------------------------------------------------- | --------- | ------------------------------- |
| No relative or `@/` imports into `src/`            | Automatic | `scripts/check-src-imports.mjs` |
| No unused files or exports                         | Automatic | Knip                            |
| Layer ownership, single source of truth, no cycles | Manual    | Review                          |
