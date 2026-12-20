# Architecture Map

*Concise structural map. Detailed historical diagrams remain in `03_ARCHITECTURE_AND_STRUCTURE.md`.*

## Top-Level Layout
- `src/App.tsx`: App shell, state routing, lazy-loaded secondary views (`ExplorerView`, `LessonsView`, `QuizzesView`, `SettingsView`, etc.). `HomeView` stays decoupled from Three.js and full anatomy data via `src/anatomy/structureCounts.ts`.
- `src/types/anatomy.ts`: Core domain types including `LanguageCode = 'en' | 'fr' | 'ar'`, `LearningLevel`, `QualityLevel`, `PerformanceProfile`, `StructureSpec`.
- `src/i18n/`:
  - `I18nProvider.tsx`: Eager `en` shell (`common`, `education`); lazy `fr`/`ar` shell, anatomy catalogs, and 21 `*_learning.json` packs; deduplicated dev-mode `warnMissing()` diagnostics; sets `document.documentElement.lang` and `dir`.
  - `locales/{en,fr,ar}/`: **33 JSON files total** (11 per language: `common.json`, `education.json`, `anatomy.json`, `human_anatomy.json`, and 7 `*_learning.json` packs).
- `src/anatomy/`: Hierarchy files for 6 non-human species, `humanMacroSpecs.ts` (153 specs), `humanZaCatalogData.json` (1,643 Z-Anatomy leaves), `structures.ts` (O(1) lookup Maps + memoized caches), `structureCounts.ts` (lightweight Home metrics), `manifest.ts` (asset & license registry).
- `src/creatures/registry.ts`: Registry of all 7 creatures, metadata, and static ES-imported editorial plates.
- `src/education/`: Curriculum definitions (`curriculum.ts`, `humanLearningPath.ts`, etc.) mapping IDs to localized learning packs and 3D structures.
- `src/viewer/`: `AnatomyViewerEngine.ts` (single active specimen on GPU, clipping planes, raycast cache, O(k) hover), `glbLoader.ts` (singleton DRACOLoader/GLTFLoader, bounded LRU raw buffer cache), `salmonBuilder.ts` (+ lazy `salmonAdvancedBuilder.ts`), `frogBuilder.ts`, `humanSupplementBuilder.ts`.
- `src/services/`: `performanceProfile.ts`, `contentValidator.ts` (EN/FR/AR runtime validator), progress/storage helpers.
- `src/components/`: `TopBar.tsx` (native selector `English | Français | العربية`), `SettingsView.tsx` (segmented language control + localized validation status), viewer/lesson/quiz UI.
- `public/`: `models/{dog,cat,cow,horse,human}/*.glb`, `models/human/License.txt`, `draco/*`, `sw.js`, `manifest.webmanifest`.
- `scripts/`: `validate-content.mjs` (EN/FR/AR integrity), `audit-en-localization.mjs` (strict EN QA), `audit-educational-content.mjs` (learner prose audit).

## Key Data Flows
1. **Frame-0 Boot**: `index.html` (`lang="en" dir="ltr"`) → `index-*.js` (`777.4 KB`, zero Three.js) → `HomeView` + `en/common.json` + `en/education.json`.
2. **Creature Open**: Lazy-loads `vendor-three` + viewer engine + active locale's `anatomy.json`/`human_anatomy.json` + GLBs (or procedural builder) + species `*_learning.json`.
3. **Language Switch**: Updates `LanguageCode`, flips `dir` (`ltr`/`rtl`), lazy-loads missing locale bundles once into O(1) Map cache, persists preference in `localStorage`.
