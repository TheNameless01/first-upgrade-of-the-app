# Title: Creature Regression Testing

**Description:** Verify that adding a new creature does not break existing species, detail levels, localization, quizzes, or the production build.

## Instructions
1. Run `npm run lint` (`tsc --noEmit`) and verify zero TypeScript errors.
2. Run `npm run build` (`vite build`) and verify clean production output including `dist/src/assets/` and `dist/models/`.
3. Run `npm run validate` and verify:
   - Zero errors for the new species.
   - No new errors introduced for existing species (compare against `PROJECT_MEMORY/01_CURRENT_STATE.md`).
   - FR ↔ AR key parity across all 3 JSON locale bundles.
4. Run a mesh-coverage script verifying 100% of mesh names in every species' GLBs map to valid IDs in its `*Hierarchy.ts`.
5. Confirm shared code paths (`AnatomyViewerEngine.ts`, `structures.ts`, `registry.ts`, `ExplorerView.tsx`) still route `dog` and `salmon` properly.

## Expected result
Objective evidence that the new species works and all prior species remain intact.

## Validation
- All automated checks pass cleanly (or pre-existing baseline errors are explicitly accounted for with zero new regressions).

## Avoid
- Modifying working species' GLBs or hierarchies unnecessarily while adding a new creature.
- Skipping `tsc --noEmit` (Vite's bundler skips type errors that crash at runtime).

## References
- `scripts/validate-content.mjs`
- `PROJECT_MEMORY/01_CURRENT_STATE.md`
