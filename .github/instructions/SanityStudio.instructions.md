---
description: "Sanity Studio package: schemas as a contract with the website, separate toolchain, environment and deployment"
applyTo: "backend/**"
---

# Sanity Studio

`backend/` is the Sanity Studio that edits the portfolio's CMS content. It is a separate pnpm package with its own `backend/pnpm-lock.yaml`; run its commands inside `backend/` and verify it with `pnpm verify:backend` from the repository root.

## Rules

- Schemas live in `backend/schemas/` and are registered in `backend/schemas/index.ts`.
- Schema names and field names are a contract with the website. The GROQ queries in `react-resume-template/src/hooks/usePortfolioItems.ts` and `react-resume-template/src/hooks/useProfileImage.ts` and the types `PortfolioItem` and `SanityImage` in `react-resume-template/src/data/dataDef.ts` must change in the same pull request as the schema.
- Adding an optional field is safe. Renaming or removing a field, changing its type or tightening validation affects content that already exists in the production dataset: stop and ask before doing it.
- Formatting uses Prettier defaults (double quotes, semicolons), unlike the website.
- `backend/.env` contains only the public project ID and dataset name. Never commit an API token or other secret; `.sanity/` and `dist/` are generated and ignored.
- Never run `pnpm deploy` (publishes the Studio) or modify production content unless explicitly asked.

## Known gaps

- The `header` schema is no longer read by the website; it is kept because its documents still exist in the dataset.
