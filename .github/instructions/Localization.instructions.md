---
description: "User-visible copy, English and Finnish locale resources, translation keys and error-message boundaries"
applyTo: "src/lib/locale-*.ts,src/lib/i18n.ts,src/lib/i18n/**,src/components/**/*.tsx,src/app/**/*.tsx"
---

# Localization

## Mandatory rules

- Display UI copy only through `react-i18next` (`const { t } = useTranslation()`, `t("artwork.uploadError")`). Components never import `src/lib/locale-EN.ts` or `src/lib/locale-FI.ts` directly.
- Add every new user-visible string — headings, buttons, placeholders, tooltips, notifications, form feedback, accessibility labels, user-facing metadata — to `englishTranslation` in `src/lib/locale-EN.ts` **and** natural Finnish to `finnishTranslation` in `src/lib/locale-FI.ts`. Reuse an existing key when the meaning matches.
- Keep keys short and grouped by feature: at most two semantic words per segment (`checkout.payNow`, `privacy.accountUse`), never sentence-shaped.
- Use i18next interpolation and pluralization for dynamic values; never concatenate translated fragments.
- Keep API error payloads, logs, diagnostics, exception names and technical identifiers in English and unlocalized. Return stable codes from the server and translate the message the UI displays ([Api](Api.instructions.md)).
- Domain utilities return translation keys or codes, not copy, so components can translate them.
- Preserve existing visible copy in a pure refactor. Do not introduce another localization mechanism.

User-provided content, text from external systems, test fixtures and internal identifiers need not be localized.

## Decision criteria

| Text                                                                                             | Location                                                                   |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| New UI copy                                                                                      | `translation` namespace in both locale files                               |
| UI message for an API error                                                                      | Translation key chosen by the client from the error code                   |
| Server logs, HTTP error codes                                                                    | English literals in code                                                   |
| Legacy `*Text` objects (`sharedText`, `printSizingText`, …) in the English-only `copy` namespace | Do not extend for new UI copy; migrate to `translation` when touching them |

## References

- `src/components/designer/print/automatic-validation-summary.tsx` — renders keys returned by a domain util.
- `src/lib/i18n.ts` — resource and namespace setup.
- `src/lib/i18n/resources.test.ts` — EN/FI key parity test.

## Known gaps

- `t()` keys are untyped strings (no i18next `CustomTypeOptions`); a missing key is caught only by tests or review.
- The `copy` namespace and `finnishErrors` are English-only, so those texts fall back to English in Finnish.

## Enforcement

| Rule                                                     | Status    | Mechanism                                                                                                                                   |
| -------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| No hardcoded copy in `src/` UI                           | Automatic | `scripts/check-localized-copy.mjs` (first step of `pnpm lint` and `verify:fast`); skips `src/app/api/`, `src/lib/i18n/`, tests and `admin/` |
| EN/FI structure and key parity                           | Automatic | `satisfies EnglishTranslation` in `src/lib/locale-FI.ts` and `src/lib/i18n/resources.test.ts`                                               |
| Key length, translation quality, no localized API errors | Manual    | Review                                                                                                                                      |
