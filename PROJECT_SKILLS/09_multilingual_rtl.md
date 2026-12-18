# Title: Multilingual JSON and Arabic RTL

**Description:** Add complete French and Arabic translations using the existing JSON locale bundles with accurate RTL layout and mixed Latin/Arabic rendering.

## Instructions
1. Add species metadata (`name`, `description`) under `creatures.<speciesId>` in both `src/i18n/locales/fr/anatomy.json` and `src/i18n/locales/ar/anatomy.json`.
2. Add every structure ID from `<species>Hierarchy.ts` under `structures.<id>` with all required fields: `name`, `location`, `function`, `importance`, and `levels: { beginner, intermediate, advanced }` (plus optional `origin`, `insertion`, `innervation`, `clinicalNote`).
3. Add guided stage texts (`guided.<speciesId>["1".."4"]`), lessons (`lessons.<id>`), and quiz prompts (`quizzes.<id>.prompt`) in both `fr/education.json` and `ar/education.json`.
4. Ensure any new UI strings maintain exact key parity between `fr/common.json` and `ar/common.json`.
5. Keep `.anatomia-viewport-ltr` on the WebGL canvas container and `dir="ltr"` on Latin scientific names inside Arabic UI.

## Expected result
Seamless FR (`ltr`) and AR (`rtl`) switching with proper Arabic typography, zero missing keys, and unmirrored 3D anatomy.

## Validation
- `npm run validate` verifies FR ↔ AR key parity and all required structure fields.
- Search works with French accents stripped and Arabic tashkeel/hamza normalized (`normalizeSearchText`).

## Avoid
- Hardcoding user-facing strings inside React components.
- Leaving Arabic entries in English/French or missing `levels.*` descriptions.

## References
- `src/i18n/I18nProvider.tsx`
- `src/i18n/locales/fr/`
- `src/i18n/locales/ar/`
