# Anatomical Terminology Standard

*Authoritative multilingual terminology reference for learner-facing French (LTR), Arabic (RTL), and official Latin nomenclature across Anatomia Atlas.*

## 1. Naming Rules by Learning Level
- **Beginner**: Plain, accessible anatomical term in French or Arabic first; avoid intimidating Latin parentheticals unless essential.
- **Intermediate**: Standard academic French/Arabic term paired with key structural or regional qualifiers (e.g., *ventricule gauche*, *البُطين الأيسر*).
- **Advanced**: Academic French/Arabic term paired with international Latin nomenclature where standard (`Terminologia Anatomica` for *Homo sapiens*; `Nomina Anatomica Veterinaria` for domestic mammals).

## 2. Core System Terminology Table

| System | French (LTR) | Arabic (RTL) | Latin / Standard |
| --- | --- | --- | --- |
| Skeleton | Système squelettique | الجهاز الهيكلي | *Systema skeletale* |
| Muscles | Système musculaire | الجهاز العضلي | *Systema musculare* |
| Cardiovascular | Appareil cardiovasculaire | الجهاز القلبي الوعائي | *Systema cardiovasculare* |
| Respiratory | Appareil respiratoire | الجهاز التنفسي | *Systema respiratorium* |
| Digestive | Appareil digestif | الجهاز الهضمي | *Systema digestorium* |
| Urinary | Appareil urinaire | الجهاز البولي | *Systema urinarium* |
| Nervous | Système nerveux | الجهاز العصبي | *Systema nervosum* |
| Integument | Tégument / peau | الجهاز الغلافي / الجلد | *Integumentum commune* |
| Reproductive | Appareil reproducteur | الجهاز التناسلي | *Systema genitale* |

## 3. High-Frequency Anatomical Structures

| French | Arabic | Latin | Note |
| --- | --- | --- | --- |
| Cœur | القلب | *Cor* | Avoid generic "pompe" in Advanced prose |
| Oreillette / Atrium | الأذين | *Atrium* | Prefer *atrium* in Advanced human anatomy |
| Ventricule | البطين | *Ventriculus* | Specify *gauche/droit* (الأيسر/الأيمن) |
| Aorte | الشريان الأبهر | *Aorta* | Primary systemic elastic artery |
| Poumons | الرئتان | *Pulmones* | Distinguish paired mammal lungs vs gill lamellae |
| Branchies | الخياشيم | *Branchiae* | *Salmo salar* gas exchange organ |
| Rumen / panse | الكرش | *Rumen* | *Bos taurus* forestomach fermentation chamber |
| Cæcum | الأعور | *Caecum* | Expanded hindgut fermenter in *Equus caballus* |
| Nœud lymphatique | العقدة اللمفاوية | *Nodus lymphaticus* | Scientific *nœud* allowed by audit script |
| Nœud sinusal | العقدة الجيبية | *Nodus sinuatrialis* | Cardiac pacemaker — never flagged as graph node |

## 4. RTL & Bidirectional Handling
- Wrap Latin binomial names (e.g., *Homo sapiens*, *Bos taurus*) and Latin terms with directional isolation (`dir="ltr"` / `<bdi>`) inside Arabic paragraphs so parentheses and punctuation never reorder.
- Keep Arabic spelling consistent across `common.json`, `anatomy.json`, `human_anatomy.json`, and `*_learning.json`: use modern standard scientific Arabic (e.g., *القصبة الهوائية* / *الشُعَيبات*, *الحجاب الحاجز*, *العمود الفقري*).
- Never translate anatomical proper nouns or standard abbreviations mechanically, and never leave raw English enum slugs (`ct-reconstructed`, `veterinary-verified`, `educational-schematic`) in learner-facing text.

## 5. Related Documents
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/ACADEMIC_WRITING_STANDARD.md`
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/LOCALIZATION_QUALITY_AUDIT.md`
- `PROJECT_SKILLS/EDUCATIONAL_CONTENT/13_french_arabic_anatomical_localization.md`
