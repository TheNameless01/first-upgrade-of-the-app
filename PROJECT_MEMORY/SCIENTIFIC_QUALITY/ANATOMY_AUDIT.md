# Scientific Anatomy Quality Audit — Session 15

**Audit Date:** December 20, 2026  
**Scope:** All 7 species (*Homo sapiens*, *Canis lupus familiaris*, *Salmo salar*, *Felis catus*, *Bos taurus*, *Equus caballus*, *Rana temporaria*), 2,322 source structure IDs (2,390 localized entries: 1,796 Human + 594 non-human; `validate-content.mjs` now parses **2,386** unique source blocks including previously unparsed single-line `horseHierarchy.ts` entries), 210 lessons, and 216 adaptive quizzes across `en`, `fr`, and `ar`.

---

## 1. Methodology & Authoritative References

Cross-checked structure names, Latin nomenclature, parent-child hierarchies, `relatedIds` graph integrity, anatomical locations, functional claims, species-specific traits, and quiz accuracy against standard veterinary and human anatomy references (via live `search_web` verification):

- **Bovine ribs (*Bos taurus*)**: *Nomina Anatomica Veterinaria* (NAV), Dyce/Sack/Wensing (*Textbook of Veterinary Anatomy*), König/Liebich (*Veterinary Anatomy of Domestic Mammals*) — **8 sternal/true (`I–VIII`) + 5 asternal/false (`IX–XIII`) = 13 pairs**.
- **Equine lungs (*Equus caballus*)**: Dyce/Sack/Wensing, König/Liebich — **lacks a distinct right middle lobe** with shallow interlobar fissures, retaining cranial, caudal, and right accessory lobes (NOT "unlobated").
- **Frog vertebral column (*Rana temporaria*)**: Comparative vertebrate osteology — 1 atlas + **7 trunk vertebrae (`II–VIII`)** + 1 sacral (`IX`) = 9 pre-urostylar vertebrae + urostyle (existing `frog-skel-vertebrae` claim verified accurate).
- **Human terminology**: *Terminologia Anatomica* (TA) Latin conventions (ASCII Latin without French diacritics) and anatomical region correctness.

No GLB files, `humanSupplementBuilder.ts`, geometry, or `PROJECT_MEMORY/PERFORMANCE/` & `EDUCATIONAL_CONTENT/` docs were modified.

---

## 2. Verified Findings & Status

### Fixed in Session 15

| Severity | Species / File | IDs / Count | Issue Found | Fix Applied |
|---|---|---|---|---|
| **Critical** | *Bos taurus* (`cowHierarchy.ts`, EN/FR/AR `anatomy.json`) | `cow-skel-ribs-true`, `cow-skel-ribs-false` | Rib split misclassified (rib 8 misplaced with false ribs) | Corrected to **8 true/sternal (`I–VIII`)** + **5 false/asternal (`IX–XIII`)**; moved `cow_skeletal_ribs_8_*` to `cow-skel-ribs-true` |
| **Critical** | *Bos taurus* (`ar/anatomy.json`) | `cow-org-rumen` | Technical leak `(40,000 مثلث)` ("40,000 triangles") in learner text | Removed mesh count; replaced with ~150–200 L capacity & pillar/papilla anatomy |
| **Critical** | *Bos taurus* (`ar/anatomy.json`) | `cow-skin-hooves` | Raw 3D scan leak (`الظلفان غير مشقوقين هندسياً في المسح المصدري`) | Replaced with true artiodactyl digit III/IV cloven-hoof anatomy |
| **Major** | *Equus caballus* (`horseHierarchy.ts`) | `horse-org-spleen` | Broken `relatedIds` `'horse-org-left-colon'` (1 of 1,417 refs) | Repointed to `'horse-org-large-colon'`; added `relatedIds` validation to `scripts/validate-content.mjs` |
| **Major** | *Equus caballus* (EN/FR/AR `anatomy.json`) | `horse-org-lungs` | Misleading `"Unlobated"` lung description | Updated to accurately state absence of distinct right middle lobe & shallow fissures while retaining cranial, caudal, and right accessory lobes |
| **Major** | *Homo sapiens* (`en/human_anatomy.json`) | 14 oral/pharyngeal/esophageal Z-Anatomy entries | Location falsely stated `"abdomen and digestive tract"` | Corrected 10 oral/salivary → oral cavity & head/neck, 3 pharynx → pharynx (head & neck), `oesophagus` → neck, posterior mediastinum (thorax), and upper abdomen |
| **Major** | *Homo sapiens* (`en/fr/ar/human_anatomy.json`) | `human-za-orbital-part-of-inferior-frontal-gyrus` | Double space in EN; garbled FR/AR word-for-word translation | Fixed EN spacing; FR → `"Partie orbitaire du gyrus frontal inférieur"`; AR → `"الجزء الحجاجي من التلفيف الجبهي السفلي"` |
| **Moderate** | *Homo sapiens* (`humanZaCatalogData.json`) | 14 Latin terms | French-accented Latin (`latérales`, `pariétales`, `paratrachéales`) | Normalized to clean Latin (`laterales`, `parietales`, `paratracheales`) |
| **Moderate** | *Felis catus* (`fr/ar/anatomy.json`) | `cat-skel-mandible` | Museum specimen scan ID leak (`Spécimen 439.03` / `عينة 439.03`) | Removed internal specimen ID from learner-facing text |
| **Moderate** | *Equus caballus* (`horseHierarchy.ts`) | 9 `scientificName` entries | French parentheticals inside Latin `scientificName` (7 cleaned pre-compaction + `pelvien` → `pelvinus` on 2 pelvic flexor muscles) | Normalized to clean Latin |
| **Moderate** | Multi-species (`ar/anatomy.json`) | 26 parenthetical leaks across `cow-*`, `horse-*`, `dog-*`, `fish-*` | French parenthetical notes leaked into Arabic learner text (`réduite`, `canon postérieur`, `appareil réciproque`, `pelvien`, `sans vésicule biliaire`, `cuve de fermentation`, `grand côlon en double U`, `petit côlon`, `sabots uniques monodactyles`, `4 chefs`, `Musculature rouge aérobie`, etc.) | Removed all French parentheticals from AR (`0` remaining hits across automated check) |
| **Moderate** | *Bos taurus* (`fr/ar/anatomy.json`) | 66 FR + 20 AR `levels.advanced` entries (plus 88 duplicate nested parens) | Duplicate nested parens cleaned, and leading-dash prefix loss (` — ...`) caught & repaired post-compaction | Restored `${name}` (and clean Latin `${scientificName}` on 18 FR / 19 AR entries); verified `0` leading-dash, `0` double-dash, `0` empty-paren hits |
| **Minor** | *Homo sapiens* (`en/human_anatomy.json`) | 19 variable structure names | Outer-parenthesis formatting `(Foo)` | Normalized to `Foo (variable)` |
| **Tooling** | `scripts/validate-content.mjs` | `horseHierarchy.ts` parsing | Split regex missed single-line `{ id: ... }` objects (64 Horse entries skipped from `structureMap`) | Updated split regex; now checks **2,386** structures and all `relatedIds` across all 7 species (`0` errors, `0` warnings) |

---

## 3. Verified Clean (No Action Required)

- **All 216 quizzes**: `dupOpts: 0`, `dupPairs: 0`. Five flagged quizzes (`horse-i-q5`, `horse-i-q9`, `salmon-a-q5`, `salmon-a-q8`, `frog-i-q4`) were manually inspected in EN/FR/AR and confirmed scientifically sound.
- **Non-human system hierarchy**: `0` parent-child system mismatches. (`480` level-visibility differences reflect intentional progressive granularity across Beginner / Intermediate / Advanced.)
- **Frog vertebral count**: `frog-skel-vertebrae` claim of "seven trunk vertebrae" confirmed accurate for *Rana temporaria*.
- **EN non-human leak check**: `0` leading-dash/double-dash/empty-paren defects and `0` French parenthetical leaks in `en/anatomy.json`.

---

## 4. Documented Open Items (NOT Fixed in Session 15)

1. **75+ garbled FR/AR Z-Anatomy leaf names** (`src/i18n/locales/{fr,ar}/human_anatomy.json`): Token-by-token machine-translated strings (e.g., `"Profond partie de tibial collatéral ligament"`). Requires a dedicated nomenclature editorial pass by native/domain reviewers against TA/French/Arabic medical dictionaries.
2. **106 boilerplate `importance` fields in `en/anatomy.json`** (primarily `horse-skel-*` and selected non-human entries): Scientifically harmless but generic; candidate for future species-specific educational enrichment.
3. **Browser-rendered visual QA**: Unavailable in this container (no Chromium binary installed).

---

## 5. Automated Validation Results (Post-Fix)

- `node scripts/audit-en-localization.mjs` → `11/11` EN files, `2,322` source IDs, `2,390` entries, `210` lessons, `216` quizzes, **0 errors / 0 warnings**.
- `node scripts/validate-content.mjs` → **2,386 structures checked** (EN/FR/AR, 7 learning packs, full `relatedIds` verification), **0 errors / 0 warnings**.
- `node scripts/audit-educational-content.mjs --strict` → **0 technical-leak candidates**, `30/30` FR & AR refs on all 7 species.
- `tsc --noEmit` (`lint_applet`) → **0 errors**.
- `vite build` (`compile_applet`) → **Succeeded**, `51` JS chunks, entry `index-C1wvaTKo.js` = **713.7 KB** raw, `hasWebGLRenderer: false`.
