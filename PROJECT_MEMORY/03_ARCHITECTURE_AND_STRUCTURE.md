# Architecture and Directory Structure

> **Session 9 Update (2026-12-19)**: Added **Performance & Resource Optimization** architecture: `src/services/performanceProfile.ts` (`eco` | `balanced` | `high`), `src/anatomy/structureCounts.ts` (decoupling `HomeView` from the full catalog), route-level `React.lazy()` in `App.tsx`, `vendor-three` manual chunk in `vite.config.ts`, lazy dynamic imports + `bundleVersion` reactivity + O(1) Maps in `I18nProvider.tsx`, async `validateAnatomyContent()`, precomputed `structures.ts` O(1) Maps & memo caches, precomputed `searchIndex` in `ExplorerView.tsx`, singleton `DRACOLoader` + bounded LRU raw buffer cache + in-flight fetch dedup in `glbLoader.ts`, and `structureMeshesMap`/`visiblePickMeshes`/hover fast-path/in-place GLB `setQuality()`/batched Human module concurrency in `AnatomyViewerEngine.ts`. Full docs in `PROJECT_MEMORY/PERFORMANCE/` and 8 reusable skills in `PROJECT_SKILLS/PERFORMANCE/`.

> **Session 8 Update (2026-12-19)**: Added **Human (*Homo sapiens*)** as the 7th live creature: `src/anatomy/humanAssetMapping.ts`, `humanZaCatalogData.json` (1,643 canonical Z-Anatomy entries), `humanZaCatalog.ts`, `humanMacroSpecs.ts` (153 macro/intermediate nodes), `humanHierarchy.ts`, `src/viewer/humanSupplementBuilder.ts` (procedural skin & female reproductive supplements), `src/education/humanLearningPath.ts` (30 lessons / 36 quizzes), and `src/i18n/locales/{fr,ar}/{human_anatomy,human_learning}.json`. `AnatomyViewerEngine` gained clipping-aware raycasting, a `LineLoop` cut-plane frame helper, lazy module streaming (`public/models/human/*.glb`), and safe-margin `ProjectedAnnotation` anchors (`anchorX`, `anchorY`, `offscreen`, `isClipped`). `AnatomyViewport` gained an SVG leader-line layer and persistent `showSelectedBadge` readout.

## High-Level Architecture
Single-page React + TypeScript + Vite application with a decoupled imperative Three.js viewer engine (`AnatomyViewerEngine`), JSON-driven bilingual content, and modular per-species anatomy hierarchies.

```text
/
├── public/
│   ├── draco/                  # Local offline Draco decoder (.js/.wasm)
│   ├── icons/icon.svg          # App icon
│   ├── manifest.webmanifest    # PWA manifest
│   ├── sw.js                   # Offline service worker (registered in prod)
│   └── models/
│       ├── dog/                # 4 Meshopt GLBs (skeletal, muscular, visceral, integumentary)
│       └── cat/                # 4 Meshopt GLBs (added during cat integration)
├── scripts/
│   └── validate-content.mjs    # CLI validator: FR/AR parity, hierarchy refs, quizzes, paths
├── src/
│   ├── App.tsx                 # App shell, section routing, progress state handlers
│   ├── main.tsx                # Entry point + SW registration
│   ├── index.css               # Tailwind v4 + font vars + .anatomia-viewport-ltr
│   ├── types/anatomy.ts        # Shared TypeScript interfaces & unions
│   ├── creatures/registry.ts   # CREATURES registry (ids, systems, GLB URLs, facing, camera)
│   ├── anatomy/
│   │   ├── manifest.ts         # SOURCE_REFERENCES & ASSET_MANIFEST (provenance/licenses)
│   │   ├── structures.ts       # Combined ANATOMICAL_STRUCTURES + level rollup helpers
│   │   ├── dogHierarchy.ts     # 132 Dog anatomical nodes (parent/child across 3 levels)
│   │   ├── dogAssetMapping.ts  # GLB mesh name -> structureId, tissueKind, hex color
│   │   ├── catHierarchy.ts     # Cat anatomical hierarchy (added during cat integration)
│   │   ├── catAssetMapping.ts  # Cat GLB mesh name -> structureId, tissueKind, hex color
│   │   └── salmonHierarchy.ts  # 39 Salmon anatomical nodes
│   ├── assets/images/          # Scientific editorial anatomy plates (.jpg/.png)
│   ├── components/             # TopBar, Home, Library, Detail, Explorer, Viewport, Learn, Quizzes, Progress, Settings
│   ├── education/curriculum.ts # GUIDED_STAGES, GUIDED_TOURS, LESSONS, QUIZZES, ACHIEVEMENTS
│   ├── i18n/
│   │   ├── I18nProvider.tsx    # Context, RTL toggling, normalizeSearchText()
│   │   └── locales/{fr,ar}/    # common.json, anatomy.json, education.json
│   ├── services/
│   │   ├── progressService.ts  # localStorage read/write/achievements/reset
│   │   └── contentValidator.ts # Runtime validation helper for UI diagnostics
│   └── viewer/
│       ├── AnatomyViewerEngine.ts  # Imperative Three.js engine (scene, picking, damping, LOD)
│       ├── glbLoader.ts            # GLTFLoader + Draco + Meshopt + flattening + layer tagging
│       ├── materials.ts            # TissueMaterialCache (_fibre GLSL, ghost Fresnel, teal rim)
│       ├── proceduralCreatures.ts  # Procedural fallback (dog) + salmon entrypoint
│       ├── salmonBuilder.ts        # Sculpted morphometric Atlantic salmon builder
│       └── salmonAdvancedBuilder.ts# Lazy-loaded Advanced LOD details for salmon
├── PROJECT_MEMORY/             # Project-specific persistent memory & handover
├── PROJECT_SKILLS/             # Atomic reusable engineering skill guides
└── docs/TAURI_AND_TESTING.md   # Setup, Tauri path, QC checklist
```

## Model-Loading Pipeline
1. `ExplorerView` renders `AnatomyViewport`, passing `speciesId`, `layerState`, `learningLevel`, `quality`, and selection/override state.
2. `AnatomyViewerEngine.loadCreature(speciesId)` looks up `CreatureMetadata` in `registry.ts`.
3. For GLB-backed multi-system species (`systemGlbUrls`), it calls `loadMultiSystemGLBs()` **only for active systems** (always fetching at least `skeleton`). Remaining systems load lazily via `ensureSpeciesSystemsLoaded()` when switched to `visible` or `ghost`.
4. `glbLoader.ts` decodes Draco (local `/draco/`) and Meshopt (`MeshoptDecoder`), flattens hierarchy with `worldMatrix.decompose(...)` so custom `_fibre` attributes stay in local space, assigns `TissueMaterialCache` materials, enables raycast layer `1`, and stores `meshName`, `structureId`, `system`, `tissueKind`, `hasVertexColor`, and `hasFibre` on `mesh.userData`.
5. `indexSubtreeMeshes()` computes `worldCenter`, `explodeVector`, and rolls each leaf ID up to the active `LearningLevel` via `resolveStructureForLevel()`.

## Progressive Detail-Level Mechanism
- One underlying anatomical model per species (plus optional lazy `minMeshLevel` sub-meshes like `dog-skel-hyoid`, `dog-skel-os-penis`, `cat-skel-clavicle`, or `salmonAdvancedBuilder.ts`).
- `AnatomicalStructureMeta.visibleInLevels` controls which grouped parent or individual leaf nodes appear in the tree, search, quizzes, and raycast picking.
- Switching levels re-maps `selectedStructureId`, `isolatedStructureId`, `hiddenStructureIds`, and `ghostedStructureIds` via `resolveStructureForLevel()` without reloading the scene.

## Localization & RTL Flow
- `I18nProvider` sets `document.documentElement.lang` and `document.documentElement.dir` (`ltr`/`rtl`).
- `.anatomia-viewport-ltr` in `index.css` locks the WebGL canvas container to LTR so anatomical left/right is never mirrored.
- Projected 3D pin labels apply `dir={dir}` individually per button, and scientific names apply `dir="ltr"`.
- `normalizeSearchText()` strips French diacritics and Arabic tashkeel/hamza variants for seamless bilingual search.
