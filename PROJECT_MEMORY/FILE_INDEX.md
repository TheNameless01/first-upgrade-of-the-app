# Anatomia Atlas — File Index

*Updated 2026-12-20 (Session 22).*

## GitHub Presentation & Documentation
- `README.md` — dual-audience repository presentation (overview, screenshots, 7-species matrix, Quick Start, documentation index, honest NC/SA licensing notes, FAQ, roadmap).
- `docs/assets/screenshots/` — **14** real `1440×900` Playwright/Chromium WebGL screenshots (`01-home-dashboard.png` through `14-arabic-rtl-localization.png`).
- `docs/` — **12** Markdown guides: `GETTING_STARTED.md`, `USER_GUIDE.md`, `SCREENSHOTS.md`, `ARCHITECTURE.md`, `PROJECT_STRUCTURE.md`, `ANATOMY_ASSET_PIPELINE.md`, `LOCALIZATION.md`, `PERFORMANCE.md`, `VALIDATION_AND_TESTING.md`, `CONTRIBUTING.md`, `CREDITS_AND_ATTRIBUTION.md`, and `TAURI_AND_TESTING.md`.

## Project Memory (`PROJECT_MEMORY/`)
### Active Core Documents
- `QUICK_START_FOR_NEW_SESSIONS.md` — concise onboarding brief (<1,000 words).
- `11_SESSION_HANDOVER.md` — latest verified state and handover (<1,500 words).
- `00_PROJECT_OVERVIEW.md` — mission, capabilities, entry points.
- `01_CURRENT_STATE.md` — current verified implementation snapshot.
- `02_ARCHITECTURE_MAP.md` — concise structural map and data flows.
- `03_TECHNICAL_DECISIONS.md` — key active technical & localization decisions.
- `04_CONTENT_AND_LOCALIZATION_STATUS.md` — EN/FR/AR status, counts, fixes.
- `05_ASSET_AND_LICENSE_REGISTRY.md` — compact 23-GLB & license summary.
- `06_VALIDATION_AND_TESTS.md` — CLI, build, lint, and environment QA status.
- `07_KNOWN_ISSUES.md` — verified open issues & environment limits.
- `08_COMPLETED_WORK_INDEX.md` — milestone index (Sessions 1–22).
- `09_DEVELOPMENT_RULES.md` — non-negotiable engineering & parity rules.
- `10_NEXT_STEPS.md` — prioritized roadmap.
- `SESSION_LOG.md` — concise append-only session log.
- `FILE_INDEX.md` — this file.

### Preserved Legacy Reference Documents
- `02_REQUIREMENTS_AND_PREFERENCES.md`, `03_ARCHITECTURE_AND_STRUCTURE.md`, `04_CREATURE_CATALOG.md`, `05_ASSET_PROVENANCE.md` (full per-organ provenance), `06_VISUAL_QUALITY_STANDARDS.md`, `07_DESIGN_DECISIONS.md`, `08_KNOWN_ISSUES_AND_REJECTIONS.md`, `09_DEVELOPMENT_HISTORY.md`.

### Specialty Subdirectories
- `UI_UX/DESIGN_SYSTEM.md`, `UX_AUDIT.md`, `MOTION_DESIGN.md`, `LANGUAGE_SELECTOR.md` — Session 15/16 visual identity, UX audit, motion rules, and `LanguageSelector` architecture.
- `LEARNING_EXPERIENCE/GUIDED_JOURNEYS.md`, `ENGAGEMENT_AND_PROGRESSION.md` — Session 16 8 trilingual Guided Journeys & ethical XP/rank progression.
- `SCIENTIFIC_QUALITY/ANATOMY_AUDIT.md`, `HUMAN_INTEGRITY_RECONCILIATION.md` — Session 15 7-species scientific audit & Session 18 reconciliation of 153 Human errors, 22+6 reparentings, procedural supplements, and validator hardening.
- `PERFORMANCE/` — Session 9/10 benchmarks, budgets, and stress-test notes (untouched).
- `EDUCATIONAL_CONTENT/` — Session 11 writing standards, reference policy, and FR/AR audits (untouched).

## Project Skills (`PROJECT_SKILLS/`)
- `01_`–`25_` — core engineering, 3D integration, RTL, curriculum, QA, and handover guides.
- `26_english_academic_localization.md` — English academic writing, anatomical/veterinary nomenclature, lesson & quiz localization.
- `27_translation_audit_and_qa.md` — trilingual equivalence, LTR/RTL checks, automated translation auditing.
- `28_memory_and_handover_maintenance.md` — documentation maintenance, word budgets, handover continuity.
- `PERFORMANCE/` & `EDUCATIONAL_CONTENT/` — deep specialty skill packs.

## Source & Assets
- `src/types/anatomy.ts` — domain types (`LanguageCode = 'en' | 'fr' | 'ar'`, `RecentStructureEntry`).
- `src/i18n/I18nProvider.tsx` — lazy locale loader, atomic zero-flash `setLanguage()`, cache maps, dev-only missing-key warnings.
- `src/i18n/locales/{en,fr,ar}/` — 33 JSON files (`common` 372 keys, `education`, `anatomy`, `human_anatomy`, 7 `*_learning` packs per locale).
- `src/anatomy/` — 6 non-human hierarchies, `humanMacroSpecs.ts`, `humanZaCatalogData.json`, `structures.ts`, `structureCounts.ts`, `manifest.ts`.
- `src/ambient/` — `LivingObservatoryCanvas.tsx`, `ambientMoods.ts`, `ambientSimulation.ts`, `butterflyRenderer.ts`, `fireflyRenderer.ts`, `types.ts` (Home-only interactive butterflies & fireflies).
- `src/assets/` — static ES-imported editorial plates (`src/assets/images/`).
- `src/audio/` — `types.ts`, `trackRegistry.ts`, `contextMapping.ts`, `audioPreferences.ts`, `MusicEngine.ts`, `MusicProvider.tsx` (split actions/snapshot contexts).
- `src/education/` — curriculum definitions, Human learning path, `journeys.ts` (8 trilingual Guided Journeys).
- `src/viewer/` — `AnatomyViewerEngine.ts` (dark studio + reduced-motion camera), `glbLoader.ts`, `salmonBuilder.ts`, `salmonAdvancedBuilder.ts`, `frogBuilder.ts`, `humanSupplementBuilder.ts`.
- `src/services/` — `performanceProfile.ts`, `contentValidator.ts`, `progressService.ts` (ethical XP/ranks + recent discoveries), `ambientPreferences.ts`.
- `src/components/` — `TopBar.tsx`, `MusicController.tsx`, `LanguageSelector.tsx`, `JourneyPlayer.tsx` (lazy), `ProgressionToast.tsx`, `HomeView.tsx`, `LibraryView.tsx`, `CreatureDetailView.tsx`, `ExplorerView.tsx`, `AnatomyViewport.tsx`, `LearningCenterView.tsx`, `QuizzesView.tsx`, `ProgressView.tsx`, `SettingsView.tsx`.
- `public/audio/` — `PROVENANCE.md`, original SMF MIDI scores, mastering `.spec.json` files, and FluidSynth/FFmpeg `48 kHz` stereo `.ogg`/`.mp3` loops (`discovery-mysterious-piano/`, `learning-cozy-piano/`, `quiet-focus-piano/`, `transition-arrangements/`).
- `public/models/` — 23 GLBs (`dog`, `cat`, `cow`, `horse`, `human` + `License.txt`).
- `public/draco/` — offline Draco decoders; `public/sw.js` — service worker (`anatomia-atlas-v4`).
- `scripts/` — `validate-content.mjs`, `audit-en-localization.mjs`, `audit-educational-content.mjs`, `generate-audio-scores.mjs`, `render-audio-tracks.mjs`, `test-audio-engine.ts`, `test-ambient-atmosphere.ts`.
- `tmp/emit_human_data.mjs` — pre-existing Human catalog emitter (preserve).
