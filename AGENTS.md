# Agent Instructions

This file is the entry point for coding agents and human contributors. It defines how work is done; `CONVENTIONS.md` holds the universal coding rules; `.github/instructions/*.instructions.md` hold domain rules. Each rule has exactly one canonical location.

**Priority:** correctness and security > clear responsibility boundaries > readability > consistency > brevity. When instructions conflict, follow the higher-priority one and disclose the conflict in your report.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Agent responsibilities

- Deliver the smallest complete change that solves the request; keep application behaviour unchanged unless a change is requested.
- Use the repository as the source of truth. Reuse existing helpers, schemas and patterns before adding new ones.
- Never weaken a check, hook, assertion, coverage threshold, network guard or authorization rule to obtain a green result.
- Report outcomes faithfully: name every check that failed, was skipped or ran against a different revision.

## Task workflow

1. **Classify the request.** Questions, explanations, reviews and design discussions without code changes need no Jira issue or branch. For implementation, decide whether it is new work or incremental to an existing PR ([GitWorkflow](.github/instructions/GitWorkflow.instructions.md)).
2. **Load instructions.** Before modifying code, read `CONVENTIONS.md`, then every instruction file the routing table selects. Re-run this step when the task's scope grows into another row.
3. **Inspect.** Read the code you will change, its callers, contracts and existing tests, and the reference implementations named in the selected instruction files.
4. **Implement** with focused tests for changed behaviour, including relevant failure paths.
5. **Verify** as described below.
6. **Deliver** through a feature branch and PR; never commit or push to `main`.
7. **Report** what changed, why, which checks passed for which revision, and any remaining risk.

## Instruction routing

Read only the rows that match the task. A path-specific file also applies whenever you edit a file matching its `applyTo` frontmatter.

| Task | Read |
| --- | --- |
| Any code change | `CONVENTIONS.md`, [TypeScript](.github/instructions/TypeScript.instructions.md), [FunctionalProgramming](.github/instructions/FunctionalProgramming.instructions.md) |
| New module, feature folder, file move, cross-feature import | [Architecture](.github/instructions/Architecture.instructions.md) |
| Type or model placed in, or moved to, a shared location | [SharedModels](.github/instructions/SharedModels.instructions.md), [Architecture](.github/instructions/Architecture.instructions.md) |
| Business rule, domain model, row/DTO mapper | [DomainLayer](.github/instructions/DomainLayer.instructions.md) |
| React component or hook | [React](.github/instructions/React.instructions.md), [Localization](.github/instructions/Localization.instructions.md), [Styling](.github/instructions/Styling.instructions.md) |
| Page, layout, route handler, proxy, server/client boundary | [NextJS](.github/instructions/NextJS.instructions.md) |
| API endpoint, webhook, client request module, Zod schema | [Api](.github/instructions/Api.instructions.md), [Security](.github/instructions/Security.instructions.md), [NextJS](.github/instructions/NextJS.instructions.md) |
| SQL, migration, RLS, database access | [Database](.github/instructions/Database.instructions.md), [Security](.github/instructions/Security.instructions.md) |
| Auth, payments, credits, uploads, secrets, external services | [Security](.github/instructions/Security.instructions.md) |
| User-visible text | [Localization](.github/instructions/Localization.instructions.md) |
| Unit, integration or contract test | [Testing](.github/instructions/Testing.instructions.md) |
| Playwright test | [E2ETesting](.github/instructions/E2ETesting.instructions.md), [Testing](.github/instructions/Testing.instructions.md) |
| Bundle size, 3D viewer, images, Lighthouse | [Performance](.github/instructions/Performance.instructions.md) |
| Branch, commit, PR, Jira, worktree | [GitWorkflow](.github/instructions/GitWorkflow.instructions.md) |
| Changing any instruction file | This file's maintenance rules |

## Ambiguous requirements

- Resolve ambiguity from the request, the code, existing tests and these instructions before asking.
- Ask only when the answer changes the implementation and no safe default exists: product behaviour, public contracts, data migrations, money, credits, security and anything destructive or outward-facing.
- When proceeding on an assumption, state it in the report and PR description.
- When instructions contradict the implementation, investigate which one is correct. Report the contradiction and fix the instruction or the code in a focused change; never silently follow either.

## Verification

**COMMIT → FAST · PUSH → FAST · CREATE PR → FULL · PR CI → QUALITY + SECURITY**

- Husky `pre-commit` and `pre-push` run `pnpm verify:fast`. Rely on them; when no commit or push happens, run `pnpm verify:fast` explicitly before reporting work as verified. Never use `--no-verify` and never change hooks to save time.
- `verify:fast` requires `origin/main` to be an ancestor of `HEAD`, then runs format/lint (including the localized-copy and instruction-integrity checks), Knip, SQL tool tests and SQL lint, TypeScript and the fast design-generation unit gate. If the freshness check fails, update the branch first.
- Before opening a PR, run the PrintQualityGate regression and then `pnpm verify:full` on the final clean `HEAD`:

  ```bash
  pnpm test -- src/features/design-generation/print-quality-gate.test.ts -t "checks actual transparent pixels rather than only the alpha channel"
  pnpm verify:full
  ```

  `verify:full` adds coverage, production Knip, the isolated build, Lighthouse and diff-aware Semgrep. Rerun it if source or configuration changes after a passing run.
- Playwright is excluded from `verify:fast` and `verify:full`. Run `pnpm test:e2e` or `pnpm verify:e2e` only when explicitly required.
- Runs write `summary.txt`, `summary.json` and `failures.json` under `.verify/runs/<id>/`; `.verify/latest` points to the newest run. On success read only the summary. On failure start from `.verify/latest/failures.json`, read a short log excerpt only if needed, rerun the affected stage (`pnpm verify:unit`, `pnpm verify:security`) and rerun the full gate after the fix. Never stream full logs, traces or reports into agent context.
- Automated tests must never reach paid AI APIs, production data or live services. The guarded runners and their rules are canonical in [Testing](.github/instructions/Testing.instructions.md); `pnpm test:e2e:live` runs only with separate explicit authorization.
- Local hooks and `pnpm pr:create` do not replace GitHub CI. Report local and CI results separately.

## Definition of done

1. The selected instruction files were followed and existing code and architecture were reused.
2. Changed behaviour has focused tests, including relevant failure paths. Documentation-only or behaviour-preserving changes need appropriately scoped verification, not invented tests.
3. The final diff passes the self-review checklist in `CONVENTIONS.md` §6.
4. Required verification passed for the exact reported revision, or the report names what was not run and why.
5. No new lint findings, suppressions or disabled checks were introduced to silence a failure.

Keep completion reports concise: what changed, why, which checks passed, and remaining risks or limitations.

## Instruction maintenance

- Add a new convention to its single canonical file: universal rules to `CONVENTIONS.md`, domain rules to the matching instruction file, process rules to this file or GitWorkflow. Reference a rule instead of restating it.
- Architectural changes, renamed scripts and file moves must update the affected instructions and their references in the same change.
- Evaluate every new mandatory rule for automated enforcement (Oxlint, TypeScript, Knip, a repository check or a test) and record its status in the instruction file's **Enforcement** section. Claim enforcement only after verifying it.
- Instructions describe the actual implementation. Reference real files instead of long generic examples, and record known gaps explicitly instead of documenting unfinished work as established architecture.
- `§` references always mean `CONVENTIONS.md` sections.
- `scripts/check-instructions.mjs` (part of `pnpm lint` and `pnpm verify:fast`) validates frontmatter, `applyTo` globs, routing, referenced files, `pnpm` scripts, section references and duplicated rules. Fix the instruction, not the check.
- When following up on an existing PR, never rewrite its title or description; append to it as described in GitWorkflow.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
