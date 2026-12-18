# Skill 15: Progressive 3D Anatomy

## Description
Maintain one coherent 3D anatomical model per creature while exposing progressive detail across learning levels and resolving occlusion non-destructively at render time.

## Instructions
1. Define a single canonical hierarchy where every mesh-backed leaf node lists which learning levels (`beginner`, `intermediate`, `advanced`) expose it individually, and parent group nodes roll up hidden descendants.
2. Ensure foundational organs (e.g., heart, lungs, stomach, liver, brain) are individually selectable at Beginner level without creating disconnected duplicate models.
3. Expose key bridging structures (e.g., diaphragm, trachea, pancreas, spleen) at Intermediate level and fine sub-structures (individual muscles, ribs, sternebrae, vertebrae) at Advanced level.
4. When a valid internal organ is occluded by an outer organ in the source mesh (such as lungs enclosing the heart), apply non-destructive render-time translucency (`depthWrite: false`, low opacity, optional user toggle) rather than deleting or distorting geometry.
5. Ensure raycast picking prioritizes opaque internal meshes behind translucent occluders so both inner and outer structures remain independently selectable.
6. Support per-structure `ghostStructureIds` overrides so guided lessons and quizzes automatically reveal target organs inside cavities.

## Expected Result
One scientifically consistent 3D specimen whose visible complexity, selection granularity, and internal visibility adapt cleanly by level and context.

## Validation Criteria
- `resolveStructureForLevel(id, level)` resolves deterministically to a visible ancestor or self for every node and level.
- Visible structure counts strictly increase from Beginner to Intermediate to Advanced.
- Occluded vital organs remain visible and clickable in default organ views and relevant lessons/quizzes.
