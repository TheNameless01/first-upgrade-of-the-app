# Localization Quality Audit — French (LTR) & Arabic (RTL)

*Session 11 audit covering `src/i18n/locales/fr/` (11 files), `src/i18n/locales/ar/` (11 files), and learner-facing UI microcopy in `src/components/`.*

## 1. Structural & Technical-Leak Parity
- **22/22 JSON files** parse cleanly and pass `node scripts/audit-educational-content.mjs --strict` (**0** leaks in FR, **0** leaks in AR).
- **`ar/human_anatomy.json`**: Audited cleanly with **0** technical-leak candidates (previously cleaned in Session 8 with 0 regex corruptions and 28 AR bronchus fixes).
- **`fr/human_anatomy.json`**: **156** `(modèle Z-Anatomy)` source tags removed while preserving legitimate anatomical terms (`nœud lymphatique`, `nœud sinusal`, `triangles cervicaux`).
- **`fr/common.json` & `ar/common.json`**: Rewrote technical `settings.*`, `explorer.*`, `performanceProfile`, `availability`, `accuracy`, `library`, and `detail` labels into natural, learner-facing French and Modern Standard Arabic.
- **`src/components/SettingsView.tsx`**: Localized previously hardcoded English validation labels (`PASS`/`FAIL` → `Conforme`/`À vérifier` in FR, `محتوى متسق`/`يتطلب مراجعة` in AR; plus `Creatures`/`Structures`/`Assets`/`Errors`/`Warnings`).

## 2. False-Positive Prevention in Automated Audit
During `scripts/audit-educational-content.mjs` development, scientific FR/AR expressions were protected via context-aware boundaries and an explicit allowlist:
- French `"vite"` (fast) vs case-sensitive `"Vite"` (build tool).
- French `"tris"` inside `"maîtrisé"` (mastered) via word boundaries.
- Legitimate terms: `"polygone de Willis"`, `"corps de Nissl"`, `"triangles cervicaux"`, `"triangle de Scarpa"`, `"nœud lymphatique"`, `"nœud sinusal"`.
- Arabic `"معرفة"` (knowledge) and `"مثلث"` (triangular anatomical shapes such as scapula).

## 3. Depth & Equivalence Observations
- **Current FR vs AR average explanation length** (all 30 lessons per species):
  - Human: `384` FR / `254` AR chars (ratio `0.66`, normal for concise Arabic script).
  - Frog: `316` FR / `208` AR chars (`0.66`).
  - Cat: `233` FR / `157` AR chars (`0.67`).
  - Horse: `200` FR / `135` AR chars (`0.68`).
  - Cow: `175` FR / `115` AR chars (`0.66`).
  - Dog: `246` FR / `143` AR chars (`0.58`).
  - Salmon: `231` FR / `139` AR chars (`0.60`).
- **Interpretation**: FR/AR ratios are consistent (`0.58–0.68`, reflecting Arabic morphological density). Where `dog` and `salmon` sit slightly lower (`0.58–0.60`), future deep-rewrite sessions should expand concise AR explanations alongside the remaining FR lessons.

## 4. Remaining Localization Priorities
1. Deep FR/AR prose alignment for **Cow**, **Horse**, and **Cat** (all 30 lessons each), then the remaining **26** lessons each of **Human**, **Dog**, and **Salmon**.
2. Author localized `genericWrongFeedback` in **both FR and AR** for the **90** quizzes missing it (`cow` 20, `horse` 19, `dog` 18, `salmon` 18, `cat` 15).
3. Perform visual RTL browser verification (punctuation, Latin `<bdi>` species names, badge alignment, and leader lines) once desktop browser access is available.

## 5. Related Documents
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/ANATOMICAL_TERMINOLOGY_STANDARD.md`
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/CONTENT_QUALITY_AUDIT.md`
- `PROJECT_SKILLS/EDUCATIONAL_CONTENT/13_french_arabic_anatomical_localization.md`
