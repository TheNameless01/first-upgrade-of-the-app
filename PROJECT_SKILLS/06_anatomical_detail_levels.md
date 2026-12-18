# Title: Progressive Anatomical Detail Levels

**Description:** Structure a single underlying 3D model into genuine Beginner, Intermediate, and Advanced anatomical levels using hierarchical metadata.

## Instructions
1. Define macro-group nodes for `beginner` (e.g., Skull, Spine, Ribcage, Limbs, Major Muscle Groups, Vital Organs) with gentle `beginnerGroupColor` tints.
2. Add anatomical region/subdivision child nodes with `parentId` pointing to their Beginner parent and `visibleInLevels: ['intermediate']` (or `['intermediate', 'advanced']`).
3. Add leaf-level individual bones, muscles, and visceral subdivisions with `visibleInLevels: ['advanced']`.
4. Use `minMeshLevel: 'advanced'` on fine supplementary structures (e.g., hyoid, vestigial clavicle, os penis, advanced salmon LOD) so 3D geometry genuinely increases in richness at higher levels.
5. Verify every `meshIdentifier` in the GLB maps to its finest leaf node; `resolveStructureForLevel()` rolls selection up or down automatically when switching levels.

## Expected result
One coherent 3D specimen whose selectable nodes, visible fine meshes, pin labels, colors, and educational depth genuinely expand from Beginner -> Intermediate -> Advanced.

## Validation
- Every non-root node has a valid `parentId` inside the same species hierarchy.
- `visibleInLevels` is non-empty for every node.
- Counts strictly grow: `Beginner < Intermediate < Advanced`.

## Avoid
- Changing only text descriptions without changing selectable 3D granularity.
- Reloading GLBs when toggling between Beginner, Intermediate, and Advanced.

## References
- `src/anatomy/structures.ts`
- `src/anatomy/dogHierarchy.ts`
- `src/types/anatomy.ts`
