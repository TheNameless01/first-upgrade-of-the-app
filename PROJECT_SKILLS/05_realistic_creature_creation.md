# Title: Realistic Creature Development

**Description:** End-to-end reusable checklist for adding a new realistic species to Anatomia Atlas without regressing existing creatures.

## Instructions
1. Audit existing project (`01_project_audit.md`).
2. Investigate all 4 target repos + external archives (`02_repository_investigation.md`).
3. Acquire and inspect real species-specific assets (`03_anatomical_asset_acquisition.md`). Use procedural TS only for missing structures or species lacking open GLBs.
4. Integrate into viewer & registry (`04_anatomical_model_integration.md`).
5. Author 3-level hierarchy (`06_anatomical_detail_levels.md`).
6. Add complete FR/AR JSON translations and scientific Latin names (`09_multilingual_rtl.md`).
7. Add guided tour, lessons, and quizzes (`10_creature_educational_content.md`).
8. Generate/add a clean 4:3 editorial anatomy plate in `src/assets/images/`.
9. Validate, build, visually inspect, and regression test (`07_anatomical_validation.md`, `12_creature_regression_testing.md`).
10. Update `PROJECT_MEMORY/` and handover (`13_new_session_handover.md`).

## Expected result
A complete, species-accurate, multilingual 3D creature integrated across all 8 views and 3 exploration modes.

## Validation
- `npm run validate` passes with 0 errors for the new species.
- `tsc --noEmit` and `vite build` succeed.
- Existing creatures still work unchanged.

## Avoid
- Stopping after documentation/inventory when implementation was requested.
- Inventing unsupported anatomical structures or fake scan provenance.

## References
- All other skills in `PROJECT_SKILLS/`
- `docs/TAURI_AND_TESTING.md`
