# Title: New AI Session Handover

**Description:** Recover full project context efficiently in a new session and leave an accurate handover before finishing.

## Instructions
### Starting a New Session
1. Read `PROJECT_MEMORY/11_SESSION_HANDOVER.md` first.
2. Read only the relevant memory files (`01_CURRENT_STATE.md`, `02_REQUIREMENTS_AND_PREFERENCES.md`, `04_CREATURE_CATALOG.md`, `08_KNOWN_ISSUES_AND_REJECTIONS.md`, `10_NEXT_STEPS.md`).
3. Load only the specific `PROJECT_SKILLS/*.md` files required for your current task.
4. Spot-check the actual files you plan to edit (do not assume nothing changed).

### Ending a Session
1. Update `01_CURRENT_STATE.md` with verified changes and exact counts.
2. Update `04_CREATURE_CATALOG.md` and `05_ASSET_PROVENANCE.md` if assets or species changed.
3. Append a concise entry to `09_DEVELOPMENT_HISTORY.md`.
4. Update `08_KNOWN_ISSUES_AND_REJECTIONS.md` and `10_NEXT_STEPS.md`.
5. Refresh `11_SESSION_HANDOVER.md` with exact stopping point, last test results, and next task.

## Expected result
Minimal token overhead on session startup and zero lost decisions or progress between sessions.

## Validation
- Handover accurately names the last completed task, test outcomes, remaining gaps, and next immediate step.

## Avoid
- Reading all 25 memory/skill files when only 3–4 apply.
- Leaving `11_SESSION_HANDOVER.md` stale after completing a milestone.

## References
- `PROJECT_MEMORY/11_SESSION_HANDOVER.md`
