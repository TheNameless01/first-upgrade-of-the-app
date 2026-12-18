# Title: External Repository Investigation

**Description:** Inspect external GitHub repositories at the file-tree and metadata level to discover real anatomical 3D assets, licenses, and conventions.

## Instructions
1. Query the GitHub API git tree (`?recursive=1`) for every target repository:
   - `Ketbome/vet-atlas`
   - `elvarofficial/teardown`
   - `nqwrc/3d-anatomy`
   - `majidmanzarpour/threejs-procedural-animals`
2. Filter tree paths for target species keywords and 3D extensions (`.glb`, `.gltf`, `.obj`, `.stl`, `.fbx`, `.blend`).
3. Read upstream `sources.json`, `LICENSE*`, system JSONs, and build script headers to confirm real provenance, licenses, coordinate axes, scale, and caveats.
4. Record findings in `PROJECT_MEMORY/05_ASSET_PROVENANCE.md` before building anything.

## Expected result
A verified inventory of usable files, exact sizes, licenses, commercial restrictions, and coordinate conventions.

## Validation
- Confirmed real file paths and byte sizes via API or download.
- Checked license terms (CC BY / CC0 / CC BY-SA / NC / ND) before integration.

## Avoid
- Reading only README files and assuming assets exist or are missing.
- Ignoring repositories because a previous species came from a different one.

## References
- `PROJECT_MEMORY/05_ASSET_PROVENANCE.md`
- Related: `03_anatomical_asset_acquisition.md`
