# Performance Audit — Anatomia Atlas

## Audit Scope
Full-stack frontend and Three.js rendering audit across all 7 integrated creatures (Dog, Salmon, Cat, Cow, Horse, Frog, Human *Homo sapiens*), 2,386 anatomical structures, 210 lessons, 216 quizzes, and French/Arabic + RTL localization.

## Root Causes Identified
1. **Monolithic Entry Bundle (8.79 MB raw / 1.19 MB gzip)**:
   - `I18nProvider.tsx` statically imported all 22 FR+AR JSON files (5.5 MB raw), including `human_anatomy.json` (FR 1.63 MB + AR 1.98 MB) and all 14 species learning packs.
   - `App.tsx` imported all 8 routes eagerly, pulling `three`, `WebGLRenderer`, `DRACOLoader`, and procedural builders into the landing page.
   - `HomeView.tsx` imported `src/anatomy/structures.ts` (plus `humanZaCatalogData.json`, 660 KB) solely to display structure counts per creature card.
2. **Repeated WASM Loader Lifecycle (`src/viewer/glbLoader.ts`)**:
   - Every GLB fetch created and immediately disposed a fresh `DRACOLoader`, repeatedly tearing down WASM workers.
   - No in-flight fetch deduplication and no bounded LRU cache for compressed GLB bytes.
3. **O(N) Per-Interaction & Per-Frame Viewer Hot Paths (`src/viewer/AnatomyViewerEngine.ts`)**:
   - `pickStructureAtPointer()` allocated `.filter().map()` over all `meshEntries` (up to 2,827 on Human) on every hover and click.
   - `handlePointerMove()` ran full `applyVisualStates()` over all 2,827 meshes on hover change.
   - `emitProjectedAnnotations()` scanned all 2,827 `meshEntries` per pin per frame.
   - `setQuality()` tore down and reloaded GLB assets even though GLB geometry does not vary by visual quality.
   - Human lazy GLB modules loaded concurrently without a memory-friendly batch limit.
4. **O(N) Dataset & Search Scans (`src/anatomy/structures.ts`, `ExplorerView.tsx`)**:
   - Linear `.filter()`/`.find()` scans across 2,386 structures on every query, child lookup, and level resolution BFS.
   - `ExplorerView` executed Unicode NFD + Arabic tashkeel normalization across all 1,653 Human structures on every search keystroke.
5. **Synchronous Content Validator (`src/services/contentValidator.ts`)**:
   - Coupled tightly to static `LOCALE_BUNDLES`, blocking lazy-splitting of FR/AR anatomy JSON.

## Remaining Non-Blocking Optimization Opportunities
- **Duplicate Draco Assets**: Vite emits `draco_decoder-fzg4nYZr.js` (702.5 KB raw) + two `.wasm` variants + two JS wrappers inside `dist/assets/` alongside `public/draco/` (746 KB). Deduplicate only after verifying offline Draco decoding inside a real browser.
- **Residual `human-za-` Reference in Entry Chunk**: A small subset of entry-level metadata keeps `index-CObin2Q_.js` at 775.7 KB raw (146.2 KB gzip); further splitting `curriculum.ts` metadata on demand can reduce this further if needed.
- **Live Browser Profiling**: FPS, draw calls, shader compile latency, and WebGL VRAM are currently `unavailable` in this headless container (no Chromium/Playwright binary).
