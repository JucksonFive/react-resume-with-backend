---
description: "Professional content and its copies across metadata, structured data, crawler fallbacks and AI-search files"
applyTo: "react-resume-template/src/data/**,react-resume-template/src/components/Layout/Page.tsx,react-resume-template/src/pages/_document.tsx,react-resume-template/src/pages/api/og.tsx,react-resume-template/public/llms.txt,react-resume-template/public/site.webmanifest,react-resume-template/next-sitemap.config.js"
---

# Professional content

The site presents a real person to recruiters, clients and search engines. Accuracy outranks polish.

## Rules

- Never fabricate or embellish experience, qualifications, employers, project results, metrics or testimonials. When a change needs a fact you do not have, ask the user instead of inventing a placeholder that could ship.
- Never publish confidential employer or client information: internal project names, customers, code, figures or anything not already public.
- Keep personal data to what the owner has chosen to publish.
- The same professional facts — name, role, location, education, skills, contact and profile links — appear in several files. Change them together and keep them consistent:

  | File | Holds |
  | --- | --- |
  | `react-resume-template/src/data/data.tsx` | Page metadata, About section, social links |
  | `react-resume-template/src/components/Layout/Page.tsx` | `Person`/`WebSite` JSON-LD, Open Graph and Twitter tags |
  | `react-resume-template/src/pages/_document.tsx` | `<noscript>` summary for crawlers, `hreflang` |
  | `react-resume-template/src/pages/api/og.tsx` | Open Graph image defaults |
  | `react-resume-template/public/llms.txt` | Plain-text summary for AI search |
  | `react-resume-template/public/site.webmanifest` | App name and description |

- Content that lives in Sanity (profile image, portfolio items) is edited in the Studio, not in code.
- Keep the SEO infrastructure in `CONVENTIONS.md` §13 intact: a content change never removes metadata, structured data, the sitemap configuration or crawler allowances.

## Known gaps

- The GitHub profile differs between files: `data.tsx` links `JucksonFive`, while the JSON-LD `sameAs` in `Page.tsx` and the `<noscript>` summary in `_document.tsx` link `Hizaguru`. The owner has to decide which is correct.
