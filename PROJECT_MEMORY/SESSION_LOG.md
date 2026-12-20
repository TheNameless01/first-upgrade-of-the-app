# Session Log

Concise append-only log of major sessions. For deeper history see `09_DEVELOPMENT_HISTORY.md` and `08_COMPLETED_WORK_INDEX.md`.

- **Sessions 1–8**: Built Anatomia Atlas foundation, FR/AR + RTL localization, 7 species (Dog, Cat, Cow, Horse, Salmon, Frog, Human), 210 lessons, 216 adaptive quizzes, clipping planes, and SVG leader lines.
- **Session 9**: Reduced entry chunk `-91.4%` (`9.0 MB → 775.6 KB`), introduced O(1) structure maps, lazy i18n/route splitting, singleton DRACO + bounded LRU cache, and decoupled `PerformanceProfile`.
- **Session 10**: Stress-tested loading architecture, disposal, LRU budgets, and `eco`/`balanced`/`high` profiles (`PROJECT_MEMORY/PERFORMANCE/`).
- **Session 11**: Deep academic rewrite/enrichment of all 210 FR/AR lessons and 216 quizzes with textbook references; cleared 833 technical-leak candidates (`PROJECT_MEMORY/EDUCATIONAL_CONTENT/`).
- **Session 12**: Restored all 7 original Z-Anatomy Draco GLBs + `License.txt` into `public/models/human/` (`18.09 MiB`, `2,827/2,827` nodes mapped) and re-aligned `humanSupplementBuilder.ts`.
- **Session 14 (2026-12-20)**:
  - Completed first-class English (`en`, default LTR) localization across all 11 files (`common.json`, `education.json`, `anatomy.json`, `human_anatomy.json`, and 7 `*_learning.json` packs = 2,390 entries, 210 lessons, 216 quizzes).
  - Updated `LanguageCode`, `I18nProvider.tsx` (eager EN shell, lazy FR/AR + catalogs + learning packs, dev-only missing-key warnings), `TopBar.tsx`, `SettingsView.tsx`, `contentValidator.ts`, `index.html`, `manifest.webmanifest`, and `metadata.json`.
  - Created `scripts/audit-en-localization.mjs` and extended `scripts/validate-content.mjs` to validate EN/FR/AR across all 7 learning packs.
  - Fixed 28 French-accented Latin terms in `en/human_anatomy.json` and restored 1 missing Arabic term (`M. serratus ventralis`) in `ar/dog_learning.json`.
  - Established compact permanent memory files (`00_`–`11_`, `SESSION_LOG.md`, `QUICK_START_FOR_NEW_SESSIONS.md`, `FILE_INDEX.md`) and added `PROJECT_SKILLS/26–28`.
  - Verified: `audit-en-localization` `0/0`, `validate-content` `0/0`, `audit-educational-content --strict` `0`, `tsc --noEmit` `0`, `vite build` `50` chunks (`index-Jefx_MFn.js` `777.4 KB`, `hasWebGLRenderer: false`).
