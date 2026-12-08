# Portfolio website

The website behind [jukkis.eu](https://www.jukkis.eu): a statically generated Next.js 16 Pages Router app with React 19, TypeScript, Tailwind CSS v4 and framer-motion. Portfolio items and the profile image come from Sanity and are fetched in the browser; the visitor chat is delivered through the `/api/chat` route.

Repository-wide workflow and conventions: [`AGENTS.md`](../AGENTS.md) and [`CONVENTIONS.md`](../CONVENTIONS.md). Animation guidelines: [`MOTION-SYSTEM.md`](MOTION-SYSTEM.md).

## Setup

```bash
pnpm install --frozen-lockfile
pnpm dev                        # type check, then http://localhost:3000
```

Create `.env.local` (git-ignored) for local development:

| Variable                                 | Used by                                   | Required                                     |
| ---------------------------------------- | ----------------------------------------- | -------------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`          | Sanity client (`src/client.ts`), public   | Yes — `next build` fails without it          |
| `NEXT_PUBLIC_SANITY_TOKEN`               | Sanity client, **shipped to the browser** | No — the dataset is read publicly without it |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | `src/pages/api/chat.ts`, server only      | Only for the chat widget                     |

## Scripts

| Script                                                 | Purpose                                                                                                                                                                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`                                             | Type check, then start the dev server (webpack).                                                                                                                                                                         |
| `pnpm build` / `pnpm start`                            | Type check, production build and sitemap/robots.txt generation; serve the build.                                                                                                                                         |
| `pnpm test` / `pnpm test:watch` / `pnpm test:coverage` | Vitest once, in watch mode, or with the 80 % coverage gate.                                                                                                                                                              |
| `pnpm lint`                                            | ESLint (`eslint.config.mjs`); fails on any warning.                                                                                                                                                                      |
| `pnpm format` / `pnpm format:check`                    | Prettier write / check.                                                                                                                                                                                                  |
| `pnpm typecheck`                                       | `tsc --noEmit`.                                                                                                                                                                                                          |
| `pnpm knip`                                            | Unused files, exports and dependencies (`knip.jsonc`).                                                                                                                                                                   |
| `pnpm verify`                                          | All of the above in order, building with a placeholder Sanity project ID (`pnpm build:verify`) so it needs no secrets or live CMS data. Run it via `pnpm verify:frontend` / `pnpm verify:full` from the repository root. |
| `pnpm lighthouse`                                      | Lighthouse CI accessibility and SEO audit of a finished build (needs Chrome; runs in CI).                                                                                                                                |
| `pnpm audit:deps`                                      | Fails on new high or critical advisories not allowlisted in `audit-ci.jsonc` (needs network; runs in CI).                                                                                                                |

## Deployment

Vercel deploys production and pull-request preview builds and serves the site at `https://www.jukkis.eu`. Its project settings (build command, environment variables) live in the Vercel dashboard, not in this repository; `pnpm build` is the build script it can use.

## Credits

Originally based on [react-resume-template](https://github.com/tbakerx/react-resume-template) by Tim Baker, released under the MIT license (see `LICENSE`).
