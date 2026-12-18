# Permanent Design Decisions

1. **Reuse One Decoupled Viewer Engine** (`AnatomyViewerEngine.ts`): All species load into the same imperative Three.js engine mounted via an isolated `useRef` container in `AnatomyViewport.tsx`. Never create per-species viewer components.
2. **Lazy Per-System GLB Streaming**: Multi-system GLB creatures declare `systemGlbUrls` in `src/creatures/registry.ts`. Only active/visible systems (always at least `skeleton`) are fetched initially; remaining systems stream on demand when made `visible` or `ghost`.
3. **Flatten GLB Node Hierarchies Safely**: `glbLoader.ts` decomposes each mesh's `worldMatrix` onto the mesh while flattening parent transforms so custom local-space attributes like `_fibre` remain accurate under `mat3(modelMatrix)`.
4. **Single Underlying Model for Three Detail Levels**: Use `visibleInLevels`, `parentId`, `minMeshLevel`, and `beginnerGroupColor` inside each species' hierarchy file (`*Hierarchy.ts`). `resolveStructureForLevel()` preserves selection, isolation, ghosting, and hiding across level switches without reloading GLBs.
5. **Preserve Species-Specific Anatomy**: Dog and Cat use separate real GLBs (`public/models/dog/`, `public/models/cat/`) and separate hierarchy/mapping modules (`dogHierarchy.ts`/`dogAssetMapping.ts` and `catHierarchy.ts`/`catAssetMapping.ts`). Never alias dog meshes to cat.
6. **Meshopt + Local Draco**: Keep `MeshoptDecoder` and local offline `/public/draco/` decoder so the app runs fully offline and packages cleanly in Tauri.
7. **On-Demand Rendering & Software-WebGL Guard**: Always coalesce rendering through `requestRender()` and keep `isSoftwareGl` focused purely on rendering cost (pixel ratio, shadows, antialiasing, damping, pacing) — never change scene content or UI for software WebGL.
8. **Zero `backdrop-filter` Over WebGL**: Keep overlays solid or `bg-white/95` so software WebGL and integrated GPUs never stall.
9. **RTL Without Mirroring 3D**: Apply `dir="rtl"` at document root for Arabic while locking the WebGL canvas container with `.anatomia-viewport-ltr`, setting `dir="ltr"` explicitly on scientific Latin names.
10. **Honest Provenance & Validation**: Every asset in `manifest.ts` records real source, author, license, commercial status, and `anatomicalAccuracy`. Never fabricate missing scans or test results.
11. **Two-Folder Documentation Separation**: Keep `PROJECT_MEMORY/` (project facts/history/handover) strictly separate from `PROJECT_SKILLS/` (atomic reusable workflows).
