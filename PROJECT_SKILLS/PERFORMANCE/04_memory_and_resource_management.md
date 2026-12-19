# Skill: Memory and Resource Management

## Purpose
Prevent GPU VRAM leaks, detached buffers, runaway listener registrations, and stale async mutations when users switch frequently between 7 creatures, 13 Human subsystems, and 8 routes.

## Lifecycle Checklist
1. **Species Switch (`clearActiveSpecies()`)**:
   - Clear `clippingPlanes` on shared materials before detaching.
   - Dispose per-mesh `overrideMaterial` clones.
   - Traverse and dispose every mesh `geometry` on the outgoing `activeSpeciesGroup`.
   - Clear `meshEntries`, `structureMeshesMap`, `visiblePickMeshes`, `loadedSystems`, `loadingSystems`, `loadedHumanModules`, and `loadingHumanModules`.
   - Reset `lastProjectedKey` and clear overlay pins.
2. **Async Load Cancellation (`loadSequence` + `disposed`)**:
   - Every async GLB fetch checks `this.disposed || seq !== this.loadSequence || !this.activeSpeciesGroup` after `await` and disposes orphaned geometries immediately if stale.
3. **Engine Disposal (`dispose()`)**:
   - Cancel `requestAnimationFrame`, resize RAF, and pending `setTimeout`.
   - Disconnect `ResizeObserver` and remove DOM pointer/WebGL context listeners.
   - Dispose `materialPool`, `tissueCache`, `envRenderTarget`, contact shadow geometry/material/texture, `gridHelper`, `clipFrameLine`, `controls`, and `renderer`.
   - Remove the canvas node if still attached.
4. **Decoupled Memory Budget**:
   - Separate GPU scene memory (disposed immediately on species switch) from the compressed raw GLB LRU buffer cache (controlled by `PerformanceProfile`: `eco = 0 MB`, `balanced = 24 MB`, `high = 56 MB`).
5. **Material Reuse**:
   - Pool identical tissue/GLB materials inside `TissueMaterialCache` and `pooledGlbMaterials` instead of allocating one material per mesh across 2,800+ meshes.
