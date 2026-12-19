# Known Problems and Things the User Dislikes

## Resolved in Session 8 (2026-12-19 — Human Quality Upgrade)
- **Missing Human Profile Plate (RESOLVED)**: `src/assets/images/human_anatomy_plate_1797676140197.jpg` existed on disk but was never imported into `src/creatures/registry.ts`; now assigned as `plateImage: humanPlate`.
- **Dev-Only `/src/assets/` Path in `HomeView` (RESOLVED)**: Replaced hardcoded Dog hero URL with `getCreatureById('dog')?.plateImage` so Vite bundles all editorial plates into `dist/assets/`.
- **Clipping Plane Raycast Occlusion Bug (RESOLVED)**: `pickStructureAtPointer()` previously intersected invisible clipped-away halves of meshes when a Human clipping plane was active; now skips hits with `clipPlane.distanceToPoint(hit.point) < -0.0005`.
- **Disappearing 3D Labels (RESOLVED)**: `emitProjectedAnnotations()` previously dropped off-screen pins and omitted anchor/viewport/state keys from `lastProjectedKey`. Now clamps selected pins inside safe margins with SVG leader lines, adds a persistent RTL-safe Selected Structure readout badge (`showSelectedBadge`), refreshes on resize/clipping, and auto-loads `joints`/`lymphatic` GLBs when picked in Beginner mode.
- **FR/AR `human_anatomy.json` Regex Corruption & Mistranslations (RESOLVED)**: Repaired 1,193 French regex-corrupted strings across 761 entries (`muscleétacarpe`, `latéraléraléral`, `antérieurérieur`, etc.), 67 unbalanced `(` names in FR/AR + 19 in `humanZaCatalogData.json`, 90 `*` markers, `Lat_Fis-*`/`interm_prim-Jensen`, `//`/`''`, and 28 Arabic bronchus mistranslations (`قصبة هوائية` → `شعبة هوائية`).
- **Human Placeholder Warning (RESOLVED)**: All 7 real Draco Z-Anatomy GLB modules are now registered and validated (`2,322 structures | 0 errors | 0 warnings`).

## Resolved in Sessions 3–7 (2026-12-18 to 2026-12-19)
- **Cat Missing Visible Heart (RESOLVED — Session 3)**: Root cause proven via Node Meshopt decode + 3D triangle raycasting — `cat_visceral_heart` (5,002 verts / 10,000 tris) **was present and properly mapped** in `visceral.glb`, but opaque lungs occluded it. Fixed via default **Cardiac Window** translucent lungs (`opacity: 0.24`/`0.22`, `depthWrite: false`), toggle, click-through, and lesson/quiz `ghostStructureIds`.
- **Editorial Plate Static Bundling (RESOLVED — Session 3)**: Converted `/src/assets/images/*.jpg` paths in `src/creatures/registry.ts` to static ES imports emitted into `dist/assets/`.
- **Cat `great-vessels` Provenance Mislabeling (RESOLVED — Session 3)**: Corrected `accuracyStatus` to `'educational-schematic'`.
- **FR/AR Missing Keys (RESOLVED — Session 6)**: `scripts/validate-content.mjs` now passes with **0 errors** across all 526 mesh-mapped structures (`Dog`, `Salmon`, `Cat`, `Cow`, `Horse`, `Frog`).
- **`ResizeObserver loop completed with undelivered notifications.` (RESOLVED — Session 7)**: Coalesced `ResizeObserver` callbacks in `src/viewer/AnatomyViewerEngine.ts` inside `requestAnimationFrame` (`resizeRafId`), gated unchanged/non-positive dimensions, used `renderer.setSize(width, height, false)`, and canceled pending RAF on `dispose()`.
- **Primitive Educational-Schematic Frog Appearance (RESOLVED — Session 7)**: Replaced the 257-mesh sphere/box/cylinder frog in `frogBuilder.ts` with 95 continuous sculpted meshes across `frogSculpt.ts`, `frogLandmarks.ts`, `frogSkeleton.ts`, `frogMuscles.ts`, `frogOrgans.ts`, `frogBuilder.ts`, plus deterministic `DataTexture` dermal/iris/organ surface maps in `materials.ts`.

## Resolved in Session 9 (2026-12-19 — Performance & Resource Optimization)
- **Monolithic 8.79 MB Entry Bundle (RESOLVED)**: Split secondary routes via `React.lazy()`, isolated `three` into `vendor-three`, converted all 22 FR/AR JSON files to on-demand lazy `import()` with promise dedup, and decoupled `HomeView` from `structures.ts` via `structureCounts.ts`. Entry chunk dropped **-91.4% raw / -88.0% gz** (`775.7 KB raw / 146.2 KB gz`).
- **Per-Call Draco Worker Teardown & Unbounded Refetches (RESOLVED)**: Replaced per-call `DRACOLoader` creation/disposal in `glbLoader.ts` with singleton loaders, in-flight fetch dedup, neuter-safe `buffer.slice(0)` parsing, and profile-bounded LRU raw buffer caching.
- **O(N) Viewer & Search Hot Paths (RESOLVED)**: Added `structureMeshesMap`, cached `visiblePickMeshes`, O(k) `updateHoverVisuals()`, indexed projection/focus loops, in-place GLB `setQuality()`, O(1) `structures.ts` Maps/memo caches, and precomputed `ExplorerView` `searchIndex`.

## Current Unresolved / Environment Limitations (Verified 2026-12-19)
1. **No Downloadable Open-License *Rana* GLB Found**: Verified external repositories directly: Sketchfab (`/download` HTTP `401`), MorphoSource (Anubis JS challenge), NIH/Thingiverse/Poly.pizza (`403`/Cloudflare), Zenodo `10951411` (morphologically incompatible *Xenopus laevis* CT STLs). Frog remains `format: 'procedural-ts'` (`educational-schematic`).
2. **Duplicate Bundled Draco Assets**: Vite emits `draco_decoder-fzg4nYZr.js`, two `.wasm` variants, and two wrappers (~1,284 KB raw) in `dist/assets/` alongside `public/draco/` (746 KB). Left untouched pending live offline browser verification.
3. **No Headless Browser in This Container**: `chromium`, `google-chrome`, and `playwright` are not installed. Live FPS, FCP/LCP, draw calls, and WebGL VRAM are `unavailable` and must be checked in a real desktop browser.
4. **Unused `@google/genai` Dependency**: Present in `package.json` from the template (`hasGenAI: false` in production bundle — tree-shaken out).
5. **Tauri Desktop Not Initialized**: Packaging is documented (`docs/TAURI_AND_TESTING.md`), `src-tauri/` absent.

## Dog Asset Licensing Constraint
- `public/models/dog/skeletal.glb` contains mixed sources including CC BY-NC-SA 4.0 and CC BY-NC-ND 4.0 references; commercial redistribution is marked `no` in `manifest.ts`. (`public/models/cat/*.glb` uses CC BY 4.0 / CC0 1.0 / CC BY-SA 4.0.)

## Cat Model Known Upstream Quirks & Missing Sub-Meshes
- **Single-mesh heart & great vessels**: No separate atria, ventricles, valves, aorta, pulmonary trunk/veins, or venae cavae meshes exist.
- **Lungs lack a wide cardiac notch**: Handled non-destructively at render time via default Cardiac Window translucency (keeps lung geometry intact and selectable).
- **Missing separate visceral meshes**: nasal cavity, pharynx, larynx, separate bronchi, oral cavity, tongue, separate gallbladder (merged in liver), cecum, separate rectum (merged in large intestine), ureters, separate urethra (merged in bladder), adrenal glands, ovaries/uterus/testes.
- **Skull & mandible**: Mirrored sagittal half of RISD 18.85; mandible is specimen 439.03 scaled ~28% up.
- **Abdominal CT (*pixelbeaker*)**: Upstream label swap corrected; right pancreatic lobe, rectum, and thoracic great vessels are illustrative.
- **Feline écorché (`muscular.glb`)**: Minor deep muscles absent upstream.
- **Clavicles & hyoid**: Illustratively modeled in `skeletal.glb`.

## Rejected Approaches & Mistakes to Never Repeat
- **Never** assume a structure is missing from a GLB without decoding the mesh and running triangle raycast occlusion checks.
- **Never** claim CT/scan provenance for illustrative or mixed-provenance meshes.
- **Never** create fake JSON entries or primitive spheres to represent missing anatomical organs.
- **Never** auto-grant mastery or progress credit simply for switching difficulty levels.
- **Never** build a primitive procedural cat or rescale dog meshes when real cat GLBs exist.
- **Never** claim screenshots or visual checks were completed when no browser automation is available.
- **Never** use `bun.lock` (use npm) or `allowedHosts: true` without `as const` in `vite.config.ts`.
