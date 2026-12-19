# Current Implementation State

*Last verified via direct codebase audit, `validate-content.mjs`, `audit-educational-content.mjs --strict`, `lint_applet`, and `compile_applet` on 2026-12-19 (Session 11 — Academic, Educational & Learner-Facing Content Transformation).*

## Verified Implemented Features

- **7 Fully Integrated Creatures (`CREATURES` in `src/creatures/registry.ts`)**:
  - **Dog** (*Canis lupus familiaris*): 4 Vet Atlas GLBs, 259 meshes / 132 nodes, 30 lessons / 30 quizzes.
  - **Cat** (*Felis catus*): 4 Vet Atlas GLBs, 269 meshes / 134 nodes, 30 lessons / 30 quizzes.
  - **Cow** (*Bos taurus*): 4 Vet Atlas GLBs, 218 meshes / 104 nodes, 30 lessons / 30 quizzes.
  - **Horse** (*Equus caballus*): 4 Vet Atlas GLBs, 249 meshes / 107 nodes, 30 lessons / 30 quizzes.
  - **Salmon** (*Salmo salar*): procedural multi-layer morphometric builder, 39 nodes, 30 lessons / 30 quizzes.
  - **Frog** (*Rana temporaria*): sculpted multi-module organic procedural builder (`frogBuilder.ts`), 95 meshes / 62 leaves / 74 nodes, 30 lessons / 30 quizzes.
  - **Human** (*Homo sapiens*): 7 Z-Anatomy Draco GLB modules (`public/models/human/*.glb`, 19 MB, 2,827 raw mesh nodes, 0 unmapped) + procedural skin & female reproductive supplements (`humanSupplementBuilder.ts`), 13 sub-systems, Male/Female variants, 3 clipping planes (sagittal/coronal/axial) with wireframe cut-plane outline & clipping-aware raycasting, **1,796** total hierarchy entries (**34** Beginner / **118** Intermediate / **1,653** Advanced), **30 lessons (10/10/10)** and **36 adaptive quizzes (12/12/12)** across all 10 interactive formats.
- **Total Content**: **2,322** validated anatomical structures (`0 errors | 0 warnings`; **2,386** total including supplements), **210** progressive lessons, **216** distinct adaptive quizzes, **7** ES-imported editorial plates bundled into `dist/assets/`.
- **Performance & Resource Optimization (Session 9 — see `PROJECT_MEMORY/PERFORMANCE/`)**:
  - Entry chunk (`index-*.js`) reduced from **9,001.9 KB raw / 1,216.6 KB gz** → **775.7 KB raw / 146.2 KB gz** (**-91.4% raw / -88.0% gz**) via `React.lazy()` routes, `vendor-three` manual chunk, lazy FR/AR locale & learning JSON imports, and `structureCounts.ts` decoupling from `HomeView`.
  - O(1) indexed `src/anatomy/structures.ts` + memoized `resolveStructureForLevel` (**16.39 → 0.50 ms**), `getStructureChildren` (**32.30 → 0.25 ms**), and precomputed `ExplorerView` search index (**113.31 → 32.80 ms** for 100× FR Human searches).
  - Singleton `DRACOLoader`/`GLTFLoader`, in-flight fetch dedup, neuter-safe bounded LRU GLB buffer cache, cached `visiblePickMeshes`, `structureMeshesMap`, O(k) hover fast-path, in-place `setQuality()` for GLBs, batched Human concurrency, and decoupled `PerformanceProfile` (`eco` | `balanced` | `high`) in Settings.
- **3D Viewer & Selection UX (`AnatomyViewerEngine.ts`, `AnatomyViewport.tsx`, `ExplorerView.tsx`)**:
  - Clipped-half raycast filtering (`clipPlane.distanceToPoint(hit.point) < -0.0005`), subtle `LineLoop` cutting-plane outline, SVG leader lines connecting 3D anchors (`anchorX`, `anchorY`) to safe-margin clamped label cards, persistent RTL-safe top-start Selected Structure badge (gated by `showSelectedBadge` in `QuizzesView`), top-end hover/tour banner, and quick Inspector focus/re-center button.
  - Complete FR/AR `human_anatomy.json` cleanup (0 regex corruptions, 0 unbalanced parens, 0 noise tokens, 28 AR bronchus fixes).
- **Educational Content & Terminology Quality (Session 11 — see `PROJECT_MEMORY/EDUCATIONAL_CONTENT/`)**:
  - `node scripts/audit-educational-content.mjs --strict`: reduced learner-facing technical-leak candidates from **833 → 0** across all 22 FR/AR locale files (raw enums, `(modèle Z-Anatomy)` tags, source/tool names, triangle/mesh/cache jargon).
  - Verified academic textbook/nomenclature references attached to **210 / 210 lessons (100%)** in both FR and AR (replacing raw `'z-anatomy'`/`'bodyparts3d'` labels in Human).
  - **24 flagship lesson entries** (12 lessons × FR/AR across Human, Salmon, and Dog) deeply rewritten for storytelling, species specificity, and 3-level continuity; **186 remaining lessons/lang** cleaned & cited (pending deep prose rewrites); **90 quiz items** still lack `genericWrongFeedback`.
  - Localized hardcoded English validation badges in `SettingsView.tsx`.
- **Verification Limitations**: No headless browser (`chromium`, `google-chrome`, `playwright`) is installed in this container. All checks above are code/CLI/Node/build/lint verified; live FPS, FCP/LCP, draw calls, and WebGL VRAM remain `unavailable` pending desktop browser QA.
