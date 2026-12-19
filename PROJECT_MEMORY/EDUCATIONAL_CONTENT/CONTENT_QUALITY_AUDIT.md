# Educational Content Quality Audit (Session 11)

*Grounded metrics collected via `scripts/audit-educational-content.mjs --strict`, `scripts/validate-content.mjs`, and direct inspection of all 22 locale JSON files on 2026-12-19.*

## 1. Technical-Leak Audit Summary
- **Baseline scan** (`scripts/audit-educational-content.mjs`): **833** learner-facing technical-leak candidates across `src/i18n/locales/{fr,ar}/*.json` (raw enums such as `ct-reconstructed`, `veterinary-verified`, `educational-schematic`; `(modèle Z-Anatomy)` tags; raw software/source labels such as `GLB`, `JSON`, `Vite`, `PWA`, `Tauri Windows`, `OVCanatomy`, `Visible Heart Lab`, `UNSA-VF`, `Thunk3D`, `RISD`, `shiftstudio`, triangle/mesh counts, and cache/index jargon).
- **Post-cleanup scan** (`node scripts/audit-educational-content.mjs --strict`): **0 candidates (exit code 0)** with a context-aware scientific allowlist (`polygone de Willis`, `corps de Nissl`, `triangles cervicaux`, `triangle de Scarpa`, `nœud lymphatique`, `nœud sinusal`).
- **UI component fix**: Localized hardcoded English validation badges (`PASS`/`FAIL`, `Creatures:`, `Structures:`, `Assets:`, `Errors:`, `Warnings:`) in `src/components/SettingsView.tsx`.

## 2. Lesson Depth, References & Quiz Feedback Metrics (Current State)

| Species | Lessons (FR/AR) | Refs (FR/AR) | Avg `explanation` Chars (FR / AR) | Quizzes (FR/AR) | `correctFeedback` | `genericWrongFeedback` | Unique Refs (FR / AR) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Human** (*Homo sapiens*) | 30 / 30 | 30 / 30 | **384 / 254** | 36 / 36 | 36 / 36 | **36 / 36** | 3 / 3 |
| **Frog** (*Rana temporaria*) | 30 / 30 | 30 / 30 | **316 / 208** | 30 / 30 | 30 / 30 | **30 / 30** | 11 / 10 |
| **Dog** (*Canis lupus familiaris*) | 30 / 30 | 30 / 30 | **246 / 143** | 30 / 30 | 30 / 30 | **12 / 30** | 3 / 3 |
| **Cat** (*Felis catus*) | 30 / 30 | 30 / 30 | **233 / 157** | 30 / 30 | 30 / 30 | **15 / 30** | 3 / 3 |
| **Salmon** (*Salmo salar*) | 30 / 30 | 30 / 30 | **231 / 139** | 30 / 30 | 30 / 30 | **12 / 30** | 3 / 3 |
| **Horse** (*Equus caballus*) | 30 / 30 | 30 / 30 | **200 / 135** | 30 / 30 | 30 / 30 | **11 / 30** | 3 / 3 |
| **Cow** (*Bos taurus*) | 30 / 30 | 30 / 30 | **175 / 115** | 30 / 30 | 30 / 30 | **10 / 30** | 3 / 3 |
| **Total (per language)** | **210** | **210 (100%)** | — | **216** | **216 (100%)** | **126 (58.3%)** | — |

## 3. Coverage Status (Strict Distinction)

### Reviewed, Rewritten & Enriched (Deep Prose Rewrite)
- **12 flagship lessons × 2 languages = 24 lesson entries** deeply rewritten for storytelling, species specificity, and 3-level continuity:
  - **Human**: `human-beg-cardiorespiratory`, `human-int-heart-chambers`, `human-adv-cardiac-valves`, `human-beg-digestive-urinary`.
  - **Salmon**: `salmon-beg-gills`, `salmon-beg-heart`, `salmon-int-single-circulation`, `salmon-adv-countercurrent-gills`.
  - **Dog**: `dog-beg-heart`, `dog-beg-lungs`, `dog-beg-digestion`, `dog-int-heart-vessels`.
- **10 species profile texts** (`human`, `frog`, `cow`, `horse`, `cat` × FR/AR) and **core UI/settings strings** (`fr/ar/common.json`) rewritten to remove all technical jargon.
- **9 highlighted veterinary structure entries** (`cow-musc-gluteus-superficialis`, `cow-org-heart`, `cow-org-great-vessels`, `cow-skin-body`, `cow-org-stomach-group`, `cow-org-rumen`, `horse-org-stomach`, `cat-skel-skull`, `cat-skel-mandible`) rewritten.

### Cleaned, Referenced & Leak-Verified (Not Yet Deeply Rewritten)
- **186 lessons per language** (remaining 26 Human, 26 Dog, 26 Salmon, and all 30 each of Cat, Cow, Horse, Frog): all technical leaks removed and verified academic references attached (`210/210` total).
- **156 `(modèle Z-Anatomy)` tags** stripped from `fr/human_anatomy.json`; **raw precision enum suffixes** stripped from `fr/ar/anatomy.json`.
- **65+ leaked fields** across the 14 `*_learning.json` packs cleaned.

### Pending Future Quality Passes (Untouched Beyond Leak/Ref Hygiene)
- Deep storytelling prose rewrites for the remaining **186 lessons** (highest priority: **Cow** `avg 175 FR / 115 AR` and **Horse** `avg 200 FR / 135 AR`, followed by **Cat** `233 / 157`, remaining **Dog**/**Salmon**, and remaining **Human**).
- Missing `genericWrongFeedback` on **90 quiz items** (`cow` 20, `horse` 19, `dog` 18, `salmon` 18, `cat` 15 missing) plus distractor quality review across all **216 quizzes**.
- Line-by-line academic enrichment of non-leaked individual structure descriptions (`anatomy.json` / `human_anatomy.json`).
- Note: `lessons[*].objectives` arrays are not present in the current schema (`objective` singular string is used instead).

## 4. Related Documents
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/LOCALIZATION_QUALITY_AUDIT.md`
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/SCIENTIFIC_REFERENCES_POLICY.md`
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/EDUCATIONAL_IMPROVEMENT_LOG.md`
