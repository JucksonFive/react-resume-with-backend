---
description: "When to introduce a separate domain model or mapper, and how pure domain modules are structured"
applyTo: "src/commerce/**/*.ts,src/features/**/domain/**/*.ts,src/features/**/*model.ts,src/features/**/calculations.ts"
---

# Domain layer

## Acceptance test

Introduce a separate domain model or mapping step only when it adds at least one of:

- a business invariant the transport or row type cannot express (for example a non-empty tuple, integer minor units, or a closed set of supported values);
- a meaningful transformation (normalization, aggregation, removal of personal data, unit conversion);
- independence from an external representation that changes for reasons unrelated to the domain (provider payloads, snake_case rows).

Otherwise use the validated schema type directly. Do not add DTO → domain → DTO round trips, or renaming-only mappers, without one of those reasons.

## Mandatory rules

- Domain modules are pure: no React, browser globals, network, storage, clock or environment access. Pass time, configuration and dependencies in as parameters.
- Validate external data with a schema at the adapter, then map it once into the domain type.
- Keep money in integer minor units and never convert currencies implicitly.
- Reject unsupported external values explicitly (return `null` or a typed error, or throw a domain error) instead of guessing.
- Each domain rule has one owning module; callers import it.

## References

- `src/commerce/pricing.ts` — integer-cent `CustomerPrice`; `toCustomerPrice` returns `null` instead of converting currencies.
- `src/commerce/orders/utils.ts` — `toOrderEventPayload` normalizes a validated provider order and drops buyer personal data; `toOwnerOrder` maps a schema-validated row.
- `src/commerce/fourthwall/mapper.ts` — closed provider-to-domain mapping that rejects unsupported colors and sizes.
- `src/commerce/private-purchase-model.ts` — pure capability gate (`getPrivateDesignCapabilities`).

## Enforcement

Manual review. Behaviour is protected by colocated unit tests such as `src/commerce/pricing.test.ts`.
