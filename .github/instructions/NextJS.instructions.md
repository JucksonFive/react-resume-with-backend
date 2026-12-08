---
description: "Next.js 16 App Router pages, layouts, route handlers, proxy and server/client boundaries"
applyTo: "src/app/**,admin/app/**,src/proxy.ts,admin/proxy.ts,next.config.ts,admin/next.config.ts"
---

# Next.js

## Mandatory rules

- Before using any Next.js API, read the matching guide under `node_modules/next/dist/docs/` for the installed version and heed deprecations. Do not rely on memory of older versions — for example, request interception lives in `src/proxy.ts`, not `middleware.ts`.
- Keep route handlers thin: parse and validate input, authorize, delegate to feature logic and map the result to an HTTP response ([Api](Api.instructions.md)). Extract shared request parsing into a route-local `utils.ts`, as in `src/app/api/designs/utils.ts`.
- Preserve server/client boundaries. Server-only modules (secrets, database, provider clients) import `server-only`; client modules start with `"use client"` and never import server-only code.
- Keep framework-required default exports for pages, layouts and special files; use `export const` everywhere else.
- Declare `export const runtime = "nodejs"` when a handler depends on Node APIs.
- Load client-only, SSR-unsafe modules (Three.js) through `next/dynamic` with `ssr: false` and register the dynamic import in `scripts/check-static-imports.mjs`.

## References

- `src/app/api/designs/[id]/versions/route.ts` — thin handler: auth, rate limit, Zod input, delegation, stable error codes.
- `src/components/designer/preview/studio-preview.tsx` — `next/dynamic` client-only 3D viewer.

## Enforcement

| Rule                                                                | Status    | Mechanism                                                                           |
| ------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------- |
| Next.js lint rules (`no-html-link-for-pages`, `no-sync-scripts`, …) | Automatic | Oxlint `nextjs/*` and `@next/eslint-plugin-next`                                    |
| Deprecated APIs in `.tsx`                                           | Automatic | Oxlint `typescript/no-deprecated`                                                   |
| Route and type generation                                           | Automatic | `pnpm typecheck` runs `next typegen`; `pnpm build:isolated` in `verify:full` and CI |
| Reading installed docs, thin handlers, server/client boundaries     | Manual    | Review                                                                              |
