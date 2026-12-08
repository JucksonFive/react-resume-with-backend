---
description: "Acceptance test for placing types, schemas and contracts in shared modules"
applyTo: "src/types/**,src/commerce/types.ts,src/commerce/orders/types.ts,src/features/print-sizing/types.ts,src/db/database.types.ts"
---

# Shared models

## Acceptance test

A type, enum or schema belongs in a shared module only when **all** of these hold:

1. Two or more independent boundaries — for example the app and `admin/`, a route handler and a client request module, or the app and a provider adapter — must agree on the same contract.
2. Its meaning is identical for every consumer; it is not a coincidentally similar shape.
3. It has a clear owner whose change process every consumer accepts.

Several files importing a type is **not** sufficient. Keep a model in its owning feature when one feature (including its own components and tests) is the only consumer, and move it only when a second independent boundary genuinely needs it.

## Placement

| Model                                       | Location                                                                                                                           |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Database row types                          | `src/db/database.types.ts` (hand-written; update it in the same change as the schema or migration)                                 |
| Feature contract reused by other boundaries | The owning feature's `types.ts` or `schema.ts`, e.g. `src/features/print-sizing/types.ts` (used by `admin/`, commerce and the API) |
| Commerce contracts                          | `src/commerce/types.ts`, `src/commerce/orders/types.ts`                                                                            |
| Product-wide identifiers                    | `src/types/index.ts` (`ProductType`, `GarmentColor`, `PrintPlacement`)                                                             |
| Designer-only types                         | `src/features/designer/types.ts` (`PrintTransform`, `GeneratedVersion`, `PublicationStatus`)                                       |

- Derive request/response types from their Zod schema (`ZodInfer<typeof schema>`) instead of declaring a parallel interface.
- Give different concepts different names even when they look alike.

## Prohibited

- Speculative shared models for hypothetical consumers, and generic "common" type files.
- Moving a type to `src/types/` only to shorten imports.
- Duplicating a shared contract with a slightly different local copy.

## Known gaps

No unresolved placement gaps remain.

## Enforcement

Manual review. Knip reports shared exports that lose all consumers.
