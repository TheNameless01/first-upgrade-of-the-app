# Skill 16: Adaptive Learning Levels

## Description
Design Beginner, Intermediate, and Advanced learning levels that genuinely differ in cognitive depth, anatomical detail, terminology, pedagogy, and assessment—not merely difficulty labels.

## Instructions
1. Define distinct pedagogical goals per tier:
   - **Beginner**: Discover & understand major systems, organ shapes, locations, and primary functions in plain language.
   - **Intermediate**: Explore & connect neighboring structures, cavities, relationships, and physiological pathways.
   - **Advanced**: Analyze & master precise anatomical terminology, clinical/biomechanical scenarios, species specializations, and structural boundaries.
2. Author an ordered learning path per level where each module specifies: `id`, `order`, `level`, `topic`, `objective`, `prerequisite`, `explanation`, `terminology` glossary, concrete `example`, optional honest 3D `limitationNote`, and linked `focusStructures`.
3. Align every module's linked 3D structures with the structures actually visible and selectable at that level (or explicitly ghost occluders).
4. Gate progression gently with clear prerequisites and mastery indicators without locking exploratory browsing.
5. Avoid duplicating the same paragraph across levels; each tier must introduce genuinely new concepts and vocabulary.

## Expected Result
A structured, level-differentiated curriculum linking prose, terminology, examples, and live 3D anatomy into coherent learning journeys.

## Validation Criteria
- Every level has an ordered set of modules with non-empty objectives, prerequisites, explanations, terminology arrays, and examples.
- Zero duplicate lesson prose across levels.
- Every `focusStructures` and `ghostStructureIds` entry resolves to a valid structure ID in the species hierarchy.
