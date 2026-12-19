# Skill 13 — French and Arabic Anatomical Localization

> Companion to `../09_multilingual_rtl.md` and `../20_multilingual_educational_content.md`.

## Purpose
Ensure French and Modern Standard Arabic read like natively authored academic textbooks with equivalent scientific depth and correct RTL formatting.

## When to Use
When authoring, reviewing, or translating any learner-facing JSON or UI string.

## Step-by-Step Workflow
1. Author meaning-first academic French (proper accents, typography, clinical/veterinary nomenclature).
2. Author natural Modern Standard Arabic (accurate medical terminology, natural syntax, Arabic punctuation, proper RTL).
3. Wrap Latin scientific names with `dir="ltr"` in UI components so bidirectional text renders cleanly.
4. Verify term consistency against `PROJECT_MEMORY/EDUCATIONAL_CONTENT/ANATOMICAL_TERMINOLOGY_STANDARD.md`.

## Quality Requirements
- Equivalent scientific accuracy, nuance, and progression in FR and AR.
- Preserve English-ready key architecture for future locales.

## Common Mistakes
- Literal word-for-word translation that distorts anatomical meaning.
- Mixing unlocalized English labels (e.g., `PASS`, `Structures:`) into FR/AR interfaces.

## Validation
Run `node scripts/validate-content.mjs` and inspect mixed FR/AR/Latin strings in rendered views.

## Expected Deliverables
Synchronized FR/AR locale files with zero missing keys and consistent terminology.
