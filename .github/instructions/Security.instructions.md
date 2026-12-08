---
description: "Input validation, authorization, secrets, abuse controls and privacy for server and integration code"
applyTo: "src/app/api/**,src/proxy.ts,admin/proxy.ts,src/commerce/**,src/services/**,src/features/auth/**,src/lib/env*.ts,src/lib/security-config.ts,src/lib/rate-limit.ts"
---

# Security

## Mandatory rules

- Validate every untrusted value at runtime before use — request bodies, params, query strings, headers, cookies, webhooks, uploads, environment variables and external API responses — with the existing Zod schemas.
- Authenticate and authorize **on the server**. Authentication does not establish ownership: check that the caller owns every user-supplied resource ID. Never trust client-submitted user IDs, roles, prices, balances or availability.
- Protect costly and public actions (AI generation, checkout, contact, credit use) with server-side rate limits, quotas or bot protection; a disabled button is not a control.
- Make checkout, credit consumption, order creation and webhook processing idempotent and safe to retry. Verify webhook signatures and reject replays.
- Guard against injection, XSS, SSRF, CSRF and unsafe uploads with the existing controls. Treat `dangerouslySetInnerHTML` and user-influenced outbound URLs as unsafe unless sanitized or allowlisted.
- Read configuration only through `src/lib/env.ts`; fail fast when a required secret is missing. Server-only secrets never reach client code or `NEXT_PUBLIC_*` variables.
- Never hardcode or log secrets, tokens, cookies, personal data, payment details or complete sensitive payloads. Never expose internal errors to the browser.
- Store money as integer minor units and cross-service timestamps in UTC.
- Release database connections, transactions, streams and file handles.
- Flag security-sensitive changes in the PR description.

## Escalation

Stop and ask before changing authentication providers, authorization rules, RLS policies, payment or credit flows, webhook verification, or anything touching production data.

## References

- `src/app/api/designs/[id]/versions/route.ts` — authentication and rate limiting before input handling.
- `src/app/api/webhooks/fourthwall/route.ts` with `src/commerce/fourthwall/webhooks.test.ts` — HMAC verification and bounded body.
- `src/lib/env-schema.ts` — schema-validated environment.
- `src/lib/rate-limit.ts` — rate limiter used by handlers.

## Enforcement

| Rule                                                                    | Status    | Mechanism                                                                                   |
| ----------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------- |
| Static security patterns                                                | Automatic | Semgrep (`p/default`, `p/typescript`, `p/react`) on the diff in `verify:full` and GitHub CI |
| Unsafe regex, `eval`, child processes, timing attacks, object injection | Partial   | Oxlint `eslint-plugin-security` (several rules are warnings)                                |
| Vulnerable production dependencies                                      | Automatic | `pnpm audit:deps` in GitHub CI                                                              |
| Authorization, ownership, idempotency, logging hygiene                  | Manual    | Review; route and service tests                                                             |
