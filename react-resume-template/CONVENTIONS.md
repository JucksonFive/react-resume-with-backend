# Coding Conventions

Universal rules for all code in this repository: TypeScript, React, Next.js, Node.js scripts, SQL, tests and infrastructure, whether written by people or agents. Domain rules live in `.github/instructions/`; `AGENTS.md` routes tasks to them and owns the workflow.

Follow existing behaviour and public contracts. Do not refactor unrelated code merely to apply a convention.

## 1. General engineering principles

- Make the smallest complete change that solves the problem. Avoid speculative dependencies, generic frameworks, premature abstractions and unrelated rewrites.
- Prefer simple, explicit code. Optimize only when a measurement or concrete constraint justifies it.
- Keep features isolated and modules cohesive; one module, component, hook or function has one responsibility. Layer ownership is defined in [Architecture](.github/instructions/Architecture.instructions.md).
- Separate business decisions from I/O (network, database, filesystem, clock, randomness, environment): a functional core with an imperative shell.
- Keep side effects visible and failures observable; never swallow an error silently.
- Respect the existing toolchain (pnpm, Oxlint, Oxfmt, Vitest, Playwright, Knip, SQLFluff, Squawk). Do not introduce ESLint or Prettier runtimes or replace tools in an unrelated task.
- Update the relevant document under `docs/` when behaviour, interfaces or operational constraints change.

## 2. Code documentation

- Give every new or modified function — including internal helpers, arrow functions, React components and hooks — concise English JSDoc: its purpose, each parameter (`@param`) and the return value (`@returns`). TypeScript provides the types; do not repeat them in prose.
- Document side effects, business rules, constraints and edge cases that affect callers. Use `@throws` only when the function can actually throw.
- For components describe the responsibility and meaningful prop behaviour; for hooks the state and lifecycle role, arguments, returned API and effects.
- Comment a decision, invariant or constraint the code cannot express; never narrate syntax. Remove stale, misleading or commented-out code.
- Write all code and SQL comments in English. Do not document generated files, dependencies or build artifacts. SQL comment requirements are in [Database](.github/instructions/Database.instructions.md).

## 3. Naming

- `camelCase` for values and functions, `PascalCase` for types, enums, classes and components; follow the existing kebab-case file names.
- Prefixes: `is…`/`has…` for predicates, `can…` for capabilities, `should…` for decisions, `needs…` for requirements, `get…` for retrieval, `create…` for construction.
- Name booleans and extracted conditions for their business meaning (`canPurchase`, `requiresVerification`), never `valid`, `ok` or `check`.
- Distinguish semantically different values even when they share a type, e.g. `recommendedWidthInches`, `maximumPrintableWidthInches` and `selectedWidthInches`.

## 4. Formatting, readability and complexity

- Oxfmt is authoritative (80 columns, no semicolons, double quotes, trailing commas). Do not fight its output or format by hand.
- Separate consecutive statements, declarations and functions with exactly one blank line, put a blank line before a `return` that follows another statement, keep imports adjacent and never leave multiple consecutive blank lines.
- Always brace `if` bodies. Keep every `if`/`else if` condition on one line: extract a multiline expression into a named immutable `const` first. Keep simple conditions inline (`if (!design)`).
- Prefer guard clauses and early returns; keep control-flow nesting at three levels or less. Never nest ternaries or mix `&&`, `||` and `?:` in JSX or complex control flow.
- Keep every function, including components, hooks, scripts and tests, at or below cyclomatic complexity **12**, counted as ESLint does (`if`, loops, `case`, `catch`, `?:`, `&&`, `||`, `??`, `?.` and default parameters). Never disable or raise `complexity`, `max-depth`, `max-nested-callbacks` or `no-nested-ternary`.
- Reduce complexity by partitioning decisions — guard clauses, a typed lookup `Map`, one predicate per rule group — or by extracting a cohesive, testable unit. Naming a condition improves readability but not the score; do not create single-use wrappers only to lower it.
- File length is a review signal, not a target: inspect functions near 50 lines, components and hooks near 150–200 and files near 300 for mixed responsibilities.
- Preserve behaviour exactly when refactoring: decision order, short-circuiting, error messages, `null`/`undefined`/`NaN` semantics and hook dependencies. Negating `a < b` to `a >= b` changes `NaN` handling, and hoisting a side-effectful expression into a `const` can change whether it runs. For untested scripts, compare the old and new implementations on generated inputs before replacing them.
- Do not suppress a lint or type error to make a change pass. A genuine false positive may use a narrow `// oxlint-disable-next-line <rule> -- <reason>`.

## 5. Dead code and dependency hygiene

- Do not keep unused code, exports, dependencies, components, types, fixtures, obsolete tests or debugging logs. Export a symbol only when another module or a framework consumes it.
- Remove superseded implementations together with their replacement unless backward compatibility is explicitly required; keep meaningful regression coverage.
- Validate every Knip finding before removing code. `pnpm knip` runs in `verify:fast`; `pnpm knip:production` runs in `verify:full`.
- `knip:production` analyses imports only from `src/app/`, so production dependencies used solely in `src/features/`, `src/services/`, `src/components/` or `src/lib/` appear unused. They are listed in `knip.json` `ignoreDependencies`; any addition needs a code-verified justification in the PR description. Never suppress a Knip finding otherwise.

## 6. Self-review checklist

Apply before nontrivial implementation and again on the final diff:

- [ ] Each modified module has one cohesive responsibility; no god-component, god-hook or moved monolith.
- [ ] Authoritative domain rules are reused, not duplicated; new state is necessary, correctly owned and derived where possible.
- [ ] Side effects are isolated, failures surfaced and async work cancellation-safe.
- [ ] Exported boundaries are explicitly typed, mutation is avoided and no unsafe assertion hides invalid data.
- [ ] Conditions are readable and one-line; no nested ternaries; functions stay within complexity 12.
- [ ] UI text is translated into English and Finnish; internal HTTP errors are not localized.
- [ ] Tests assert independent, observable behaviour and cover important failure paths.
- [ ] Secrets, authorization, accessibility, public contracts and performance are protected.
- [ ] The diff has no unrelated edits, dead code or tool suppressions, and affected instructions are updated.

Passing Oxfmt, Oxlint and TypeScript does not prove the code is readable; review the diff as a human would.

## Enforcement

| Rule | Status | Mechanism |
| --- | --- | --- |
| Formatting, semicolons, quotes | Automatic | Oxfmt `format:check` |
| Statement spacing, blank lines | Automatic | Oxlint `@stylistic/padding-line-between-statements`, `@stylistic/no-multiple-empty-lines` |
| Braced `if` | Automatic | Oxlint `curly` |
| Complexity 12, depth 3, nested callbacks 3, nested ternaries | Partial | Oxlint reports them as warnings, which do not fail `pnpm lint`; 15 complexity warnings remain |
| Dead code, unused exports and dependencies | Automatic | Knip in `verify:fast` and `verify:full` (not in GitHub CI) |
| JSDoc, naming, one-line conditions, docs updates | Manual | Review |

Follow-up: raise the four readability rules to errors once the existing complexity warnings are refactored.
