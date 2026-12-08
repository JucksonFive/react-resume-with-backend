---
description: "Tailwind CSS v4 styling, theme tokens, shared UI primitives and class composition"
applyTo: "src/**/*.tsx,src/**/*.css,admin/**/*.tsx,admin/**/*.css"
---

# Styling

## Established practice

- Style with Tailwind CSS v4 utilities. Theme tokens (colors, radii, fonts) are defined once with `@theme inline` in `src/app/globals.css`; use the token utilities instead of raw color values.
- Before building a control, reuse a primitive from `src/components/ui/` (shadcn-style components built on `@base-ui/react`). Extend it with a variant rather than duplicating it.
- Define component variants with `cva` from `class-variance-authority`, as `src/components/ui/button.tsx` does, and merge conditional classes with `cn` from the `cn` package (`import { cn } from "cn"`).
- Use a CSS module only for styling Tailwind cannot express clearly (keyframe-heavy motion or complex editorial layouts). Existing examples: `src/components/home/hero-motion.module.css`, `src/components/contact/contact.module.css`.
- Icons come from `lucide-react`.
- Keep accessible focus states and sufficient contrast; Lighthouse audits accessibility in `verify:full`.

## Prohibited

- Inline `style` for static styling. Use it only for runtime-computed values (positions, transforms, user-chosen colors) and for `ImageResponse` markup such as `src/app/opengraph-image.tsx`.
- New global stylesheets beyond `src/app/globals.css` and the admin's `admin/app/workspace.css`, and new styling libraries.
- Encoding business state in class-name strings that tests or logic depend on.

## Enforcement

Manual review. Lighthouse accessibility runs in `verify:full` (see the known gap in [Performance](Performance.instructions.md)).
