---
description: "Jira issue selection, branches, worktrees, commits and pull requests, including updates to existing PRs"
---

# Git workflow

## Main is PR-only

- Never commit or push to `main`. Work on a feature branch, push it and open a PR; merge only after CI is green through the approved review process.
- Never use `--no-verify`. Rewrite a pushed branch only with `--force-with-lease` after checking the remote state, never plain `--force`.
- Branch protection was unavailable for this private free-plan repository; do not reinvestigate the same GitHub API 403 unless the plan or settings changed.

## Jira issue selection

- Questions, explanations, reviews without changes and design discussions need no issue. A user may explicitly exempt a task.
- First decide whether the work is incremental to an existing PR. Requests about an existing PR, the current PR or its branch are incremental unless the user explicitly asks for a new PR; ambiguous requests continue the existing PR.
- New independent implementation uses one authoritative Jira issue unless the user asks for more. Create an issue only after the user approves; otherwise ask for an existing key.
- Use only real issue keys retrieved from Jira; never invent or guess one. Before committing or opening a PR, verify the issue exists and that branch, commits and PR use the same key. Report mismatches instead of renaming branches, rewriting history or changing PR metadata.
- Never create an issue automatically for an existing PR that has none, and never reassign existing work to another issue.
- If Jira is unavailable, report the blocker for Jira-associated work and continue unrelated local work.

## Branches and worktrees

- Jira-associated branch: `<JIRA-KEY>-<short-kebab-description>`, e.g. `LUOTU-42-refactor-localization`.
- Work exempted from Jira: `<type>/<short-kebab-description>` with the established types `feat`, `fix`, `refactor`, `chore`, `docs`, `ci` or `test`.
- Do not rename an existing branch to match a convention; keep the branch when adding to an existing PR.
- Isolate parallel work in a sibling worktree based on current `origin/main`: `git worktree add -b <branch> ../<repo>-<topic> origin/main`, then `pnpm install --frozen-lockfile`, `pnpm install` inside `infra/`, and `pnpm sql:install` (or reuse an existing `.sql-tools` environment). Never disturb uncommitted work in another checkout.

## Commits

- Jira-associated subject: `<JIRA-KEY>: <Imperative description>`; otherwise an imperative English subject. Keep subjects concise, preferably within 72 characters.
- Do not rewrite existing history only to apply this convention.

## New pull requests

1. Push the final commit, run the PrintQualityGate regression and `pnpm verify:full` on the clean `HEAD` (see `AGENTS.md`).
2. Create the PR only with `pnpm pr:create --fill`, adding `--title` and `--body-file` as needed; the wrapper refuses to run unless the latest full verification passed on the current clean `HEAD`. Never bypass it with `gh pr create` or the GitHub UI.
3. Title a Jira-associated PR `<JIRA-KEY>: <Concise description>` with the key matching branch and commits.
4. The description contains the Jira link (when associated), an implementation summary, relevant technical decisions, verification results — local and CI reported separately — and known limitations or security considerations.

## Existing pull requests

- Preserve the title, original purpose, description, Jira reference and branch. Never rename a PR or redefine its purpose for incremental fixes, tests, linting, formatting or documentation.
- Document incremental changes additively in a suitable section without duplicating entries. Correct outdated details only when that does not change the PR's purpose.
- An update request never authorizes a new Jira issue or PR.

## Enforcement

| Rule                                                                   | Status    | Mechanism                                                                        |
| ---------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------- |
| No direct push to `main`                                               | Automatic | `.husky/pre-push` locally and the `main-push-checks` CI job                      |
| Branch contains current `main`                                         | Automatic | `main-freshness` stage of `verify:fast` and the "PR includes latest main" CI job |
| Full verification before PR                                            | Automatic | `scripts/verify/create-pr.ts` behind `pnpm pr:create`                            |
| Jira key consistency, PR description content, existing-PR preservation | Manual    | Review                                                                           |
