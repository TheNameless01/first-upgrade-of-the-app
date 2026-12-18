# Skill 18: Structure-Linked Interactive Questions

## Description
Connect quiz questions directly to the live 3D anatomy viewport with automatic framing, occlusion ghosting, selection validation, and post-answer reveals.

## Instructions
1. Bind every spatial question to canonical structure IDs (`targetStructureId`, `options`, `focusStructureIds`, `ghostStructureIds`).
2. Configure camera focus timing explicitly:
   - `on-load` for orientation or inspection questions where the student should see the target region immediately.
   - `after-answer` for `identify-3d` challenges so the camera never spoils the answer before the user attempts it.
3. Apply `ghostStructureIds` automatically when mounting a question (e.g., ghosting enclosing lungs during cardiac/thoracic questions) while keeping target structures crisp and clickable.
4. Route 3D clicks through level-aware resolution or direct leaf matching depending on the question's target level, and provide clear visual highlight feedback for right vs wrong picks.
5. Reset highlights, ghost overrides, and temporary camera locks cleanly when advancing to the next question or leaving the quiz view.

## Expected Result
Seamless interplay between assessment prompts and the interactive 3D specimen without camera spoilers or hidden target structures.

## Validation Criteria
- Automated integrity script verifies every `targetStructureId`, `options[]`, and `ghostStructureIds[]` exists in the creature hierarchy.
- `identify-3d` targets are reachable via unobstructed picking (directly or via `ghostStructureIds` / Cardiac Window).
- Switching questions resets prior visual highlights and ghost states cleanly.
