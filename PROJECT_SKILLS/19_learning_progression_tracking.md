# Skill 19: Learning Progression and Progress Tracking

## Description
Track exploration separately from demonstrated mastery in persistent storage with backward-compatible schema upgrades.

## Instructions
1. Distinguish **exploration metrics** (structures inspected, guided stages visited, lessons opened) from **mastery metrics** (per-question attempts, accuracy percentage, quiz scores per level, topics mastered).
2. Store individual question attempts (`recordQuestionAttempt`) and level-aware quiz scores (`recordQuizScore(speciesId, score, total, level)`).
3. Compute topic mastery strictly from demonstrated quiz performance (e.g., accuracy `>= 80%`), and **never** auto-grant mastery or completion credit simply for clicking a level selector.
4. Migrate older `localStorage` payloads safely by defaulting newly introduced fields (`questionAttempts`, `levelStats`, `masteredTopics`) when missing.
5. Surface clear per-species, per-level summaries comparing exploration progress against mastery accuracy and mastered topics.
6. Unlock mastery achievements based on verified counts rather than passive browsing.

## Expected Result
Trustworthy, persistent learner analytics that accurately reflect both curiosity (exploration) and comprehension (mastery) without breaking existing saved progress.

## Validation Criteria
- Existing `localStorage` blobs without new fields load cleanly without runtime exceptions.
- Switching difficulty levels leaves mastery counts unchanged.
- Answering questions updates per-level accuracy and triggers topic mastery only at or above the defined threshold.
