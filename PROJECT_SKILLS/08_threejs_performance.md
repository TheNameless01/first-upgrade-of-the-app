# Title: Three.js Performance Optimization

**Description:** Keep multi-layer anatomical scenes responsive on average PCs (8 GB RAM, integrated graphics) without unnecessarily sacrificing visual realism.

## Instructions
1. Split GLBs by system (`skeletal`, `muscular`, `visceral`, `integumentary`) with Meshopt or Draco compression and lazy-load only active systems (`ensureSpeciesSystemsLoaded`).
2. Pool materials through `TissueMaterialCache` and `SharedAnatomyMaterialPool` instead of creating per-mesh materials.
3. Render strictly on demand via coalesced `requestRender()` and keep `isSoftwareGl` focused purely on rendering cost (pixel ratio, shadows, antialiasing, damping, pacing).
4. Pre-allocate scratch vectors/boxes at module scope (`_tmpVec`, `_tmpBox`, `_projVec`) to avoid per-frame GC churn.
5. Throttle `pointermove` raycasting (~45 ms) and restrict picking to raycast layer `1`.
6. Dispose geometries, override materials, render targets, and textures cleanly on species switch and unmount.
7. Never place CSS `backdrop-filter` / `backdrop-blur` over the WebGL canvas.

## Expected result
Low memory footprint (~8–10 MB per mammal GLB set), crisp frames on integrated GPUs, and zero WebGL memory leaks when switching creatures.

## Validation
- Switching between creatures disposes previous geometries and override materials cleanly.
- Static scenes do not spin an idle `requestAnimationFrame` loop.

## Avoid
- Loading every species and every anatomical system at app boot.
- Decimating realistic scans into blocky shapes purely to cut triangles.

## References
- `src/viewer/AnatomyViewerEngine.ts`
- `src/viewer/materials.ts`
- `src/viewer/glbLoader.ts`
