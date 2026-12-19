# Skill 09 — Academic Anatomy Writing

> Companion to `../10_creature_educational_content.md`.

## Purpose
Establish university-level, accurate, clear anatomical prose across structure panels, creature profiles, and lessons.

## When to Use
Whenever writing or revising learner-facing anatomical descriptions, explanations, or species introductions.

## Step-by-Step Workflow
1. Identify the target species, anatomical structure/system, and learning level.
2. Answer relevant core questions: identity, location/orientation, morphology, neighboring relationships, function, structure-function link, organismal importance.
3. Draft cohesive paragraphs first; add lists/tables only when they clarify structure or comparison.
4. Cross-check terminology against `PROJECT_MEMORY/EDUCATIONAL_CONTENT/ANATOMICAL_TERMINOLOGY_STANDARD.md`.
5. Verify no internal/developer jargon appears (`18_learner_facing_text_and_technical_language_separation.md`).

## Quality Requirements
- Precise nomenclature paired with accessible framing appropriate to the level.
- Zero generic AI filler, zero empty motivational prose, zero unsupported claims.
- Clear distinction between established facts and simplified pedagogical representations.

## Common Mistakes
- Presenting dictionary definitions as complete lessons.
- Copying Human anatomy descriptions verbatim for non-human vertebrates.
- Repeating the same sentence across Beginner, Intermediate, and Advanced.

## Validation
Run `node scripts/audit-educational-content.mjs --strict` and `node scripts/validate-content.mjs`.

## Expected Deliverables
Cohesive, verified FR and AR prose matching the exact schema keys and preserving all structure/lesson IDs.
