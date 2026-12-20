# Current Implementation State

*Last verified via direct codebase audit, GLB binary/node inspection, HTTP asset checks, `validate-content.mjs`, `audit-educational-content.mjs --strict`, `lint_applet`, and `compile_applet` on 2026-12-20 (Session 12 — Complete Human 3D Anatomy Restoration).*

## Verified Implemented Features

- **7 Fully Integrated Creatures (`CREATURES` in `src/creatures/registry.ts`)**:
  - **Dog** (*Canis lupus familiaris*): 4 Vet Atlas GLBs, 259 meshes / 132 nodes, 30 lessons / 30 quizzes.
  - **Cat** (*Felis catus*): 4 Vet Atlas GLBs, 269 meshes / 134 nodes, 30 lessons / 30 quizzes.
  - **Cow** (*Bos taurus*): 4 Vet Atlas GLBs, 218 meshes / 104 nodes, 30 lessons / 30 quizzes.
  - **Horse** (*Equus caballus*): 4 Vet Atlas GLBs, 249 meshes / 107 nodes, 30 lessons / 30 quizzes.
  - **Salmon** (*Salmo salar*): procedural multi-layer morphometric builder, 39 nodes, 30 lessons / 30 quizzes.
  - **Frog** (*Rana temporaria*): sculpted multi-module organic procedural builder (`frogBuilder.ts`), 95 meshes / 62 leaves / 74 nodes, 30 lessons / 30 quizzes.
  - **Human** (*Homo sapiens*): **7 original Z-Anatomy Draco GLB modules restored from `nqwrc/3d-anatomy`** (`public/models/human/*.glb`, **18.09 MiB / 18,970,204 bytes**, **2,827/2,827 raw mesh nodes mapped, 0 unmapped**, **1,643/1,643 canonical leaves**, plus `License.txt`), reconstructed `humanMacroSpecs.ts` (**153 specs**: 34 Beginner / 118 Intermediate / 10 Advanced supplements), landmark-aligned procedural skin & female reproductive supplements (`humanSupplementBuilder.ts`), **13 sub-systems**, Male/Female variants (`9` male-only ZA + `6` female-only procedural), 3 clipping planes (sagittal/coronal/axial) with wireframe cut-plane outline & clipping-aware raycasting, **1,796** total hierarchy entries (**34** Beginner / **118** Intermediate / **1,653** Advanced), **30 lessons (10/10/10)** and **36 adaptive quizzes (12/12/12)** across all 10 interactive formats.
- **Total Content**: **2,322** validated anatomical structures (`0 errors | 0 warnings`; **2,386** total including supplements), **210** progressive lessons, **216** distinct adaptive quizzes, **7** ES-imported editorial plates bundled into `dist/assets/` (Human uses regenerated `human_anatomy_plate_fullbleed_1797775725602.jpg`, 1200×896).
- **Performance & Resource Optimization (Session 9 — see `PROJECT_MEMORY/PERFORMANCE/`)**:
  - Entry chunk (`index-*.js`) reduced from **9,001.9 KB raw / 1,216.6 KB gz** → **775.6 KB raw** (**-91.4% raw**; `hasWebGLRenderer: false`) via `React.lazy()` routes, `vendor-three` manual chunk (`1,595.9 KB`), lazy FR/AR locale & learning JSON imports, and `structureCounts.ts` decoupling from `HomeView`.
  - O(1) indexed `src/anatomy/structures.ts` + memoized `resolveStructureForLevel` (**16.39 → 0.50 ms**), `getStructureChildren` (**32.30 → 0.25 ms**), and precomputed `ExplorerView` search index (**113.31 → 32.80 ms** for 100× FR Human searches).
  - Singleton `DRACOLoader`/`GLTFLoader`, in-flight fetch dedup, neuter-safe bounded LRU GLB buffer cache (`eco: 0`, `balanced: 24 MiB`, `high: 56 MiB` — Human `18.09 MiB` fits cleanly in `balanced` & `high`), cached `visiblePickMeshes`, `structureMeshesMap`, O(k) hover fast-path, in-place `setQuality()` for GLBs, batched Human concurrency, and decoupled `PerformanceProfile` (`eco` | `balanced` | `high`) in Settings.
- **3D Viewer & Selection UX (`AnatomyViewerEngine.ts`, `AnatomyViewport.tsx`, `ExplorerView.tsx`)**:
  - Clipped-half raycast filtering (`clipPlane.distanceToPoint(hit.point) < -0.0005`), subtle `LineLoop` cutting-plane outline, SVG leader lines connecting 3D anchors (`anchorX`, `anchorY`) to safe-margin clamped label cards, persistent RTL-safe top-start Selected Structure badge (gated by `showSelectedBadge` in `QuizzesView`), top-end hover/tour banner, and quick Inspector focus/re-center button.
  - Complete FR/AR `human_anatomy.json` cleanup (0 regex corruptions, 0 unbalanced parens, 0 noise tokens, 28 AR bronchus fixes).
- **Educational Content & Terminology Quality (Session 11 — see `PROJECT_MEMORY/EDUCATIONAL_CONTENT/`)**:
  - `node scripts/audit-educational-content.mjs --strict`: **0** technical-leak candidates (down from **833**), plus **23 additional subtle source/scan strings** removed (`0` remaining across all 22 FR/AR locale files).
  - Verified academic textbook/nomenclature references attached to **210 / 210 lessons (100%)** in both FR and AR.
  - **210 / 210 lessons in both FR & AR (420 entries)** rewritten/enriched with cohesive scientific storytelling, species-specific anatomy, and 3-level continuity (Cow `844/551`, Horse `761/417`, Cat `644/357`, Human `682/336`, Dog `614/288`, Salmon `589/286`, Frog `572/217` avg chars).
  - **216 / 216 quizzes (100%)** now include instructive FR & AR `correctFeedback` and `genericWrongFeedback` (**90/90 missing entries added** across Cow, Horse, Dog, Salmon, Cat).
  - Localized hardcoded English validation badges in `SettingsView.tsx`.
- **Verification Limitations**: Although `playwright-core` JS exists globally, no Chromium browser binary is present in this container (`~/.cache/ms-playwright/b` is empty). All Session 12 checks are code/CLI/Node/GLB-binary/HTTP/build/lint verified; live visual rendering, FPS, FCP/LCP, draw calls, and WebGL VRAM remain `unavailable` pending desktop browser QA.
