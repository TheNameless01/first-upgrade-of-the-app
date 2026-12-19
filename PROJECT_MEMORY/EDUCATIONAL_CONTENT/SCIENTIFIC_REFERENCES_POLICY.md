# Scientific References Policy

*Authoritative policy governing academic citations in learner-facing Anatomia Atlas content.*

## 1. Zero-Fabrication Rule
- **Never invent** DOIs, page numbers, publication years, ISBNs, journal articles, edition numbers, or author names.
- Cite authoritative textbooks, official anatomical nomenclatures, and verified comparative anatomy works at the **title + author + publisher/body** level unless a specific edition or DOI has been directly verified in the session.

## 2. Separation from Technical Provenance
- **Developer/asset provenance** (3D repository names, GLB formats, Draco/Meshopt compression, triangle counts, model licenses, `z-anatomy`, `bodyparts3d`, `OVCanatomy`, `Visible Heart Lab`, `ct-reconstructed`) belongs strictly in `src/anatomy/manifest.ts`, `PROJECT_MEMORY/05_ASSET_PROVENANCE.md`, and developer documentation.
- **Learner-facing references** (`lessons[*].references` in `src/i18n/locales/{fr,ar}/*_learning.json`) must list genuine **anatomical and veterinary textbooks or official nomenclature standards** only.

## 3. Approved Canonical Reference Set (Used in Current Dataset)

| Taxon / Species | Approved Learner-Facing References |
| --- | --- |
| **Human** (*Homo sapiens*) | `FIPAT — Terminologia Anatomica (International Anatomical Terminology)`; `Standring, S. — Gray’s Anatomy: The Anatomical Basis of Clinical Practice (Elsevier)`; `Marieb, E. N. & Hoehn, K. — Anatomie et physiologie humaines (Pearson)` |
| **Dog** (*Canis lupus familiaris*) | `Evans, H. E. & de Lahunta, A. — Miller’s Anatomy of the Dog (Elsevier)`; `Barone, R. — Anatomie comparée des mammifères domestiques (Vigot)`; `Nomina Anatomica Veterinaria (ICVGAN)` |
| **Cat** (*Felis catus*) | `Dyce, K. M., Sack, W. O. & Wensing, C. J. G. — Textbook of Veterinary Anatomy (Elsevier)`; `Barone, R. — Anatomie comparée des mammifères domestiques (Vigot)`; `Nomina Anatomica Veterinaria (ICVGAN)` |
| **Cow** (*Bos taurus*) | `Barone, R. — Anatomie comparée des mammifères domestiques (Vigot)`; `König, H. E. & Liebich, H.-G. — Veterinary Anatomy of Domestic Mammals (Thieme)`; `Nomina Anatomica Veterinaria (ICVGAN)` |
| **Horse** (*Equus caballus*) | `Barone, R. — Anatomie comparée des mammifères domestiques (Vigot)`; `Dyce, K. M., Sack, W. O. & Wensing, C. J. G. — Textbook of Veterinary Anatomy (Elsevier)`; `Nomina Anatomica Veterinaria (ICVGAN)` |
| **Salmon** (*Salmo salar*) | `Kardong, K. V. — Vertebrates: Comparative Anatomy, Function, Evolution (McGraw-Hill)`; `Bone, Q. & Moore, R. H. — Biology of Fishes (Taylor & Francis)`; `Helfman, G. S. et al. — The Diversity of Fishes (Wiley-Blackwell)` |
| **Frog** (*Rana temporaria*) | Retains existing 11 FR / 10 AR unique verified references including `Kardong — Vertebrates: Comparative Anatomy, Function, Evolution`, `Duellman & Trueb — Biology of Amphibians`, and `Porro & Richards — Anuran Locomotor Anatomy` |

## 4. Current Coverage
- **210 / 210 lessons (100%)** in **both French and Arabic** now carry genuine academic references (up from `60 / 210` prior to Session 11, where only `human` had raw source labels and `frog` had textbook citations).

## 5. Related Documents
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/LEARNER_FACING_TEXT_POLICY.md`
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/CONTENT_QUALITY_AUDIT.md`
- `PROJECT_SKILLS/EDUCATIONAL_CONTENT/12_scientific_reference_and_fact_checking.md`
