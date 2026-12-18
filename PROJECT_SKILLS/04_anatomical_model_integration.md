# Title: Anatomical Model Integration

**Description:** Wire multi-system anatomical GLBs into the existing viewer engine with exact mesh mapping, tissue materials, alignment, and lazy loading.

## Instructions
1. Verify coordinate conventions (`Y` up, floor `y = 0`, facing `-Z` or `-X`, left side, scale in metres).
2. Create `src/anatomy/<species>AssetMapping.ts` mapping every actual GLB mesh name (prefix/exact match) to `{ structureId, system, tissueKind, colorHex, sourcePartId }`.
3. Register the species in `src/creatures/registry.ts` with `systemGlbUrls`, `facing`, `defaultCameraTarget`, and `defaultCameraDistance` proportional to specimen length.
4. Wire the species resolver and lazy system loader inside `src/viewer/AnatomyViewerEngine.ts` (generalize `resolveSpeciesMeshInfo` / `ensureSpeciesSystemsLoaded` cleanly without duplicating engine logic).
5. Preserve `worldMatrix.decompose(...)` flattening in `glbLoader.ts` so local-space `_fibre` attributes render accurately.

## Expected result
A single aligned multi-layer creature loading lazily per system in the shared Three.js viewer.

## Validation
- Every mesh name stem in every downloaded GLB maps cleanly to a valid `structureId` in `<species>Hierarchy.ts`.
- Switching layers from `hidden` to `visible`/`ghost` triggers lazy GLB fetching cleanly.

## Avoid
- Creating a separate viewer component for the new species.
- Reusing another species' asset mapper or GLB files.

## References
- `src/anatomy/dogAssetMapping.ts`
- `src/viewer/glbLoader.ts`
- `src/viewer/AnatomyViewerEngine.ts`
