# Skill 11 — Curriculum Architecture

> Companion to `../16_adaptive_learning_levels.md` and `../24_curriculum_scale_and_qa.md`.

## Purpose
Structure coherent, prerequisite-driven curricula per species across Beginner, Intermediate, and Advanced levels.

## When to Use
When adding a new creature, reorganizing lesson order, or checking progression completeness.

## Step-by-Step Workflow
1. Map species-specific learning pathways in `PROJECT_MEMORY/EDUCATIONAL_CONTENT/CURRICULUM_MAP.md`.
2. Sequence lessons from macroscopic orientation → support/movement → transport/metabolism → control/regulation → synthesis.
3. Ensure each lesson declares a clear `objective`, meaningful `prerequisite`, `terminology`, `summary`, and `references`.
4. Align quizzes and 3D guided stages with the exact lesson progression.

## Quality Requirements
- 30 balanced lessons per species (10/10/10) where standard, without redundant topics.
- Accurate cross-links to existing `structureId` values.

## Common Mistakes
- Introducing specialized terms before foundational concepts.
- Duplicating the same topic in consecutive lessons with minor rewording.

## Validation
Verify prerequisites and ID links with `node scripts/validate-content.mjs`.

## Expected Deliverables
Updated curriculum entries and synchronized `CURRICULUM_MAP.md`.
