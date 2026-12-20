---
name: i18n-copy
description: Procedure and copy rules for user-facing strings. Use when adding or changing any text a user sees — keeps every locale in step and holds the per-language style rules.
---

# i18n-copy

> The procedure and the copy rules apply whatever translation library you use. `<t('ns.key')>` below stands for your library's own call.

## Where strings live
- `<path to locale file(s)>`. Locale order: `<en → … >`.
- Translation call: `<t('ns.key')>`. Placeholders inside a string: `<{{name}}>`.

## Procedure
1. Refer to the string by key in the code, through the translation call, and put the source-language value in the source locale.
2. **In the same commit**, add the key to every other locale. If a translation is uncertain, use the source text — but the key must exist. "Translate later" does not happen.
3. Verify:
   ```bash
   <key-parity check>       # every locale has the same key set
   <usage check>            # every key the code uses exists in the source locale
   <hardcoded-string check> # nothing user-visible bypasses the translation call
   ```
   If your locales are JSON files, one per language, the first two are included: `node scripts/check-i18n-parity.mjs <locales dir> <reference>` and `node scripts/check-i18n-usage.mjs <src dir> <reference file> --fn=<your function name> --ext=<your file types>` (copy them from the templates; they run on Node but read a project in any language). The third needs a parser for your UI templates; until you have it, read the files you touched for quoted text and for attributes that hold visible text (placeholders, titles, labels for screen readers). Each of the three exists because its absence let a defect live for months.
4. Record in the devlog: "i18n `<ns>.*` N keys × M locales".

## Copy rules
- **Tokens that stay in one language everywhere**: <plan names, feature names that the UI and docs both use>.
- **One term per concept per locale.** Keep the glossary here:

| Concept | <locale A> | <locale B> |
|---|---|---|
| | | |

- **Register per locale**: <formal / informal, the pronoun>.
- **Write, do not translate.** Copy in a language should read as if it was written in that language. Read it aloud. If it sounds like the source language wearing a costume, rewrite it.

## Translation checks
These cases come from Branchy’s JavaScript translation library. Add checks for the behavior of the library in use.
- A default text passed alongside the key — `t('key', 'English')` — is not a translation. The key is never registered and every language shows the default.
- A fallback written as `t('key') || 'fallback'` never falls back when the library returns the key name for a missing key: the name is not empty.
- A number that arrives as an empty value prints as the text "null" unless it is handled before formatting. In Branchy this was an unlimited quota, which could not be sent as a number.
