# Procedural Multi-Layer Species Integration

Use when adding a species that lacks an open-license, ready-to-bundle GLB (e.g., *Rana temporaria*) and building a multi-layer procedural TypeScript geometry module (`src/viewer/<species>Builder.ts`).

## Rules
1. **Audit external repos first**: Check `Ketbome/vet-atlas`, `elvarofficial/teardown`, `nqwrc/3d-anatomy`, `majidmanzarpour/threejs-procedural-animals`, and open academic sources. Reject unlicensed repos (`NO_LIC`).
2. **Coordinate-frame alignment**: Map external rigs into Anatomia Atlas's canonical frame (`-Z` forward, `-X` anatomical left, `+Y` up, floor `minY ≈ 0`). Example (`180°` Y-rotation): `P(x, y, z) = [-x*S, y*S, -z*S]`. Verify snout Z < cloaca/vent Z and left atrium X < right atrium X programmatically.
3. **Outward winding on lofted skins**: Verify triangle index winding (`a, d, b, b, d, c` for ring loops) and assert `0` NaN/infinite normals across all detail tiers (`low`, `medium`, `high`).
4. **Honest provenance**: Tag manifest entries `format: 'procedural-ts'`, `anatomicalAccuracy: 'educational-schematic'`, and `sourceRefIds: ['ref-procedural']` (verify IDs exist in `src/anatomy/manifest.ts`). Never imply CT/scan provenance.
5. **1-to-1 leaf mesh parity**: Every sculpted mesh `userData.structureId` must match a leaf node in `src/anatomy/<species>Hierarchy.ts` with `0` missing and `0` extra IDs.
6. **Cardiovascular visibility**: Model taxon-accurate chambers as separate clickable meshes (e.g., amphibian 3-chambered heart: `ventricle`, `atrium-right`, `atrium-left`, `conus-arteriosus`, `sinus-venosus`). Add the species to `isCardiacWindowLung` in `AnatomyViewerEngine.ts` and `ExplorerView.tsx` if lungs enclose the heart.
7. **Node verification before build**: Run a `tsx` smoke check instantiating the builder with a mock `TissueMaterialCache` across `low`/`medium`/`high` to verify zero runtime exceptions, triangle budgets, bounding box floor, orientation, and exact leaf parity.
