# Skill 18 — Learner-Facing Text and Technical Language Separation

## Purpose
Maintain strict separation between the **learner-facing educational layer** and the **developer-facing technical layer**.

## When to Use
Whenever writing UI microcopy, structure panels, `limitationNote`s, creature descriptions, lessons, quizzes, or error messages.

## Step-by-Step Workflow
1. Keep GLB/GLTF, Draco, Meshopt, Three.js, React, Vite, Tauri, JSON, cache, mesh names, triangle counts, raw enums, and repository names strictly inside `PROJECT_MEMORY/`, `PROJECT_SKILLS/`, code comments, and `src/anatomy/manifest.ts`.
2. When a learner needs to know about a simplified representation (e.g., external heart surface without internal valves), translate the meaning into graceful pedagogical language rather than mentioning source files or meshes.
3. Scan all changes using `node scripts/audit-educational-content.mjs --strict`.

## Quality Requirements
- Zero internal IDs, raw enum tokens (`ct-reconstructed`, `educational-schematic`), or triangle counts in learner prose.
- Technical documentation remains thorough and intact for engineers.

## Common Mistakes
- Deleting genuine educational caveats instead of rewriting them clearly.
- Deleting developer docs while cleaning learner UI.

## Validation
Confirm `audit-educational-content.mjs --strict` exits `0`.

## Expected Deliverables
Clear separation documented in `LEARNER_FACING_TEXT_POLICY.md` and verified across all 22 locale files.
