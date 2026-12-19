# Skill: Three.js Rendering Optimization

## Purpose
Keep interactive 3D anatomy exploration smooth on mid-range and low-end computers without sacrificing anatomical geometry, lighting realism, or scientific clarity.

## Core Patterns (Applied in `src/viewer/AnatomyViewerEngine.ts`)
1. **On-Demand Rendering**: Render only when camera moves, animations/explode damp, layers change, or hover/selection updates — avoid continuous `requestAnimationFrame` loops when idle.
2. **Cached Pick List (`visiblePickMeshes`)**: Rebuild the array of visible raycastable `THREE.Mesh` objects only inside `applyVisualStates()`, never via `.filter().map()` on every `pointermove`/`pointerup`.
3. **O(1) Structure-to-Mesh Indexing (`structureMeshesMap`)**: Map `structureId -> MeshEntry[]` on load and rebuild on `setLearningLevel()`. Use it for:
   - `emitProjectedAnnotations()` (O(k) per label pin instead of scanning 2,800+ meshes every frame).
   - `focusStructure()` bounding-box computation.
   - `updateHoverVisuals(prevId, nextId)` fast-path on pointer hover.
4. **Reusable Math Temporaries**: Keep module-level `_tmpVec`, `_tmpTarget`, `_tmpBox`, and `_projVec` to eliminate per-frame GC allocations.
5. **In-Place Quality Changes for GLB Species**: Update `renderer.setPixelRatio()`, `shadowMap.enabled`, and `keyLight.castShadow` in-place rather than tearing down and reloading GLB geometry. Only rebuild procedural species when segment counts change.
6. **Hardware-Aware Defaults**: Automatically detect software WebGL (`SwiftShader`/`llvmpipe`) and disable damping, antialiasing, and heavy shadow passes while keeping full picking and visuals intact.
7. **Zero Blur Over WebGL**: Never layer CSS `backdrop-filter` over the active canvas.

## Cross-References
- Builds directly on `../08_threejs_performance.md` (do not duplicate shader/geometry rules).
- Memory safety: `./04_memory_and_resource_management.md`
