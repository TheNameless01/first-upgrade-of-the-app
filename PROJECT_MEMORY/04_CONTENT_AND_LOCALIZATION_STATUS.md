# Content and Localization Status

*Verified directly by `validate-content.mjs`, `audit-en-localization.mjs`, and `audit-educational-content.mjs --strict` on 2026-12-20.*

## Locale Bundle Coverage (33 / 33 JSON Files)
| Locale | Dir | Core Files | Anatomy Catalogs | Learning Packs | Status |
|---|---|---|---|---|---|
| `en` (default) | LTR | `common.json`, `education.json` (eager) | `anatomy.json` (594), `human_anatomy.json` (1,796) | 7/7 packs (lazy) | **Complete (`0` errors, `0` warnings)** |
| `fr` | LTR | `common.json`, `education.json` (lazy) | `anatomy.json` (594), `human_anatomy.json` (1,796) | 7/7 packs (lazy) | **Complete (`0` errors, `0` warnings)** |
| `ar` | RTL | `common.json`, `education.json` (lazy) | `anatomy.json` (594), `human_anatomy.json` (1,796) | 7/7 packs (lazy) | **Complete (`0` errors, `0` warnings)** |

*Exact counts*: **2,322** validated source structure IDs (**2,390** localized entries per locale including macro/supplement specs).

## Curriculum Depth & Reference Coverage (210 Lessons / 216 Quizzes)
| Species | Lessons | Quizzes | EN Avg Expl Chars | FR Avg Expl Chars | AR Avg Expl Chars | Refs (EN/FR/AR) |
|---|---|---|---|---|---|---|
| Dog (*Canis lupus familiaris*) | 30 | 30 | 523 | 614 | 288 | 30/30 each |
| Cat (*Felis catus*) | 30 | 30 | 482 | 644 | 357 | 30/30 each |
| Cow (*Bos taurus*) | 30 | 30 | 482 | 844 | 551 | 30/30 each |
| Horse (*Equus caballus*) | 30 | 30 | 457 | 761 | 417 | 30/30 each |
| Atlantic Salmon (*Salmo salar*) | 30 | 30 | 462 | 589 | 286 | 30/30 each |
| Common Frog (*Rana temporaria*) | 30 | 30 | 361 | 572 | 217 | 30/30 each |
| Human (*Homo sapiens*) | 30 | 36 | 608 | 682 | 336 | 30/30 each |
| **Total** | **210** | **216** | — | — | — | **210/210 each** |

## Quality Fixes Applied in Session 14
- **28 French-accented Latin terms normalized** in `en/human_anatomy.json` (`latérales` → `laterales`, `pariétales` → `parietales`, `paratrachéales` → `paratracheales`).
- **1 missing Arabic terminology item restored** in `ar/dog_learning.json` (`dog-adv-mastication-neck`: `M. serratus ventralis`), achieving exact FR/AR/EN terminology parity across all 210 lessons.
- **Matching optional empty `missingNote: ""`** mirrored in `en/anatomy.json` for `dog`, `salmon`, `human`, `frog` to keep exact structural parity with `fr`/`ar`.
- All **216** quizzes include instructive `correctFeedback` and `genericWrongFeedback` in EN, FR, and AR.
- Detailed Session 11 FR/AR rewriting records remain in `PROJECT_MEMORY/EDUCATIONAL_CONTENT/`.

## Scientific Quality Fixes Applied in Session 15
See full table & authoritative references in `PROJECT_MEMORY/SCIENTIFIC_QUALITY/ANATOMY_AUDIT.md`:
- **Bovine ribs (*Bos taurus*)**: Fixed `cow-skel-ribs-true` (`I–VIII`, incl. `cow_skeletal_ribs_8_*`) & `cow-skel-ribs-false` (`IX–XIII`) across `cowHierarchy.ts` and EN/FR/AR `anatomy.json`.
- **Equine lungs & `relatedIds` (*Equus caballus*)**: Replaced misleading `"Unlobated"` claim on `horse-org-lungs` (EN/FR/AR); fixed broken `relatedIds` `'horse-org-left-colon'` → `'horse-org-large-colon'` on `horse-org-spleen`; normalized 9 French parentheticals in `horseHierarchy.ts` (`pelvien` → `pelvinus`, etc.).
- **Human oral/pharyngeal/esophageal locations & Latin**: Fixed 14 oral/pharyngeal/esophageal EN locations, 14 French-accented Latin terms in `humanZaCatalogData.json`, garbled `human-za-orbital-part-of-inferior-frontal-gyrus` (EN/FR/AR), and 19 outer-paren `(variable)` names.
- **Technical & cross-language leak cleanup**: Removed `(40,000 مثلث)` on `cow-org-rumen` (AR), scan-mesh leak on `cow-skin-hooves` (AR), specimen ID `439.03` on `cat-skel-mandible` (FR/AR), all remaining French parenthetical leaks in `ar/anatomy.json`, and 86 corrupted leading-dash `cow-*` `.levels.advanced` prefixes (66 FR / 20 AR) + 88 duplicate nested parens.
- **Open items documented**: 75+ garbled FR/AR Z-Anatomy leaf names and 106 boilerplate EN `importance` fields remain open for future editorial review.
