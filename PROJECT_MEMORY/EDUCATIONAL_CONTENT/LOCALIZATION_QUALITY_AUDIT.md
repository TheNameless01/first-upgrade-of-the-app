# Localization Quality Audit — French (LTR) & Arabic (RTL)

*Updated 2026-12-20 following the Session 11 completion pass across all 22 FR/AR locale files.*

## 1. Parity & Technical-Leak Status
- **22/22 JSON files** parse cleanly, maintain **100% FR/AR ID parity** (`210` lessons, `216` quizzes), pass `node scripts/audit-educational-content.mjs --strict` (**0** candidates), and pass the Session 11 subtle-leak check (**0** remaining `scan`/`مسح CT`/`29,952 مثلثاً`/`shiftstudio`/`Édimbourg` leaks).
- **Editorial proofread catches fixed**: `ressort articulated → ressort articulé` (`fr/cat_learning.json`), `capillaire mammaires → capillaires mammaires` (`fr/cow_learning.json`), `épuration sanguines → épuration sanguine` (`fr/human_learning.json`), and `تربط هذه الدرس → يربط هذا الدرس` (`ar/human_learning.json`).

## 2. Final FR vs AR Explanation Length Ratios (All 30 Lessons per Species)

| Species | FR Avg Chars | AR Avg Chars | AR/FR Ratio | Assessment |
| --- | ---: | ---: | ---: | --- |
| **Cow** | 844 | 551 | **0.65** | Balanced academic parity |
| **Horse** | 761 | 417 | **0.55** | Strong parity (concise Arabic) |
| **Cat** | 644 | 357 | **0.55** | Strong parity (concise Arabic) |
| **Human** | 682 | 336 | **0.49** | Accurate, slightly tighter AR |
| **Salmon** | 589 | 286 | **0.49** | Accurate, slightly tighter AR |
| **Dog** | 614 | 288 | **0.47** | Accurate, slightly tighter AR |
| **Frog** | 572 | 217 | **0.38** | Scientifically accurate; prime candidate for fuller AR prose expansion |

## 3. Quiz Feedback Parity
- **216 / 216** quizzes in **both French and Arabic** now include instructive `correctFeedback` and `genericWrongFeedback` explaining the underlying anatomical concept and avoiding `"Try again"` filler.

## 4. Remaining Priorities
1. Optional Arabic prose expansion for **Frog**, **Dog**, **Salmon**, and **Human** to raise AR/FR ratios toward `0.55–0.65`.
2. Desktop browser RTL visual verification (punctuation, `<bdi>` Latin species names, leader lines, badges) once Chromium/WebGL browser QA is available.

## 5. Related Documents
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/ANATOMICAL_TERMINOLOGY_STANDARD.md`
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/CONTENT_QUALITY_AUDIT.md`
- `PROJECT_SKILLS/EDUCATIONAL_CONTENT/13_french_arabic_anatomical_localization.md`
