# Skill: Performance Audit

## Purpose
Establish an honest, reproducible baseline across bundle size, dataset indexing, 3D asset delivery, memory lifecycle, and rendering hot paths before changing code.

## Procedure
1. **Inspect Build Output (`dist/assets/`)**:
   - Measure raw and gzip byte sizes for every emitted JS, CSS, WASM, and image asset.
   - Verify whether heavy runtimes (`WebGLRenderer`, `DRACOLoader`, large locale JSONs, AI SDKs) leaked into the initial entry chunk (`index-*.js`).
2. **Inventory 3D Assets (`public/models/`, `public/draco/`)**:
   - Record file sizes, compression codecs (Draco vs Meshopt), duplicate emitted artifacts, and total on-disk payload per creature.
3. **Trace Data & Localization Weight**:
   - Measure JSON size per language and per species. Check for static imports that pull inactive languages or massive catalogs into initial paint.
4. **Audit Hot Paths in Viewer & UI**:
   - Raycasting (`intersectObjects` target arrays & per-event allocations).
   - Hover handlers (full-scene material updates vs O(k) targeted updates).
   - Per-frame projection loops (`O(pins × meshes)` scans vs `Map<structureId, MeshEntry[]>` lookups).
   - Search inputs (per-keystroke Unicode normalization vs precomputed index).
   - Quality switching (tearing down/reloading GLB vs in-place renderer updates).
5. **Run Deterministic Node Micro-Benchmarks**:
   - Benchmark lookup, search, hierarchy traversal, and heap/RSS before and after edits.
   - Explicitly label headless browser metrics (FPS, frame times, WebGL VRAM) as `unavailable` when no browser binary exists — never fabricate runtime numbers.

## Output Artifact
Record results in `PROJECT_MEMORY/PERFORMANCE/PERFORMANCE_BASELINE.md` and `PERFORMANCE_AUDIT.md`.

## Cross-References
- Existing GPU/Three.js guidance: `../08_threejs_performance.md`
- Next skill: `./02_threejs_rendering_optimization.md`
