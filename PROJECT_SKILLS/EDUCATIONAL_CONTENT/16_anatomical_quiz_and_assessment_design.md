# Skill 16 — Anatomical Quiz and Assessment Design

> Companion to `../17_question_and_quiz_generation.md` and `../18_structure_linked_questions.md`.

## Purpose
Design quizzes that test understanding, spatial reasoning, and physiological integration — with explanatory feedback that teaches.

## When to Use
When authoring or improving quiz prompts, options, distractors, `correctFeedback`, `wrongFeedback`, or `identify-3d` tasks.

## Step-by-Step Workflow
1. Mix formats: 3D identification, structure-function, spatial relations, biological sequences, system integration, species comparison.
2. Craft plausible anatomical distractors anchored in real misconceptions.
3. Write instructive `correctFeedback` and `wrongFeedback` explaining *why* — never bare "Incorrect."
4. Keep `showSelectedBadge={false}` / hide answer labels during unanswered `identify-3d` questions.
5. Keep all `targetStructureId`, `pairKeys`, and `sequenceKeys` intact and free of technical jargon.

## Quality Requirements
- Feedback matches the learning level and links mentally back to the corresponding lesson.
- Zero internal asset/GLB/triangle commentary inside quiz feedback.

## Common Mistakes
- Trivial memorization prompts or revealing the answer in the prompt/label.
- Explaining why an answer is wrong without clarifying the correct physiological mechanism.

## Validation
Run `node scripts/audit-educational-content.mjs --strict` and `node scripts/validate-content.mjs`.

## Expected Deliverables
Educational, jargon-free quizzes and teaching feedback in FR and AR.
