# Sanity Studio

Content Studio for the portfolio website. It defines the `profile`, `portfolioItems` and `header` document types in `schemas/`, which the website reads through the queries in `react-resume-template/src/hooks/`.

Rules for changing schemas: [SanityStudio instructions](../.github/instructions/SanityStudio.instructions.md). Repository workflow: [`AGENTS.md`](../AGENTS.md).

## Setup

```bash
pnpm install --frozen-lockfile
pnpm dev          # Studio on http://localhost:3333
```

`.env` holds the public project ID and dataset name (`SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET`).

## Scripts

| Script                              | Purpose                                                                              |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `pnpm dev` / `pnpm start`           | Run the Studio locally / serve a built Studio.                                       |
| `pnpm build`                        | Build the Studio into `dist/`.                                                       |
| `pnpm deploy`                       | Publish the Studio to Sanity — only on explicit request.                             |
| `pnpm lint`                         | ESLint with `@sanity/eslint-config-studio`; fails on any warning.                    |
| `pnpm format` / `pnpm format:check` | Prettier write / check (Prettier defaults).                                          |
| `pnpm typecheck`                    | `tsc --noEmit`.                                                                      |
| `pnpm knip`                         | Unused files, exports and dependencies.                                              |
| `pnpm verify`                       | All checks and the build; run it via `pnpm verify:backend` from the repository root. |
