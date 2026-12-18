# Skill 21: Visual Anatomy QA

## Description
Verify 3D anatomy rendering, internal organ visibility, asset bundling, and UI clarity honestly across automated checks and live browser review.

## Instructions
1. First run automated geometry/bundling checks:
   - Verify production `dist/` contains all GLBs and static image plates (never rely on dev-only raw `/src/assets/` strings).
   - Verify mesh-to-hierarchy mapping coverage and 6-direction raycast visibility for deep internal organs.
   - Run TypeScript typechecking (`tsc --noEmit`) and production build (`vite build`).
2. Check whether a headless browser binary (`chromium`, `playwright`) is available before promising automated screenshots.
3. When a real browser is available, inspect:
   - Default views (`iso`, `left`, `right`, `front`, `top`) for each system layer and all 3 learning levels.
   - Internal organ visibility toggles (e.g., Cardiac Window on/off) and click-through selection of inner vs outer organs.
   - Learning Center focus buttons, quiz auto-framing & ghosting across formats, exploded views, and both LTR/RTL layouts.
4. When no browser binary is available, **explicitly report** that automated WebGL screenshot verification could not be executed and provide a concise checklist for manual inspection in the live preview.

## Expected Result
Accurate, reproducible verification reporting that catches bundling/occlusion defects automatically and never fabricates visual QA results.

## Validation Criteria
- `dist/` output verified to include every referenced GLB and hashed image asset.
- Every automated check result (pass/fail/warning count) is cited accurately.
- Visual browser status is reported truthfully (actually inspected screenshots vs pending manual browser check).
