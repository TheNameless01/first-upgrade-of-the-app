# Title: Anatomical Asset Acquisition

**Description:** Download, inspect, verify, and catalog real anatomical 3D model files (GLB/GLTF) into the project's public asset directory.

## Instructions
1. Download candidate GLBs to `public/models/<species>/` using direct raw URLs or approved open archives.
2. Parse each GLB's JSON chunk to extract:
   - Extensions used (`EXT_meshopt_compression`, `KHR_mesh_quantization`, `KHR_draco_mesh_compression`).
   - Exact mesh count and sorted mesh node names.
   - Vertex attributes (`POSITION`, `NORMAL`, `COLOR_0`, `_FIBRE`, etc.).
3. Verify file sizes are reasonable for 8 GB RAM / integrated graphics PCs (lazy per-system GLBs).
4. Record source URL, author, license, commercial status, modifications, and upstream caveats in `src/anatomy/manifest.ts` and `PROJECT_MEMORY/05_ASSET_PROVENANCE.md`.

## Expected result
Validated, compressed GLB files under `public/models/<species>/` plus complete mesh name inventories and honest manifest entries.

## Validation
- All GLB files are non-empty, valid binary glTF 2.0, and decode with `GLTFLoader` + local `/draco/` + `MeshoptDecoder`.
- Every asset has an honest `license` and `anatomicalAccuracy` entry in `manifest.ts`.

## Avoid
- Accepting ND (NoDerivs) assets if renaming, decimating, or re-exporting meshes.
- Guessing mesh names without reading the GLB JSON chunk.

## References
- `src/anatomy/manifest.ts`
- `src/viewer/glbLoader.ts`
- Related: `02_repository_investigation.md`, `04_anatomical_model_integration.md`
