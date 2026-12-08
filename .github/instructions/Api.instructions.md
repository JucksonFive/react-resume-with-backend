---
description: "Route handlers, webhooks, client request modules, Zod schemas and HTTP error contracts"
applyTo: "src/app/api/**,src/features/**/api.ts,src/features/**/schema.ts,src/lib/validation.ts"
---

# API

## Mandatory rules

- **Handler order:** authenticate → rate-limit or protect → validate input (body, params, query) with Zod → authorize resource ownership → delegate to feature logic → map the result to a response.
- Read request bodies through a size-limited reader that checks the content type (`readDesignCommand` in `src/app/api/designs/utils.ts`, `readWebhookBody` for webhooks). Never call `request.json()` on an unbounded body.
- **Error responses carry stable, machine-readable codes**, e.g. `{ status: "FAILED", code: "RATE_LIMITED", retryable: true }`. Never return localized copy or internal error messages; the client maps codes to translated text.
- Log only structured event names and safe fields (`logServerEvent("…", { errorName })`); never request bodies, tokens or personal data.
- Set `Cache-Control: no-store` (or `private, no-store`) on user-specific and webhook responses.
- **Client request modules (`api.ts`)** accept `unknown` from `response.json()`, validate it with the feature schema, bound the request with a timeout or `AbortSignal`, and return a typed result or throw a typed transport error.
- Define request and response schemas once in the feature's `schema.ts` and derive types with `ZodInfer`. Use `strictObject` for untrusted input.
- Make duplicate-sensitive endpoints (checkout, credits, orders, webhooks) idempotent; see [Security](Security.instructions.md).

## Decision criteria

| Question                                             | Answer                                                                                          |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Where does a rule shared by several handlers go?     | The owning feature module, called by each handler                                               |
| Where does body parsing shared by sibling routes go? | A route-local `utils.ts`                                                                        |
| Client needs field-level errors                      | Return error codes per field (as `src/features/contact/schema.ts` does) and translate in the UI |
| Transport failure vs domain rejection                | Distinct result variants or error types when the remedy differs                                 |

## References

- `src/app/api/designs/[id]/versions/route.ts` — the reference handler.
- `src/app/api/webhooks/fourthwall/route.ts` — signed webhook: secret check, bounded body, rejected-delivery recording, status-only responses.
- `src/features/contact/api.ts` — client module: timeout, `safeParse`, discriminated result.
- `src/features/print-sizing/api.ts` — generic `requestJson` with schema validation and a typed `PrintVerificationApiError`.

## Enforcement

| Rule                                             | Status    | Mechanism                                                                             |
| ------------------------------------------------ | --------- | ------------------------------------------------------------------------------------- |
| No assertion of response JSON in production code | Automatic | Oxlint `typescript/no-unsafe-type-assertion` (zero marked exceptions)                 |
| Floating or misused promises                     | Automatic | Oxlint `typescript/no-floating-promises`, `no-misused-promises`                       |
| No localized copy in API responses               | Partial   | `scripts/check-localized-copy.mjs` skips `src/app/api/`, so this is reviewed manually |
| Handler order, stable error codes, idempotency   | Manual    | Review and route tests such as `src/app/api/locale/route.test.ts`                     |
