# Reusable Skill 23 — Multi-Species Regression Matrix

## Checklist After Adding or Updating Any Creature
1. **GLB Mesh Coverage**: For every GLB species (`dog`, `cat`, `cow`, `horse`, ...), parse GLB JSON node names and assert `0` unmapped meshes and `0` invalid `structureId` targets.
2. **Hierarchy & Level Rollup**: Verify `badParent === 0`, `emptyLevels === []`, and `resolveStructureForLevel(id, level)` resolves to a valid structure for every node across `beginner`, `intermediate`, and `advanced`.
3. **Cardiac Occlusion Check**: Run 6-direction triangle raycasts on new mammal species' heart vs opaque lungs; add enclosed species to the Cardiac Window allowlist in `AnatomyViewerEngine.ts` and `ExplorerView.tsx`.
4. **Adaptive Learning & FR/AR Parity**: Verify every lesson's `focusStructureIds` exist, every quiz's `targetStructureId` is visible at its `level`, and all `optionKeys` / `pairKeys` / `sequenceKeys` (incl. `fill-term` word banks) exist in BOTH FR and AR JSON files.
5. **Validator & Build Gate**: Run `node scripts/validate-content.mjs` (0 new errors), co-execute `compile_applet` + `lint_applet`, and verify `dist/models/<species>/*.glb` + `dist/assets/<species>_plate_*.jpg` exist.
6. **Honest Visual QA Disclosure**: Explicitly state if automated headless WebGL screenshot inspection is unavailable in the current container.
