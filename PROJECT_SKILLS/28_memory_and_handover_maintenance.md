# Skill 28 — Project Memory Maintenance & Session Handover Continuity

*Complements `13_new_session_handover.md`.*

## 1. Single-Source-of-Truth Documentation
- Maintain compact, scannable core files in `PROJECT_MEMORY/` (`00_`–`11_`, `SESSION_LOG.md`, `QUICK_START_FOR_NEW_SESSIONS.md`, `FILE_INDEX.md`).
- Link to deep specialty folders (`PERFORMANCE/`, `EDUCATIONAL_CONTENT/`) and preserved legacy docs (`05_ASSET_PROVENANCE.md`, `09_DEVELOPMENT_HISTORY.md`, etc.) instead of duplicating prose or tables.
- Record **only** directly verified facts, counts, and command outputs; explicitly label unmeasurable checks (e.g., missing Chromium binary) as `unavailable`.

## 2. Hard Word Budgets
Verify before ending a documentation session:
```bash
wc -w PROJECT_MEMORY/QUICK_START_FOR_NEW_SESSIONS.md PROJECT_MEMORY/11_SESSION_HANDOVER.md
```
- `QUICK_START_FOR_NEW_SESSIONS.md`: strictly **`< 1,000` words**.
- `11_SESSION_HANDOVER.md`: strictly **`< 1,500` words**.

## 3. Session Handover Continuity Checklist
1. Update `01_CURRENT_STATE.md`, `04_CONTENT_AND_LOCALIZATION_STATUS.md` (if content changed), `06_VALIDATION_AND_TESTS.md` (with latest real outputs), `07_KNOWN_ISSUES.md`, `10_NEXT_STEPS.md`, and `11_SESSION_HANDOVER.md`.
2. Append one concise bullet entry to `SESSION_LOG.md` and update `08_COMPLETED_WORK_INDEX.md` for completed milestones.
3. Update `FILE_INDEX.md` whenever modules, scripts, docs, or skills are added or removed.
4. Confirm temporary scratch scripts are removed while preserving pre-existing project utilities (e.g., `tmp/emit_human_data.mjs`).
