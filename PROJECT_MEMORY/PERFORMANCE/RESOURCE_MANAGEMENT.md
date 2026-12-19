# Resource Management — Anatomia Atlas

## Separation of Memory Domains
1. **GPU Scene Memory (Active Specimen Only)**:
   - Only one creature's geometries and scene graph live on the GPU at a time.
   - Switching creatures triggers `clearActiveSpecies()`, which clears material `clippingPlanes`, disposes per-mesh `overrideMaterial` clones, traverses and disposes all `THREE.BufferGeometry` instances, and empties `meshEntries`, `structureMeshesMap`, `visiblePickMeshes`, and module-loading Sets.
2. **Compressed GLB Raw Buffer Cache (LRU, Profile-Bounded)**:
   - Managed by `src/viewer/glbLoader.ts` (`setGlbCacheBudgetBytes`, `clearGlbCache`, `getGlbCacheStats`).
   - Budgets tied strictly to `PerformanceProfile`:
     - `eco`: **0 MB** (no retained GLB buffers — lowest RAM footprint)
     - `balanced` (default): **24 MB** (smooth back-and-forth species switching)
     - `high`: **56 MB** (retains Human 19 MB + multiple mammals in memory)
   - Oldest entries are evicted automatically when `cachedGlbBytes > maxGlbCacheBytes`.
   - `loader.parse(buffer.slice(0), ...)` prevents detached-buffer corruption during Draco worker transfers.
3. **Shared Loader & Material Pools**:
   - Single module-level `DRACOLoader` (path `/draco/`) and `GLTFLoader` (`MeshoptDecoder`) reused across all loads.
   - `TissueMaterialCache`, `SharedAnatomyMaterialPool`, and per-load `pooledGlbMaterials` deduplicate identical PBR/shader materials across thousands of meshes.
   - Fallback GLB materials without `TissueMaterialCache` metadata are tagged `userData.ownedByGlbLoader = true` and disposed (deduped via `Set`) inside `clearActiveSpecies()` without touching shared pools.
4. **Async Cancellation & Safe Teardown**:
   - `loadSequence` integer guard + `disposed` flag discard stale async GLB completions and immediately dispose their geometries.
   - `AnatomyViewerEngine.dispose()` cancels `frameId` (`requestAnimationFrame`), `resizeRafId`, and `syncTimerId` (`setTimeout`) separately, disconnects `ResizeObserver`, removes pointer and WebGL context listeners, disposes environment render target, contact shadow, grid helper, clip wireframe, controls, and renderer.
   - `setLearningLevel()` clears stale `hoveredStructureId` before rebuilding `structureMeshesMap`.
5. **Streaming Concurrency**:
   - Human Z-Anatomy GLB modules stream in chunks bounded by `PerformanceProfile.humanModuleConcurrency` (`eco: 2`, `balanced: 3`, `high: 6`).
   - Non-essential Human modules (`joints`, `lymphatic`) defer until Beginner users select them or switch to Intermediate/Advanced.
6. **Service Worker & Offline Scope (`public/sw.js`)**:
   - Precaches app shell, `/draco/*` decoders (`745.5 KB`), and **Dog GLBs only** (`9.09 MiB`).
   - Cat/Cow/Horse/Human GLBs (`37.77 MiB`) and hashed lazy JS chunks cache lazily after first online visit.
   - HTML navigations use **network-first** with cached `/index.html` fallback to avoid stale chunk references after deployment; non-navigation misses reject cleanly so loader retry logic works.
