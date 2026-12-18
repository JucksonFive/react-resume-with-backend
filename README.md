# React Resume with Backend

Personal CV and developer portfolio of Jukka-Pekka Lappalainen, live at [jukkis.eu](https://www.jukkis.eu).

| Package | Description |
| --- | --- |
| [`react-resume-template/`](react-resume-template/README.md) | The website — Next.js 16 (Pages Router), React 19, TypeScript, Tailwind CSS v4, Vitest. Deployed on Vercel. |
| [`backend/`](backend/README.md) | Sanity Studio that edits the CMS content (profile, portfolio items). |

## Getting started

Requirements: Node.js 26 (see `.nvmrc`) and pnpm 12.30.1 (pinned in `packageManager`; Corepack or a newer pnpm switches to it automatically).

```bash
pnpm install:all     # installs both packages from their lockfiles
pnpm verify:full     # docs check + full verification of both packages
```

| Command | What it does |
| --- | --- |
| `pnpm verify:full` | `check:docs`, then `verify:frontend`, then `verify:backend` — the gate CI runs. |
| `pnpm verify:frontend` | Format check, lint, type check, Knip, tests with coverage and production build of the website. |
| `pnpm verify:backend` | Format check, lint, type check, Knip and build of the Sanity Studio. |
| `pnpm check:docs` | Fails when documentation references files or scripts that do not exist. |

Day-to-day commands (`pnpm dev`, `pnpm test`, `pnpm format`, …) run inside each package; see the package READMEs.

## Contributing

Contributors and AI coding agents start with [`AGENTS.md`](AGENTS.md) (workflow, verification, boundaries) and [`CONVENTIONS.md`](CONVENTIONS.md) (coding conventions). CI is defined in [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
