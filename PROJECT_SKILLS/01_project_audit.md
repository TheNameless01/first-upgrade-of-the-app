# Title: Existing Project Audit

**Description:** Inspect an existing codebase before modifying anything to understand architecture, working features, assets, and real defects.

## Instructions
1. List the project tree and check asset folders (`public/models/`, `public/draco/`, `src/assets/`).
2. Read core entry points (`src/types/anatomy.ts`, `src/creatures/registry.ts`, `src/anatomy/manifest.ts`, `src/viewer/AnatomyViewerEngine.ts`, `src/i18n/I18nProvider.tsx`).
3. Measure actual structure counts per species/level directly from `*Hierarchy.ts` files.
4. Run existing validators (`npm run validate`, `npm run lint`) and record pre-existing failures without assuming prior reports are accurate.
5. Check available local tools (e.g., `node`, `python3`, `curl`, headless browser).

## Expected result
A factual snapshot of working capabilities, bundled assets, structure counts, and verified defects recorded in `PROJECT_MEMORY/01_CURRENT_STATE.md`.

## Validation
- Every file path, count, and defect cited was directly read or executed.
- Pre-existing errors are separated from newly introduced issues.

## Avoid
- Trusting outdated handover summaries without verifying code.
- Refactoring or deleting working code during the audit phase.

## References
- `PROJECT_MEMORY/01_CURRENT_STATE.md`
- `scripts/validate-content.mjs`
