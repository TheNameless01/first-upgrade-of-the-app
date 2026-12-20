# Skill 27 — Trilingual Equivalence, LTR/RTL Testing & Translation Auditing

*Complements `09_multilingual_rtl.md` and `PROJECT_MEMORY/04_CONTENT_AND_LOCALIZATION_STATUS.md`.*

## 1. Multilingual Equivalence (`en` | `fr` | `ar`)
- Treat English (`en`), French (`fr`), and Arabic (`ar`) as equal first-class locales sharing identical structure, lesson, and quiz IDs.
- Always render language selector endonyms in their native scripts: `English | Français | العربية`.
- Exempt only intentional asymmetries: flexible-length `acceptedKeywords` arrays and matching optional empty `missingNote: ""` fields.

## 2. LTR / RTL Layout Verification
- Confirm `<html lang="en" dir="ltr">` at boot; switching to `ar` must set `dir="rtl"`, and switching back to `en`/`fr` must restore `dir="ltr"`.
- Use logical CSS utilities (`start`/`end`, `ms-`/`me-`, `ps-`/`pe-`, `text-start`/`text-end`) so badges, drawers, leader-line cards, and segmented controls mirror naturally without clipping.
- When Chromium/Playwright is unavailable in the container, explicitly mark rendered visual LTR/RTL screenshots as `unavailable`—never claim unverified layout results.

## 3. Automated Translation Auditing Workflow
Run all three scripts after any locale or content change:
```bash
node scripts/audit-en-localization.mjs              # 11/11 EN files, parity, empty strings, FR/AR leaks, raw keys, tech leaks, lang/dir
node scripts/validate-content.mjs                   # EN/FR/AR parity across all 7 learning packs, 2,322 IDs, parent/level links, manifest GLBs
node scripts/audit-educational-content.mjs --strict # Zero developer-jargon leaks in learner prose
```
Investigate every flagged token rather than blindly expanding allowlists; fix genuine source defects (e.g., French-accented Latin terms or missing terminology items in AR/FR) at the root.
