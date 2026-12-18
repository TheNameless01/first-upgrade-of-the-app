# Skill 17: Question and Quiz Generation

## Description
Generate varied, scientifically accurate, multi-format quiz questions ordered by difficulty with diagnostic, distractor-specific feedback.

## Instructions
1. Mix multiple cognitive formats across each level (avoid repetitive single-format multiple-choice banks):
   - `identify-3d` (select target on the 3D model)
   - `multiple-choice` (concept or function)
   - `true-false` (myth-busting and accuracy checks)
   - `match-pairs` (organ-to-function or structure-to-system)
   - `sequence-order` (digestive, respiratory, or anatomical pathway ordering)
   - `fill-term` (active terminology recall)
   - `relationship` (neighboring/functional pairs)
   - `scenario` (applied physiological or clinical reasoning)
2. Order questions progressively (`difficulty: 1 -> 2 -> 3`) within each level.
3. Author both `correctFeedback` (reinforcing *why* it is right) and distractor-specific `wrongFeedback` (explaining the specific misconception for each tempting wrong option) plus a fallback `genericWrongFeedback`.
4. Add an honest `limitationNote` whenever a question references a concept whose 3D mesh is merged, illustrative, or absent (e.g., heart chambers on a single-mesh heart).
5. Use deterministic shuffles for pair/sequence options so layouts remain stable across re-renders without spoiling the answer order.

## Expected Result
An engaging, pedagogically rigorous question bank that tests recognition, recall, sequencing, relationships, and applied reasoning with meaningful feedback.

## Validation Criteria
- Every level includes multiple question formats and progressive difficulty ratings.
- All answer keys match defined option/pair/sequence keys with 100% accuracy.
- Every question provides non-empty `correctFeedback` and distractor feedback coverage.
- Zero questions claim 3D geometry exists when it is missing or merged.
