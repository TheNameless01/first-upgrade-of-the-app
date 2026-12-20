# Performance & Memory Architecture

Because **Anatomia Atlas** ships **23 compressed 3D `.glb` files (`46.87 MiB`)**, **2 procedural species**, and **2,386 anatomical records**, performance budgets are isolated from educational content so users never have to trade away scientific detail on constrained hardware.

## Independent Performance Profiles (`src/services/performanceProfile.ts`)

In **Settings**, users choose a **Performance profile** (`Eco`, `Balanced`, or `High`) independently from **Learning level** (`Beginner` / `Intermediate` / `Advanced`) and **3D Quality** (`Low` / `Medium` / `High`):

| Setting | `Eco` | `Balanced` (Default) | `High` |
|---|---|---|---|
| **Raw GLB LRU Cache (`maxGlbCacheBytes`)** | `0 MB` (disabled) | `24 MB` | `56 MB` |
| **Hover Raycast Throttle (`hoverThrottleMs`)** | `90 ms` | `45 ms` | `24 ms` |
| **Concurrent Human GLB Fetches** | `2` | `3` | `6` |
| **OrbitControls Smooth Damping** | Disabled | Enabled *(auto-off on software WebGL)* | Enabled *(auto-off on software WebGL)* |
| **Background Learning JSON Preload** | Disabled | Enabled | Enabled |

Persisted locally via `anatomia_performance_profile` in `localStorage`.

## Asset & Runtime Optimizations

### 1. Decoupled Initial Bundle
- `HomeView` avoids importing `three` or the `1,796`-entry Human catalog.
- [`src/anatomy/structureCounts.ts`](../src/anatomy/structureCounts.ts) supplies static per-species/per-level totals so Home renders immediately without parsing `humanZaCatalogData.json`.
- [`vite.config.ts`](../vite.config.ts) chunks `node_modules/three` into `vendor-three`, loaded only when opening a 3D Explorer or 3D Quiz view.

### 2. Compressed Geometry & Local Decoders
- **Dog, Cat, Cow, Horse:** `EXT_meshopt_compression` + `KHR_mesh_quantization` decoded through `MeshoptDecoder`.
- **Human (`7` GLBs, `18.09 MiB`):** `KHR_draco_mesh_compression` decoded through a singleton `DRACOLoader` pointed at local `/draco/` WASM/JS files (no CDN fetch required).
- **In-Flight Fetch Deduplication:** [`src/viewer/glbLoader.ts`](../src/viewer/glbLoader.ts) deduplicates concurrent requests for the same GLB URL and stores raw compressed `ArrayBuffer` bytes rather than holding duplicate parsed Three.js scene graphs.

### 3. Single Active Specimen GPU Disposal
- Only **one creature** lives on the GPU at any moment.
- Switching species traverses the previous Three.js root to dispose `BufferGeometry`, non-shared `Material` instances, and procedural `Texture` objects cleanly before hydrating the next specimen.
- **Mesh Index Maps:** Highlighting, Ghost/Translucent overrides, Isolate, and selection resolve in **O(1)** via pre-indexed `Map<string, THREE.Mesh[]>` rather than traversing the scene graph per pointer event.

### 4. Motion & Accessibility
- [`AnatomyViewerEngine.ts`](../src/viewer/AnatomyViewerEngine.ts) checks `window.matchMedia('(prefers-reduced-motion: reduce)')` so camera presets and `showStructure` focus snap directly without interpolated camera sweeps when reduced motion is preferred.

### 5. Offline Caching (`public/sw.js`)
- Pre-caches the application shell, `/draco/` decoders, and Dog GLBs on first registration.
- Lazily caches visited species GLBs (`cat`, `cow`, `horse`, `human`), editorial assets, and locale bundles upon first access.

---

← Back to [README](../README.md) · Next: [Validation & Testing](VALIDATION_AND_TESTING.md) · [Contributing](CONTRIBUTING.md)
