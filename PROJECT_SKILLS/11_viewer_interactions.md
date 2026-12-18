# Title: 3D Anatomy Viewer Interactions

**Description:** Preserve and wire selection, highlighting, isolation, ghosting, exploded views, guided construction, and auto-tour behaviors across all species.

## Instructions
1. Ensure every selectable mesh sets `mesh.layers.enable(1)` and populates `mesh.userData.{structureId, system, tissueKind, baseMaterial}`.
2. Ensure `AnatomyViewerEngine.ts` handles species-specific lazy system loading inside both `setLayerState()` and `focusStructure()`.
3. Provide sensible `explodeVector` (radial outward bias) and `cameraFocusOffset` vectors per structure in `<species>Hierarchy.ts`.
4. Test that `pickStructureAtPointer()` prefers opaque hits over ghosted layers and resolves clicked leaf IDs to the active `LearningLevel` via `resolveStructureForLevel()`.
5. Keep guided auto-tour steps yielding immediately on user drag/zoom (`onUserInteraction`).

## Expected result
Consistent Guided Construction, Free Layer Exploration, and Interactive Dissection interactions for every species.

## Validation
- Clicking, hovering, isolating, ghosting, hiding, restoring, exploding, and focusing all operate on resolved level-appropriate IDs.

## Avoid
- Breaking camera damping/manual control when focusing a structure.
- Allowing ghosted skin to block clicking internal organs or bones.

## References
- `src/viewer/AnatomyViewerEngine.ts`
- `src/components/ExplorerView.tsx`
- `src/components/AnatomyViewport.tsx`
