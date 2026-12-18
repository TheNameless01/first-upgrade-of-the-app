# Title: Anatomical Educational Content

**Description:** Author scientifically responsible French and Arabic learning content (descriptions, guided tours, lessons, quizzes) tailored to Beginner, Intermediate, and Advanced learners.

## Instructions
1. Ground anatomical facts in standard references (e.g., *Nomina Anatomica Veterinaria*) and highlight genuine species traits (e.g., feline vestigial clavicle, retractable claws, flexible spine).
2. Scale explanation depth cleanly:
   - **Beginner**: Plain language, macro function, 1 short sentence.
   - **Intermediate**: Regional relations, comparative function, key clinical relevance.
   - **Advanced**: Specific terminology, muscle attachments/actions, anatomical subdivisions, Latin nomenclature.
3. Add a 6-step `GUIDED_TOURS[speciesId]` entry in `src/education/curriculum.ts` targeting real leaf/canonical IDs.
4. Add 3 `LESSONS` (one per level: Beginner, Intermediate, Advanced) referencing valid `focusStructureIds`.
5. Add 9 `QUIZZES` (3 per level) where every `targetStructureId` and `options[]` entry is visible at that quiz's `level`.

## Expected result
Rich, level-appropriate guided construction, lessons, and 3D identification quizzes wired cleanly into the existing educational views.

## Validation
- `npm run validate` confirms every lesson/quiz ID exists in FR and AR `education.json` and every quiz target is visible at its declared level.

## Avoid
- Inventing unsupported anatomical structures or clinical claims.
- Targeting an `advanced`-only structure inside a `beginner` quiz.

## References
- `src/education/curriculum.ts`
- `src/i18n/locales/fr/education.json`
- `src/i18n/locales/ar/education.json`
