# Engineering conventions

Canonical conventions for this repository, for people and agents alike. [`AGENTS.md`](AGENTS.md) owns the workflow and verification; path-specific additions live in [`.github/instructions/`](.github/instructions/). `§` references point to sections of this file.

Paths are relative to `react-resume-template/` unless they start with `backend/` or `.github/`. Follow existing behaviour and public contracts; do not refactor unrelated code only to apply a convention. Each convention marked **(lint)**, **(tsc)**, **(knip)**, **(test)** or **(CI)** is enforced automatically — see the [enforcement table](#enforcement).

## 1. Principles

- Make the smallest complete change. Readability beats cleverness; explicit beats implicit.
- Reuse the existing component, hook, helper or pattern before writing a new one.
- Avoid premature generalization. Extract a shared helper when it removes real, repeated logic — not for a hypothetical second use.
- Remove unused code instead of keeping speculative implementations **(knip)**. Git history keeps the old version.
- This is a small portfolio site: no enterprise layering, service containers, global state stores or new infrastructure without a concrete requirement.

## 2. Architecture and layout

The website is a Next.js 16 **Pages Router** app. Pages are statically generated; content that lives in Sanity is fetched in the browser through hooks; the only server code is in `src/pages/api/`.

| Location | Owns |
| --- | --- |
| `src/pages/` | Routes (`index.tsx`, `404.tsx`, `audioplayer/`), `_app.tsx`, `_document.tsx`. Thin: compose sections, no business logic. |
| `src/pages/api/` | Server routes: `chat.ts` (visitor chat → Telegram), `og.tsx` (Open Graph image, edge runtime). |
| `src/components/Sections/<Section>/` or `src/components/Sections/<Section>.tsx` | One folder or file per page section (Hero, About, Expertise, Projects, Testimonials, Header, Footer). |
| `src/components/ui/` | shadcn/ui primitives (`components.json`). Extend with a variant instead of copying. |
| `src/components/motion/` | Shared animation components and `tokens.ts` — see `MOTION-SYSTEM.md`. |
| `src/components/Layout/Page.tsx` | Document head: metadata, canonical URL, Open Graph, JSON-LD. |
| `src/hooks/` | Reusable hooks (`useX.ts`), including the Sanity data hooks. |
| `src/data/` | Static site content (`data.tsx`) and its types (`dataDef.ts`). |
| `src/functions/`, `src/lib/` | Small pure helpers (`calculateMyAge.ts`, `utils.ts` with `cn`). |
| `src/client.ts` | The single Sanity client and `urlFor` image-URL builder. |
| `backend/schemas/` | Sanity document schemas; see [SanityStudio](.github/instructions/SanityStudio.instructions.md). |

- Keep features isolated: a section's private components stay in its folder; move code to a shared location only when a second section needs it.
- Do not add barrel files (`index.ts` that only re-exports); import from the defining module. A section's `index.tsx` that *is* the section component is fine.
- Avoid circular imports and miscellaneous "utils" grab-bags.

## 3. TypeScript

- Keep `strict` compiler settings; never relax `tsconfig.json` to make code compile **(tsc)**.
- No `any` **(lint)**. Accept untrusted values as `unknown` and narrow them with type guards or a Zod schema at the boundary (request bodies, `response.json()`, query results you do not control).
- No non-null assertions (`value!`) **(lint)**. Narrow or return early instead.
- No object-literal assertions (`{…} as T`) **(lint)**; annotate the variable instead (see `src/components/ui/sonner.tsx`). Prefer narrowing, `satisfies` and `as const` over `as`; never use `as unknown as T` in production code.
- Exported functions, hooks and components declare their parameter and return types **(lint)**.
- Use `===`/`!==` only **(lint)**. Prefer `const` **(lint)**; no `var` **(lint)**.
- Model fixed sets of values as `as const` objects with a derived union type, as `SectionId` in `src/data/data.tsx` does.
- Use `Readonly`/`readonly` for data that must not be mutated across a boundary.

## 4. Functional style

- Do not mutate parameters, props, React state or module-level data. Use non-mutating methods (`toSorted`, `toReversed`, spread) — `sortPortfolioItems` in `src/hooks/usePortfolioItems.ts` copies before sorting.
- Prefer pure functions with explicit inputs and outputs. Keep side effects (network, DOM, timers, storage) at the edges: hooks/effects, event handlers and API routes.
- Prefer declarative transformations (`map`, `filter`, `find`) over index loops. A local accumulator or an animation loop may mutate when that is clearer.
- Name non-trivial conditions as predicates (`isRateLimited`, `isExternalLink`) instead of repeating inline boolean expressions.
- Pass a function point-free (`.filter(isPublished)`) only when its signature matches the callback exactly; keep the arrow otherwise (for example `parseInt`).

## 5. Naming and files

| Kind | Convention | Example |
| --- | --- | --- |
| Component file | PascalCase, one main component per file | `src/components/Sections/Projects/ProjectCard.tsx` |
| Hook file | `useX.ts`, camelCase | `src/hooks/usePortfolioItems.ts` |
| Helper file | camelCase verb phrase | `src/functions/calculateMyAge.ts` |
| shadcn primitive | lowercase, as generated | `src/components/ui/button.tsx` |
| Test | next to the implementation, `*.test.ts(x)` | `src/hooks/useWindow.test.ts` |
| Module-level design token | `SCREAMING_SNAKE_CASE` | `EASE_OUT` in `src/components/motion/tokens.ts` |

- Values and functions `camelCase`; types, interfaces and components `PascalCase`.
- Booleans and predicates read as questions: `is…`, `has…`, `can…`, `should…`.
- Give distinct concepts distinct names even when they share a type.

## 6. Imports and exports

- Static imports at the top of the file, sorted by `simple-import-sort` **(lint)**.
- Use `import type` for type-only imports in new code.
- `@/` resolves to `src/`. The shadcn primitives and `src/lib/` are imported through `@/` (as `components.json` generates them); elsewhere follow the surrounding file. Do not rewrite import styles in unrelated code.
- Pages and special files in `src/pages/` need their framework-required default export. Most component and hook files default-export their main symbol; the About sub-components in `src/components/Sections/About/` use named exports. Follow the file you are in, and never export the same symbol both ways **(knip)**. Constants and helpers with several exports use named exports. Export only what another module uses **(knip)**.
- Use `next/dynamic` only for a concrete reason: a client-only module (the header is loaded with `ssr: false` in `src/pages/index.tsx`) or measured code splitting.

## 7. React components and hooks

- Components follow the established shape: `const Name: FC<NameProps> = memo((props) => …)` (plain `FC` without `memo` for small leaf components), then `Name.displayName = 'Name'` whenever the component is wrapped in `memo` **(lint)**. Destructure props in the signature.
- Components render UI. Put data fetching, subscriptions and non-trivial state in a hook; put pure calculations in helpers.
- Derive values during render instead of mirroring them in state; every piece of state has one owner.
- `useEffect` synchronizes with external systems only. Every listener, observer, timer and subscription has cleanup. Follow the hook rules **(lint)**: no state updates in render, no synchronous `setState` in an effect body (reset state in the event handler that triggers the work, as `refetch` in `src/hooks/usePortfolioItems.ts` does), and read the latest callback with `useEffectEvent` instead of a ref assigned during render (`src/hooks/useNavObserver.tsx`).
- Subscribe to browser state with `useSyncExternalStore` (`src/hooks/useWindow.ts`).
- Async work in hooks ignores results that arrive after unmount or a newer request (the `cancelled` flag in `src/hooks/useProfileImage.ts`), and always leaves the UI out of the loading state on failure.
- Use `useMemo`/`useCallback` for a referential-stability or measured performance need, not by default.
- Keep JSX declarative: compute values before `return`; avoid nested ternaries.

## 8. State and data fetching

- Local component state and hooks only; no global state library.
- Sanity content is read through `client` from `src/client.ts`, inside the hooks in `src/hooks/`. Build image URLs with `urlFor` (`.width()`, `.auto('format')`) instead of loading originals.
- Keep GROQ queries in the hook that uses them; schema changes in `backend/schemas/` must stay compatible with them.
- Static content lives in `src/data/data.tsx`, typed by `src/data/dataDef.ts`.

## 9. Styling and motion

- Style with Tailwind CSS v4 utilities. Theme tokens are defined once in `src/globals.css` (`@theme`); use them instead of new raw colour values where a token exists.
- Compose classes with `cn` from `src/lib/utils.ts` and define variants with `cva` (`src/components/ui/button.tsx`).
- `src/globalStyles.scss` holds global and legacy styles (modal, base element styles). Do not add new global stylesheets or styling libraries.
- Inline `style` only for runtime-computed values and for `ImageResponse` markup in `src/pages/api/og.tsx`.
- Design mobile-first: base classes for small screens, `sm:`/`md:`/`lg:` for larger ones.
- Animations use the components and tokens in `src/components/motion/`, animate only `transform` and `opacity`, and respect reduced motion (`useReducedMotion`). Rationale and recipes: `MOTION-SYSTEM.md`.
- Icons: use the already installed `lucide-react`, `@heroicons/react` or `react-icons`; do not add another icon library.

## 10. Error handling and logging

- Never swallow an error silently. Hooks expose an `error` value; UI shows a fallback or a toast (`sonner`).
- Preserve the original error (`err instanceof Error ? err : new Error(…)`) when normalizing.
- API routes return stable JSON shapes (`{ok: true}` / `{ok: false, error}`) with an appropriate status code, and never leak internal errors, stack traces or upstream responses to the browser.
- No `console.log`; `console.warn`/`console.error` only for diagnostics that matter **(lint)**. Never log secrets.

## 11. Testing

- Vitest with Testing Library and jsdom (`vitest.config.ts`, `vitest.setup.ts`). Colocate tests with the code (`*.test.ts(x)`) **(test)**.
- Test behaviour a caller or user observes: rendered output found by role or label, hook return values, emitted requests — not implementation details.
- Fake external boundaries only. The Sanity client is mocked with `vi.mock('../client')` (`src/hooks/useProfileImage.test.ts`); never let tests reach Sanity, Telegram or any other live service.
- Build fixtures with the production types (`SanityImage`, `PortfolioItem`) instead of casting partial objects; use real platform objects such as `new DOMRect(…)` where jsdom provides them.
- Cover failure paths: rejected requests, empty results, invalid input.
- Coverage thresholds are 80 % for statements, branches, functions and lines on the modules listed in `coverage.include` in `vitest.config.ts` **(test)**. Add a module to that list when you add tests for it; never lower a threshold or remove a module to pass.
- Never skip a failing test, weaken an assertion or add retries to get a green run.

## 12. Accessibility

- Target WCAG 2.2 AA. Lighthouse accessibility must stay ≥ 0.9 on `/` and `/audioplayer` **(CI)**; the full `jsx-a11y` recommended rule set runs in lint **(lint)**.
- Use semantic HTML: one `<h1>` per page, ordered headings, landmarks (`header`, `nav`, `main`, `footer`), `<button>` for actions and `<a href>` for navigation.
- Every image has meaningful `alt` text, or `alt=""` when decorative; decorative SVGs are `aria-hidden`.
- Every control is keyboard reachable with a visible focus style (`focus-visible:`); icon-only controls have an accessible name.
- Dialogs trap focus, close on `Escape` and return focus to the opener (`src/components/Modal/Modal.tsx`).
- Never convey information by colour alone; keep text contrast ≥ 4.5:1.

## 13. SEO and discoverability

Preserve the existing SEO infrastructure; Lighthouse SEO must stay ≥ 0.9 **(CI)**:

- `src/components/Layout/Page.tsx`: unique `<title>` and description, canonical URL, Open Graph and Twitter tags, `robots` meta, and the `Person` and `WebSite` JSON-LD.
- `src/pages/_document.tsx`: `lang`, `hreflang` links and the `<noscript>` fallback with the core professional summary for crawlers.
- `next-sitemap.config.js`: generates `sitemap.xml` and `robots.txt` during `pnpm build`, including the explicit allowances for AI crawlers. Edit the config, never the generated `public/robots.txt`.
- `public/llms.txt`: plain-text summary for AI search engines.
- `src/pages/api/og.tsx`: the Open Graph image.

Keep the professional facts (name, role, location, skills, links) consistent across these files and `src/data/data.tsx` — [Content](.github/instructions/Content.instructions.md) lists them. Important content must be present in the statically generated HTML; do not move crawlable text behind client-only rendering.

## 14. Security and privacy

- Anything prefixed `NEXT_PUBLIC_` is public. Never put a secret in one. Server-only secrets are read only in `src/pages/api/`.
- Validate every untrusted input at runtime with Zod — request bodies, query parameters and external API responses ([ApiRoutes](.github/instructions/ApiRoutes.instructions.md)).
- Escape user input before inserting it into HTML or a formatted message (`escapeHtml` in `src/pages/api/chat.ts`). Treat `dangerouslySetInnerHTML` as unsafe unless the value is static or `JSON.stringify`-serialized JSON-LD.
- Public write endpoints keep their abuse controls (rate limit, honeypot, size limits).
- External links that open a new tab use `rel="noopener noreferrer"`.
- Collect no more visitor data than a feature needs. The site has no analytics; adding any requires explicit approval and must be privacy-conscious (no third-party tracking cookies without consent).

## 15. Performance

- Keep pages statically generated and client JavaScript minimal; prefer CSS for simple effects.
- `next.config.js` sets `images.unoptimized: true`, so `next/image` does not resize: ship pre-optimized assets (WebP, sized for their slot) and size Sanity images with `urlFor`.
- Fonts: the site uses the system font stack (`src/globalStyles.scss`); do not add web fonts without a measured reason.
- Load heavy, client-only code with `next/dynamic`, and do not change an eager import to lazy (or back) without checking the effect on the bundle.
- Core Web Vitals lint rules from `eslint-config-next/core-web-vitals` are errors **(lint)**.
- Optimize only with a measurement (Lighthouse, bundle output) and state it in the PR.

## 16. Dependencies, documentation and hygiene

- Dependencies follow the rules in `AGENTS.md`. No unused dependencies, files or exports **(knip)**.
- Prettier is the formatter **(lint)**: `react-resume-template/.prettierrc` (single quotes, 120 columns, no bracket spacing) for the site and Prettier defaults for `backend/`. Do not format by hand against it.
- Comments explain *why* — a constraint, decision or non-obvious behaviour — never *what* the syntax does. Give exported helpers and hooks whose purpose is not obvious from the name a short JSDoc. Write comments in English. Remove commented-out code.
- A lint suppression is allowed only for a genuine false positive, scoped to one line and justified: `// eslint-disable-next-line <rule> -- <reason>` (examples in `src/components/Modal/ReactPortal.tsx`). Unused suppressions fail lint **(lint)**.
- Update documentation in the same change when behaviour, commands or conventions change **(CI: `pnpm check:docs`)**.

## 17. Self-review checklist

Before reporting work as done, review the final diff against this list:

- [ ] The change is minimal, scoped to the task and reuses existing code.
- [ ] Each modified module keeps one clear responsibility; no new barrel files or grab-bag utilities.
- [ ] Types are explicit at boundaries; no `any`, unsafe assertions or untrusted data used without validation.
- [ ] No mutation of props, state or shared data; side effects live in hooks, handlers or API routes and have cleanup.
- [ ] Tests cover the changed behaviour and its failure paths.
- [ ] Accessibility, SEO metadata, performance and security are preserved.
- [ ] Professional content is accurate and consistent across the files in §13.
- [ ] No dead code, unused exports or dependencies, debugging logs or unjustified suppressions.
- [ ] Affected documentation is updated.
- [ ] `pnpm verify:full` passed on the final code.

## Enforcement

| Convention | Mechanism |
| --- | --- |
| Formatting | Prettier `format:check` in both packages |
| No `any`, non-null or object-literal assertions; `===`; `const`; explicit boundary types | ESLint (`eslint.config.mjs`) with `typescript-eslint` |
| Hook rules, display names, Core Web Vitals, Next.js rules | `eslint-config-next/core-web-vitals` (`react`, `react-hooks`, `@next/next`) |
| Accessibility attributes | `eslint-plugin-jsx-a11y` recommended rules; Lighthouse accessibility ≥ 0.9 in CI |
| SEO basics | Lighthouse SEO ≥ 0.9 in CI (`lighthouserc.json`) |
| Import order; no `console.log` | ESLint `simple-import-sort`, `no-console` |
| Unused suppressions | ESLint `reportUnusedDisableDirectives` (warning, fails with `--max-warnings=0`) |
| Strict types | `tsc --noEmit` (`pnpm typecheck`) and `next build` |
| Unused files, exports and dependencies | Knip (`knip.jsonc` in the site, defaults in `backend/`) |
| Behaviour and coverage ≥ 80 % | Vitest `test:coverage` |
| Build integrity | `next build` + `next-sitemap`; `sanity build` |
| Documentation references, `applyTo` globs, `packageManager` pins | `scripts/check-docs.mjs` (`pnpm check:docs`) |
| Known vulnerabilities | `pnpm audit:deps` (audit-ci, allowlist in `audit-ci.jsonc`) in CI |
| Architecture, naming, functional style, content accuracy, privacy, comments | Review |
