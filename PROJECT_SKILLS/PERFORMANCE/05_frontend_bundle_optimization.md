# Skill: Frontend Bundle Optimization

## Purpose
Minimize initial download, parse, and compile time so the landing experience renders fast even on modest hardware or slow connections, while keeping every feature intact behind lazy boundaries.

## Core Patterns (Applied in `App.tsx`, `I18nProvider.tsx`, `HomeView.tsx`, `vite.config.ts`)
1. **Route-Level Code Splitting (`React.lazy` + `Suspense`)**:
   - Keep `HomeView` synchronous for instant Frame-0 paint.
   - Lazy-load secondary views (`LibraryView`, `CreatureDetailView`, `ExplorerView`, `LearningCenterView`, `QuizzesView`, `ProgressView`, `SettingsView`).
2. **Vendor Chunk Isolation (`vite.config.ts`)**:
   - Group `node_modules/three` into a dedicated lazy `vendor-three` chunk so the landing screen never downloads `WebGLRenderer`, and browser caches persist across app edits.
3. **Decouple Heavy Metadata From Landing Pages**:
   - Never import the full 2,386-structure catalog (`structures.ts` + `humanZaCatalogData.json`) into `HomeView` just to read counts. Use a tiny verified lookup module (`structureCounts.ts`).
4. **Lazy-Load Inactive Locales & Content Packs**:
   - Ship only the small French UI core synchronously (`common.json`, `education.json`).
   - Load Arabic UI, FR/AR anatomy descriptions, Human 1,796-structure dictionaries, and per-species learning JSONs strictly on demand with in-flight promise deduplication.
5. **Image Loading Discipline**:
   - Keep hero plate image eager for LCP; add `loading="lazy" decoding="async"` to below-the-fold creature cards.
6. **Verify Entry Chunk Contents**:
   - After every build, inspect `dist/assets/index-*.js` for raw/gzip bytes and confirm zero leakage of `WebGLRenderer`, inactive language UI, or unused SDKs.
