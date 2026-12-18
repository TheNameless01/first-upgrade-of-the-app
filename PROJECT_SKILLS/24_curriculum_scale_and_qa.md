# Skill 24: Curriculum Scale & Automated QA

## Purpose
Standardize scaling species-specific adaptive curricula (lessons + multi-format quizzes) across multiple species while keeping 100% FR/AR parity, 3D visibility accuracy, and zero validator errors.

## Checklist
1. **Equal Depth Per Species & Level**: Target uniform progression per species (currently **30 lessons = 10 Beg / 10 Int / 10 Adv** and **30 quizzes = 10 / 10 / 10** across all 5 species).
2. **Never Hardcode Shuffle Indices**: Avoid fixed-index array shufflers (e.g. `[keys[2], keys[0], keys[4], keys[1], keys[3]]`), which silently drop elements on 6+ step pathways. Use length-agnostic permutations (e.g. odd indices then even indices, reversed if unchanged) and assert `permuted.length === keys.length`.
3. **Bilingual Short-Answer Grading**: Reuse `normalizeSearchText` (`src/i18n/I18nProvider.tsx`) so French accents, casing, Arabic tashkeel, alef variants, and taa marbuta normalize consistently against `acceptedKeywords` + `acceptedAnswers`. Always display `sampleAnswer` after grading.
4. **Snapshot Review Queues**: When filtering quizzes by dynamic progress (`review-wrong`), snapshot the matching question IDs upon entering the mode or switching species so answering correctly mid-session never shifts array indices under the learner.
5. **Cross-Level Target Visibility**: In `cumulative` or `review-wrong` modes, pass `activeQuestion.level` (not the global toolbar level) to `<AnatomyViewport learningLevel={...} />` and `onRecordAttempt` so every target mesh stays visible and accurate stats credit the true question level.
6. **Automated Integrity Audit**: After any curriculum or localization edit, run:
   - `node scripts/validate-content.mjs` (require `0 errors`)
   - A `tsx` audit asserting: exact counts per species/level, 0 duplicate IDs, 0 missing FR/AR keys (`options`, `pairs`, `sequence`, `acceptedKeywords`, `sampleAnswer`), every `focusStructureId` valid and same-species, every `targetStructureId` visible in `q.level`, and all 6+ step sequences preserve every key.
   - `compile_applet` (`vite build`) and `lint_applet` (`tsc --noEmit`) together.
