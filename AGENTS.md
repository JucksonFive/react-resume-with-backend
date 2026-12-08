# Agent instructions

Entry point for AI coding agents and human contributors. This file owns the **workflow**; [`CONVENTIONS.md`](CONVENTIONS.md) owns the **coding conventions**. Each rule has one canonical location — reference it instead of restating it.

**Priority when rules conflict:** correctness and security > accessibility and accurate content > readability > consistency > brevity. Follow the higher-priority rule and mention the conflict in your report.

## Project

A public personal CV and developer portfolio for Jukka-Pekka Lappalainen, served at `https://www.jukkis.eu`.

| Path | What it is |
| --- | --- |
| `react-resume-template/` | The website: Next.js 16 **Pages Router**, React 19, TypeScript, Tailwind CSS v4, Vitest. Statically generated pages, CMS content fetched from Sanity in the browser, two API routes (`/api/chat`, `/api/og`). Deployed by Vercel. |
| `backend/` | Sanity Studio (content schemas for profile, portfolio items and header). Deployed to Sanity with `pnpm deploy` — only on explicit request. |
| `package.json` (root) | Repository-level commands only; it has no dependencies. Each package keeps its own `pnpm-lock.yaml`. |
| `scripts/check-docs.mjs` | Fails when documentation references files or scripts that do not exist. |

The site is small by design. Do **not** introduce authentication, databases, new backend services, state-management or data-fetching libraries, or other infrastructure without an actual requirement from the user.

## Instruction files

| File | Scope |
| --- | --- |
| [`CONVENTIONS.md`](CONVENTIONS.md) | Canonical engineering conventions (TypeScript, React, styling, testing, accessibility, SEO, security, performance). |
| [`.github/instructions/`](.github/instructions/) | Path-specific additions, applied automatically by Copilot via `applyTo` and read manually by other agents when touching those paths: API routes, the Sanity Studio and professional content. |
| [`.github/agents/`](.github/agents/) | Copilot custom agents (accessibility, designer, frontend-dev). They defer to this file and `CONVENTIONS.md`. |
| `react-resume-template/AGENTS.md` | Written and kept current by `next dev`. Its Next.js blocks apply to the website package; everything else is defined here. |

## Workflow

**Before implementation**

1. Read this file, `CONVENTIONS.md` and every `.github/instructions/*.instructions.md` whose `applyTo` matches the files you will touch.
2. Read the code you will change, its callers and its tests. Find the existing component, hook, helper or pattern that already solves part of the task.
3. For Next.js APIs, read the matching guide under `react-resume-template/node_modules/next/dist/docs/` — this Next.js version differs from older releases.
4. Choose the smallest maintainable change. Keep application behaviour and visual appearance unchanged unless the task asks otherwise.

**During implementation**

1. Follow `CONVENTIONS.md`; reuse existing components, hooks and utilities.
2. Keep the change scoped to the task; no drive-by refactors.
3. Preserve accessibility, security, performance and the SEO infrastructure (`CONVENTIONS.md` §12–§15).
4. Add or update focused tests for changed behaviour, including failure paths.
5. Remove code, exports and dependencies your change made unused.

**After implementation**

1. Review the complete diff (`git diff`) as a reviewer would, using the checklist in `CONVENTIONS.md` §17.
2. Run targeted checks while iterating (`pnpm test`, `pnpm lint`, `pnpm knip` inside the package).
3. Run `pnpm verify:full` from the repository root. It includes Knip.
4. Fix every failure your change introduced and rerun `pnpm verify:full` until it passes.
5. Report what changed, why, and the actual verification results.

A task is complete only when `pnpm verify:full` has passed on the final state of the code. If it cannot run, report the blocker and which checks did not run. Never claim a check passed without running it, and never bypass, weaken or skip a check (`--no-verify`, lowered thresholds, broad ignores, disabled rules) to get a green result. Distinguish pre-existing failures from new ones.

## Verification

Run from the repository root after `pnpm install:all` (Node from `.nvmrc`, pnpm from `packageManager`):

| Command | Runs |
| --- | --- |
| `pnpm verify:full` | **Mandatory final gate.** `pnpm check:docs`, then `pnpm verify:frontend`, then `pnpm verify:backend`. |
| `pnpm verify:frontend` | In `react-resume-template/`: `format:check` → `lint` → `typecheck` → `knip` → `test:coverage` → `build`. |
| `pnpm verify:backend` | In `backend/`: `format:check` → `lint` → `typecheck` → `knip` → `build`. |
| `pnpm check:docs` | Documentation references, `applyTo` globs and `packageManager` pins. |

- The scripts are non-interactive, never modify source files and stop at the first failing stage with a non-zero exit code. Fix formatting with `pnpm format` inside the package.
- The website build inside `verify` uses a placeholder Sanity project ID, so verification never depends on live CMS data or local secrets.
- CI (`.github/workflows/ci.yml`) runs the same `pnpm verify:full`, then `pnpm lighthouse` (accessibility and SEO scores, needs Chrome) and `pnpm audit:deps` (known-vulnerability gate, needs network). Run those two locally only when relevant; report local and CI results separately.
- Tests must never reach live services, paid APIs or production data.

## Security boundaries

- Never commit secrets. Anything prefixed `NEXT_PUBLIC_` is shipped to every visitor's browser.
- Server-only secrets (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) are read only in `react-resume-template/src/pages/api/`.
- Stop and ask before changing the contact/chat flow's abuse controls, handling of visitor data, analytics, deployment configuration, or anything that touches production content in Sanity.
- Never run `pnpm deploy` (Sanity) or trigger a deployment unless explicitly asked.

## Dependencies

- Use pnpm with the committed lockfile of the package you change; never another package manager.
- Add a dependency only when no installed package or a few lines of code solve the problem. Explain the reason in the report and PR.
- Remove dependencies that become unused; Knip enforces this.
- Upgrades are separate tasks unless the user asks otherwise. Next.js may print upgrade reminders during `next dev`/`next build`: report them to the user instead of acting on them during unrelated work.

## Documentation

- Update the affected document in the same change when behaviour, commands, scripts, file locations or conventions change: this file, `CONVENTIONS.md`, `.github/instructions/`, `.github/agents/`, the package READMEs or `react-resume-template/MOTION-SYSTEM.md`.
- Instructions describe the actual implementation. Reference real files, record known gaps explicitly and add new conventions to their single canonical file. `pnpm check:docs` rejects references to missing files and scripts.
- Prefer automated enforcement (TypeScript, ESLint, Prettier, Knip, tests) for new conventions and record the mechanism in the enforcement table of `CONVENTIONS.md`.

## Content

The site presents a real person. Never fabricate or embellish experience, qualifications, employers, project metrics or testimonials, and never expose confidential employer or client information. Content rules are in [Content](.github/instructions/Content.instructions.md).

## Git

- Do not commit, push, open pull requests or deploy unless explicitly asked.
- Work on a branch, never directly on `master`. Branch names: `<type>/<short-kebab-description>` with `feat`, `fix`, `refactor`, `chore`, `docs`, `ci` or `test`.
- Commit subjects are short, imperative English. Never use `--no-verify`; force-push only with `--force-with-lease`.
- Isolate parallel work in a separate worktree (`git worktree add -b <branch> ../react-resume-with-backend-<topic> origin/master`) and never disturb uncommitted work in another checkout.
- A PR description states the change, the reasoning, the verification results (local and CI separately) and known limitations.
