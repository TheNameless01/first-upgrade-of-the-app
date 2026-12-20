# Educational Improvement Log

*Chronological record of academic writing, storytelling, terminology, localization, and citation improvements.*

## Session 11 — Complete Academic, Educational & Learner-Facing Content Transformation (2026-12-19)

### 1. Automated Audit Tooling
- Added `scripts/audit-educational-content.mjs` with `--strict` exit gate and scientific term allowlist (`polygone de Willis`, `corps de Nissl`, `triangles cervicaux`, `triangle de Scarpa`, `nœud lymphatique`, `nœud sinusal`).
- Reduced technical-leak candidates from **833 → 0** across all **22** FR/AR locale JSON files.

### 2. Learner-Facing Cleanup & Scientific Honesty
- **`src/i18n/locales/{fr,ar}/common.json`**: Removed `GLB`, `JSON`, `Vite`, `PWA`, `Tauri Windows`, `frontend`, mesh/procedural/cache/index jargon across UI, explorer, and settings copy.
- **`src/i18n/locales/{fr,ar}/anatomy.json`**: Rewrote **10** creature profile texts (`human`, `frog`, `cow`, `horse`, `cat` × FR/AR), stripped all raw enum suffixes (`ct-reconstructed`, `veterinary-verified`, `educational-schematic`, `Statut de précision :`, `حالة الدقة:`), removed 3D source/tool/triangle-count references, and rewrote **9** key veterinary structure descriptions.
- **`src/i18n/locales/fr/human_anatomy.json`**: Stripped **156** `(modèle Z-Anatomy)` tags cleanly (`ar/human_anatomy.json` verified at **0** leaks).
- **`src/i18n/locales/{fr,ar}/*_learning.json` (14 files)**: Cleaned **65+** leaked fields and upgraded lesson references from `60/210` to **`210/210` (100%)** in both FR and AR using verified textbooks and official nomenclatures (replacing raw `'z-anatomy'`, `'bodyparts3d'`, `'Anatomia Atlas'` strings in Human).
- **`src/components/SettingsView.tsx`**: Localized hardcoded English validation badges (`PASS`/`FAIL`, `Creatures`, `Structures`, `Assets`, `Errors`, `Warnings`).

### 3. Deep Flagship Lesson Rewrites (12 Lessons × 2 Languages = 24 Entries)
- **Human**: `human-beg-cardiorespiratory`, `human-int-heart-chambers`, `human-adv-cardiac-valves`, `human-beg-digestive-urinary`.
- **Salmon**: `salmon-beg-gills`, `salmon-beg-heart`, `salmon-int-single-circulation`, `salmon-adv-countercurrent-gills`.
- **Dog**: `dog-beg-heart`, `dog-beg-lungs`, `dog-beg-digestion`, `dog-int-heart-vessels`.

### 4. Reusable Knowledge Base Created
- **11 educational skills** added under `PROJECT_SKILLS/EDUCATIONAL_CONTENT/` (`09_academic_anatomy_writing.md` – `19_scientific_microcopy_and_ui_writing.md`), avoiding collision with existing `PROJECT_SKILLS/09_`–`19_`.
- **10 memory docs** added under `PROJECT_MEMORY/EDUCATIONAL_CONTENT/` (`ACADEMIC_WRITING_STANDARD.md`, `EDUCATIONAL_STORYTELLING_FRAMEWORK.md`, `LEARNER_FACING_TEXT_POLICY.md`, `CURRICULUM_MAP.md`, `CROSS_SYSTEM_RELATIONSHIPS.md`, `ANATOMICAL_TERMINOLOGY_STANDARD.md`, `SCIENTIFIC_REFERENCES_POLICY.md`, `CONTENT_QUALITY_AUDIT.md`, `LOCALIZATION_QUALITY_AUDIT.md`, `EDUCATIONAL_IMPROVEMENT_LOG.md`).

### 5. Session 11 Completion Pass — Full Curriculum Rewriting & Quiz Feedback (2026-12-20)
- **All 210 / 210 lessons in both FR & AR (420 entries)** rewritten/enriched with cohesive scientific storytelling, species specificity, and 3-level continuity: Cow (`844/551` avg chars), Horse (`761/417`), Cat (`644/357`), Human (`682/336`, 4 flagship preserved), Dog (`614/288`, 4 flagship preserved), Salmon (`589/286`, 4 flagship preserved), Frog (`572/217`).
- **90 / 90 missing quiz `genericWrongFeedback` entries completed** in both FR and AR (Cow `+20`, Horse `+19`, Dog `+18`, Salmon `+18`, Cat `+15`) → **`216/216` (100%) complete**, with terse `correctFeedback` enriched and 100% FR/AR ID parity.
- **23 additional subtle source/scan strings removed** across `fr/ar/anatomy.json`, `fr/ar/horse_learning.json`, `fr/ar/cat_learning.json`, `fr/ar/dog_learning.json`, and `ar/education.json`; 5 FR/AR proofread edits fixed (`ressort articulé`, `capillaires mammaires`, `épuration sanguine`, `يربط هذا الدرس`, `triade fonctionnelle`).
- **Remaining**: Optional AR prose expansion on Frog (`0.38`) and Dog/Salmon/Human (`0.47–0.49`), distractor-level audit across 216 quizzes, individual non-leaked structure descriptions, and restoration of 4 pre-existing Human asset/source paths missing from the Dec 20 container snapshot.
