# Human Integrity Repairs & Reconciliation (Sessions 17–18)

*Verified on 2026-12-20 (Session 18 forensic audit).*

## 1. Reconciliation of the 153 Original `MISSING_MESH_IDENTIFIER` Errors
The 153 errors reported by `validateAnatomyContent()` in Settings corresponded **1-to-1** with all **153 entries in `HUMAN_MACRO_SPECS`** (`src/anatomy/humanMacroSpecs.ts`), all of which previously carried `meshIdentifiers: []`:

| Category | Count | Role in Hierarchy | Runtime Support Mechanism |
|---|---:|---|---|
| Top-level Beginner macro groups (`parentId === undefined`) | **34** | Regional/functional entry points across all 13 Human subsystems (`human-skin-macro`, `human-skel-skull-macro`, …, `human-repro-female-macro`) | Validated ancestor coverage from mapped Z-Anatomy descendants or procedural children (`0` zero-descendant groups; min `1` on `human-skel-pelvis-macro`, max `394` on `human-cv-vessels-macro`) |
| Intermediate / anatomical parent groups (`parentId !== undefined`) | **109** | Mid-level clinical groupings (`human-skel-cranium`, `human-cv-aortic-valve`, `human-skel-cervical-spine`, etc.) | Validated ancestor coverage from mapped Z-Anatomy GLB leaf descendants (`0` zero-descendant groups) |
| Procedural supplement leaf structures | **10** | Integumentary (`human-skin-body`, `human-skin-nails`, `human-skin-hair`, `human-skin-layers`) & female reproductive (`human-org-uterus`, `human-org-cervix`, `human-org-vagina`, `human-org-uterine-tubes`, `human-org-ovaries`, `human-org-vulva`) | Direct 1-to-1 `meshIdentifiers: [id]` matching meshes built by `src/viewer/humanSupplementBuilder.ts` and enumerated in `HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS` |
| **Total reconciled** | **153** | `34 + 109 + 10 = 153` | **100% covered** (`1,643 / 1,643` Z-Anatomy leaf `rawNames` also verified directly inside `public/models/human/*.glb`) |

## 2. Resolution of the "28 Vertebrae" Discrepancy (`22 + 6 = 28`)
Session 17 changed `parentId` (and `region` where needed) on **28** entries in `src/anatomy/humanZaCatalogData.json`. Calling all 28 "vertebrae" was inaccurate; the exact breakdown is **22 vertebrae + 6 heart-valve leaflets = 28**:

### Vertebrae Reparented (22) + Existing Spinal Siblings (4) = 26 Mapped Bones
- **Cervical (`5` reparented + `2` existing = `7` total under `human-skel-cervical-spine`, `region: 'head-neck'`)**:
  - Existing: `human-za-atlas-c1` (`Atlas (C1)`), `human-za-axis-c2` (`Axis (C2)`)
  - Reparented from `human-skel-cranium`: `human-za-vertebra-c3` .. `human-za-vertebra-c7` (`Vertebra C3` .. `Vertebra C7`)
- **Thoracic (`12` reparented under `human-skel-thoracic-spine`, `region: 'trunk-axial'`)**:
  - Reparented from `human-skel-cranium` (`head-neck`): `human-za-vertebra-t1` .. `human-za-vertebra-t12` (`Vertebra T1` .. `Vertebra T12`)
- **Lumbar (`5` reparented under `human-skel-lumbar-spine`, `region: 'trunk-axial'`)**:
  - Reparented from `human-skel-cranium` (`head-neck`): `human-za-vertebra-l1` .. `human-za-vertebra-l5` (`Vertebra L1` .. `Vertebra L5`)
- **Sacral/Coccygeal (`2` existing under `human-skel-sacrum-coccyx`, `region: 'trunk-axial'`)**:
  - `human-za-sacrum` (`Sacrum`), `human-za-coccyx` (`Coccyx`)
- Verified via `resolveStructureForLevel`: all `26` resolve to `'human-skel-spine-macro'` (Beginner), their respective regional spine segment (Intermediate), and themselves (Advanced).

### Heart-Valve Leaflets Reparented (6) + Existing Pulmonary (3) = 9 Mapped Leaflets
- **Tricuspid (`human-cv-tricuspid-valve`, `cardiorespiratory`, `2` reparented from `human-cv-visceral-trunk-vessels` / `trunk-axial`)**:
  - `human-za-inferior-leaflet-of-right-atrioventricular-valve` (`Inferior leaflet of right atrioventricular valve`)
  - `human-za-septal-leaflet-of-right-atrioventricular-valve` (`Septal leaflet of right atrioventricular valve`)
  - *(Note: `cardiovascular.glb` contains no separate anterior tricuspid leaflet mesh.)*
- **Mitral (`human-cv-mitral-valve`, `cardiorespiratory`, `1` reparented from `human-cv-visceral-trunk-vessels` / `trunk-axial`)**:
  - `human-za-posterior-leaflet-of-left-atrioventricular-valve` (`Posterior leaflet of left atrioventricular valve`)
  - *(Note: `cardiovascular.glb` contains no separate anterior mitral leaflet mesh.)*
- **Aortic (`human-cv-aortic-valve`, `cardiorespiratory`, `3` reparented from `human-cv-coronary-system`)**:
  - `human-za-left-coronary-leaflet` (`Left coronary leaflet`)
  - `human-za-right-coronary-leaflet` (`Right coronary leaflet`)
  - `human-za-non-coronary-leaflet` (`Non-coronary leaflet`)
- **Pulmonary (`human-cv-pulmonary-valve`, `cardiorespiratory`, `3` already correctly parented)**:
  - `human-za-anterior-semilunar-leaflet-of-pulmonary-valve`
  - `human-za-left-semilunar-leaflet-of-pulmonary-valve`
  - `human-za-right-semilunar-leaflet-of-pulmonary-valve`
- Verified via `resolveStructureForLevel`: all `9` resolve to `'human-cv-heart-macro'` (Beginner), their respective valve parent (Intermediate), and themselves (Advanced).

## 3. Procedural Supplement Verification & Session 18 `human-skin-layers` Fix
- Session 18 caught a Session 17 masking defect on `human-skin-layers`: it had `meshIdentifiers: ['human-skin-body']` with no dedicated Three.js mesh in `src/viewer/humanSupplementBuilder.ts`.
- **Fixed**: Added a schematic 3-layer histological cross-section plaque (`hypodermisSlab` `#E6C26E`, `dermisSlab` `#CD7F78`, `epidermisSlab` `#D9A789`) on the right lateral thigh (`x ∈ [0.164, 0.180]`, `y ∈ [0.634, 0.686]`, `z ∈ [-0.005, 0.037]`) tagged `'human-skin-layers'`, and updated `humanMacroSpecs.ts` to `meshIdentifiers: ['human-skin-layers']`.
- All **10** `HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS` entries verified via Three.js traversal (`buildHumanSkinSupplement` + `buildHumanFemaleReproductiveSupplement`):
  - Neutral skin (`4`): `human-skin-body` (19 meshes), `human-skin-nails` (10), `human-skin-hair` (3), `human-skin-layers` (3).
  - Female reproductive (`6`, `sexVariant: 'female'`): `human-org-uterus` (1), `human-org-cervix` (1), `human-org-vagina` (1), `human-org-vulva` (1), `human-org-uterine-tubes` (2), `human-org-ovaries` (2).

## 4. Validator Hardening & Parity (`contentValidator.ts` & `scripts/validate-content.mjs`)
- Exported pure `validateStructureGraph()` in `src/services/contentValidator.ts` with strict graph rules:
  - Enforces unique IDs, known species, valid same-species `parentId`, cycle detection (`CIRCULAR_PARENT_ID`), `CROSS_SPECIES_PARENT`, non-empty `visibleInLevels`, non-blank `meshIdentifiers`, direct `meshIdentifiers` on all non-human species (`590/590`), exact `HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS` 1-to-1 allowlist (`INVALID_PROCEDURAL_MAPPING`), and strictly upward same-species cycle-free descendant coverage for empty-mesh Human parent/macro groups (`directChildrenCount > 0`).
- Upgraded `scripts/validate-content.mjs` with matching graph/cycle/cross-species/procedural-builder checks plus direct binary GLB JSON header verification (`1,643/1,643` Z-Anatomy leaf `rawNames` verified present in `public/models/human/*.glb`).
- Adversarial negative tests confirmed all 6 failure classes trigger errors instead of false positives.
