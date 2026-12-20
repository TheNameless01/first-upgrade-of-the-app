# Skill 26 — English Academic Anatomy & Assessment Localization

*Complements `20_multilingual_educational_content.md` and `PROJECT_SKILLS/EDUCATIONAL_CONTENT/`.*

## 1. Academic English Writing Standard
- Use clear, precise, textbook-level English (active voice, concrete spatial prepositions, no hype, no filler).
- Keep learner-facing prose free of developer/runtime terms (`GLB`, `modelId`, `Three.js`, `WebGL`, `3D mesh`, `localStorage`).
- Match progressive depth: plain functional descriptions in `beginner`, regional relationships in `intermediate`, nomenclature and biomechanical/clinical nuance in `advanced`.

## 2. Human Anatomical Terminology (*Terminologia Anatomica*)
- Prefer canonical international English names paired with Latin *Terminologia Anatomica* terms where appropriate (e.g., *anterior cruciate ligament*, *rectus femoris*, *hepatic portal vein*).
- Keep Latin phrases free of French diacritics (`laterales`, `parietales`, `paratracheales` — never `latérales` or `pariétales`).
- Preserve recognized German/Latin eponyms where medically standard (e.g., `Müllerian`).

## 3. Veterinary Anatomical Terminology (*Nomina Anatomica Veterinaria*)
- Use directional veterinary terms for quadrupeds (`cranial`, `caudal`, `dorsal`, `ventral`, `rostral`, `palmar`, `plantar`) rather than human-only `anterior`/`posterior`/`superior`/`inferior` unless comparing directly.
- Highlight species-specific adaptations accurately (ruminant four-compartment stomach, equine absence of gallbladder & stay apparatus, teleost swim bladder & single circulation, anuran urostyle & cutaneous respiration).

## 4. Lesson Localization
- Preserve exact lesson IDs, `references` arrays (keep authoritative original book/article citations), and required fields (`title`, `objective`, `explanation`, plus `summary`, `activityPrompt`, `terminology`, `example`, `speciesFact`, `misconception`, `limitationNote` when present in the reference pack).
- Rewrite concepts idiomatically in English—never translate French word-for-word.

## 5. Assessment Localization
- Preserve exact quiz IDs, answer-option keys (`a`–`d`), `pairs` keys (`p1`–`pN`), and `sequence` keys (`s1`–`sN`).
- Provide instructive `correctFeedback` and `genericWrongFeedback` (plus `wrongFeedback` where defined) that reinforce anatomical reasoning.
- For free-text `acceptedKeywords`, include accurate English terms plus legitimate Latin/French anatomical synonyms so valid student answers are graded fairly.
