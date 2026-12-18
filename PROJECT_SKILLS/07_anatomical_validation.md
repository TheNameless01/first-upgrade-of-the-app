# Title: Anatomical and Visual Validation

**Description:** Verify anatomical coherence, mesh mapping coverage, material quality, layer alignment, and honest rendered inspection results.

## Instructions
1. Cross-check programmatically that 100% of GLB mesh names resolve through `<species>AssetMapping.ts` to an existing ID in `<species>Hierarchy.ts` (zero orphan IDs, zero unmapped meshes).
2. Verify species-distinct anatomy (e.g., feline clavicle present, canine os penis absent in cat).
3. Run `npm run validate` and confirm zero errors for the target species.
4. When a browser environment is available, visually inspect from multiple angles (`iso`, `left`, `right`, `front`, `top`):
   - Complete creature, skeleton, muscles, organs, skin.
   - Beginner, Intermediate, and Advanced detail levels.
   - Layer assembly, exploded view, and single-structure selection.
   - FR LTR and AR RTL interfaces.
5. If no headless browser is available in the current container, state that limitation explicitly in the final report and `PROJECT_MEMORY/01_CURRENT_STATE.md`.

## Expected result
Verified data integrity plus either real rendered screenshots or an honest note identifying pending live browser checks.

## Validation
- Zero unmapped meshes, zero invalid `parentId`/`relatedIds`, zero TS or Vite build errors.

## Avoid
- Fabricating visual verification or claiming screenshots were inspected when they were not.
- Equating a passing build with visual realism.

## References
- `PROJECT_MEMORY/06_VISUAL_QUALITY_STANDARDS.md`
- `scripts/validate-content.mjs`
