# Skill 20: Multilingual Educational Content

## Description
Author atomic, scientifically accurate multilingual JSON educational content supporting LTR and RTL languages with strict key parity and zero 3D orientation mirroring.

## Instructions
1. Isolate large per-species curriculum translations into dedicated atomic JSON files (e.g., `src/i18n/locales/{lang}/{species}_learning.json`) rather than bloating shared `common.json` or `education.json`.
2. Author natural, domain-accurate translations directly in each target language (e.g., French and Arabic anatomical terminology)—avoid literal machine-like phrasing or leaving English stubs.
3. Keep structural IDs, option keys, pair keys, and sequence keys strictly identical across every locale file so TypeScript definitions map cleanly without language-specific branches.
4. Enforce proper RTL layout (`dir="rtl"`) for UI chrome, reading order, progress bars, and feedback cards while wrapping the WebGL 3D canvas in an explicit LTR container so left/right anatomy is never mirrored.
5. Run automated parity scripts checking missing keys, empty strings, terminology arrays, and UI labels across all supported locales before finishing.

## Expected Result
Consistent, culturally natural multilingual educational content with zero missing keys, broken fallbacks, or mirrored 3D anatomy.

## Validation Criteria
- Automated script confirms 100% key parity across all locales for lessons, quizzes, options, pairs, sequences, feedback, and UI strings.
- Zero empty required fields in any locale.
- 3D viewport container preserves LTR orientation when active language is RTL.
