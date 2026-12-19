# Creature Catalog and Anatomical Coverage

## 7. Human — *Homo sapiens* (`human`)
- **Common Names**: FR: Être humain | AR: الإنسان
- **Plate Image**: `src/assets/images/human_anatomy_plate_1797676140197.jpg` (static ES import `humanPlate` in `src/creatures/registry.ts`).
- **Model Source**: 7 Draco-compressed Z-Anatomy GLB modules (`public/models/human/{skeletal,joints,muscular,cardiovascular,lymphatic,nervous,visceral}.glb`, 19 MB, 2,827 raw mesh nodes, 0 unmapped) + procedural skin and female reproductive supplements (`src/viewer/humanSupplementBuilder.ts`, `educational-schematic`).
- **Sub-Systems (13)**: `skeletal` (156), `joints` (204), `muscular` (321), `cardiovascular` (420), `lymphatic` (104), `nervous` (285), `sensory` (35), `respiratory` (45), `digestive` (50), `urinary` (5), `endocrine` (9), `reproductive` (9 male GLB + procedural female supplements), `integumentary` (procedural supplement).
- **Learning Levels**: Beginner (**34** macro units, omits `joints`/`lymphatic` on initial load and fetches on demand when picked), Intermediate (**118** subdivided structures, loads all 7 GLBs), Advanced (**1,653** individually selectable nodes = 10 procedural/supplemental + 1,643 canonical Z-Anatomy entries).
- **Educational Content**: **30** progressive lessons (**10/10/10**) and **36** distinct adaptive quizzes (**12/12/12**) across all 10 interactive formats with 100% FR/AR parity.
- **Interactive Controls**: Male/Female variant toggle, 13-subsystem filter, 3 clipping planes (`sagittal`, `coronal`, `axial`) with wireframe cut-plane guide and clipping-aware raycasting.


## 1. Domestic Dog — *Canis lupus familiaris* (`dog`)
- **Common Names**: FR: Chien domestique | AR: الكلب المنزلي
- **Model Source**: Meshopt-compressed CT/scan GLBs from `Ketbome/vet-atlas` (`public/models/dog/*.glb`, 9.1 MB total).
- **Skeleton**: 115 meshes (cranium, mandible, hyoid, atlas, axis, C3–C7, T1–T13, L1–L7, sacrum, caudal, ribs, manubrium, sternum, scapulae, forelimbs, os coxae, os penis, hindlimbs).
- **Muscles**: 115 meshes across 47 muscles with `_FIBRE` striations.
- **Internal Organs**: 24 meshes (brain cerebrum/cerebellum/brainstem, heart, great vessels, lungs, trachea, thyroid, esophagus, liver, stomach, pancreas, spleen, small/large intestine, kidneys, urinary bladder, prostate). Dog lungs naturally leave **43% LEFT, 8% RIGHT, 63% FRONT, 73% BOTTOM** of the heart exposed.
- **External Body**: 5 meshes (skin, claws L/R, eyes L/R).
- **Hierarchy & Levels**: 132 total nodes — **15 Beginner / 43 Intermediate / 102 Advanced**.
- **Missing / Limitations**: No circulatory peripheral vessels, peripheral nerves, or female reproductive tract; non-commercial clauses apply to select skeletal parts.
- **Asset Quality**: High (CT/scan-derived, veterinary-verified registration).
- **Educational Content & Localization**: **30 ordered adaptive lessons** (10 Beg / 10 Int / 10 Adv) + **30 multi-format adaptive questions** (10/10/10 across all 10 formats incl. separate `aorta`/`venae-cavae`/`pulmonary-trunk`/`pulmonary-veins`, `os-penis`, `prostate`, Cornell MRI brain, GDV scenario, `species-compare`, `short-answer`). **100% FR & AR JSON parity** (`anatomy.json` + `dog_learning.json`, 0 errors).
- **Verification Status**: Compiles, lints, and passes `validate-content.mjs` (**0 errors**) + curriculum audit (**0 errors**). Live browser visual inspection pending in external browser.

## 2. Atlantic Salmon — *Salmo salar* (`salmon`)
- **Common Names**: FR: Saumon atlantique | AR: السلمون الأطلسي
- **Model Source**: Procedural morphometric TypeScript builder (`salmonBuilder.ts` + lazy `salmonAdvancedBuilder.ts`).
- **Skeleton**: Neurocranium, jaws, gill arches, trunk & caudal spine, ribs, pterygiophores, pectoral & pelvic girdles, fin rays.
- **Muscles**: Epaxial, hypaxial, caudal musculature, head muscles, aerobic red lateral muscle (Advanced LOD).
- **Internal Organs**: Brain, spinal cord, otoliths (Advanced), gills, heart, swim bladder, liver, gallbladder, stomach, intestine, spleen, kidney, gonads (Advanced).
- **External Body**: Lofted scale-textured head/body skin, eyes, lateral line canal (Advanced), median & paired rayed fins.
- **Hierarchy & Levels**: 39 total nodes — **10 Beginner / 22 Intermediate / 33 Advanced**.
- **Asset Quality**: Good educational-schematic procedural geometry (honestly marked `educational-schematic`).
- **Educational Content & Localization**: **30 ordered adaptive lessons** (10 Beg / 10 Int / 10 Adv) + **30 multi-format adaptive questions** (10/10/10 across all 10 formats incl. gills & countercurrent exchange, 2-chambered heart, physostome swim bladder, W-myomeres, red lateral aerobic muscle, otoliths, lateral line, adipose fin, countershading, `species-compare`, `short-answer`). **100% FR & AR JSON parity** (`anatomy.json` + `salmon_learning.json`, 0 errors).
- **Verification Status**: Compiles, lints, and passes `validate-content.mjs` (**0 errors**) + curriculum audit (**0 errors**). Live browser visual inspection pending in external browser.

## 3. Domestic Cat — *Felis catus* (`cat`) — *Integrated, Heart Occlusion Fixed & Adaptive Learning Upgraded*
- **Common Names**: FR: Chat domestique | AR: القط المنزلي
- **Model Source**: Species-specific Meshopt GLBs downloaded from `Ketbome/vet-atlas` (`public/models/cat/*.glb`, 7.9 MiB total, 269 meshes).
- **Hierarchy & Levels**: 134 total nodes (38 skeleton, 71 muscles, 21 organs, 4 skin; 106 mesh-mapped leaves + 28 parent groups) — **17 Beginner / 39 Intermediate / 106 Advanced** (Session 3 elevated `cat-org-stomach` to Beginner and `cat-musc-diaphragm` to Intermediate).
- **Educational Content & Localization**: 6-step guided tour (`GUIDED_TOURS.cat`), **30 ordered adaptive learning-path modules** (10 Beg / 10 Int / 10 Adv), **30 multi-format adaptive questions** (10/10/10 across all 10 types incl. `species-compare` & `short-answer`). **100% FR & AR JSON parity** (`anatomy.json` + `cat_learning.json`, 0 missing entries, 0 bad IDs).

### Complete Cat Anatomical Completeness Audit (Verified Against `cat_visceral.py` & GLB Meshes)

| System | Structure | 3D Geometry Status | Provenance / Accuracy | Notes / Limitations |
|---|---|---|---|---|
| **Cardiovascular** | Heart (`cat_visceral_heart`) | **Real geometry, FIXED visibility** (5,002 verts / 10,000 tris) | Illustrative landmark-modeled (T4–T5 base to 6th costal cartilage left of midline) | Was **100% laterally occluded** by opaque lungs (`0% L/R/Back/Top, 3% Front, 7% Bottom`). Now exposed via default **Cardiac Window** translucent lungs + toggle + raycast click-through + lesson/quiz lung ghosting. |
| Cardiovascular | Atria, ventricles, cardiac valves | **Missing geometry** | — | Heart is a single exterior mesh; no internal chambers or valves. |
| Cardiovascular | Great vessels (`cat_visceral_great-vessels`) | **Real geometry, mixed provenance** | Mixed: CT abdominal (`Object_15`) + illustrative thoracic arch/brachiocephalic/subclavian/caudal vena cava | Updated `accuracyStatus` to `'educational-schematic'`. Single merged mesh; aorta, venae cavae, and pulmonary vessels are not separately selectable. |
| Cardiovascular | Pulmonary trunk / pulmonary veins / peripheral vessels | **Missing geometry** | — | Documented limitation. |
| **Respiratory** | Lungs L/R (`cat_visceral_lungs_L/R`) | **Real geometry** | Illustrative landmark-modeled | Lack a wide feline cardiac notch; rendered translucent (`0.24`/`0.22`) by default when Cardiac Window is active so heart stays visible. Still independently selectable. |
| Respiratory | Trachea + principal bronchi (`cat_visceral_trachea`) | **Real geometry** | Illustrative landmark-modeled | Principal bronchi merged into trachea mesh; no separate bronchi meshes. |
| Respiratory | Diaphragm (`cat_muscular_diaphragm`) | **Real geometry** (`muscular.glb`) | Écorché muscle mesh | Elevated to `['intermediate', 'advanced']` in Session 3. |
| Respiratory | Nasal cavity, pharynx, larynx, separate bronchi | **Missing geometry** | — | Documented limitation. |
| **Digestive** | Liver (`cat_visceral_liver`) | **Real geometry** | CT-segmented (`pixelbeaker`, CC BY 4.0) | Gallbladder is merged inside liver mesh (not separate). |
| Digestive | Stomach (`cat_visceral_stomach`) | **Real geometry** | CT-segmented (`pixelbeaker`) | Elevated to `['beginner', 'intermediate', 'advanced']`. |
| Digestive | Pancreas (`cat_visceral_pancreas`) | **Real geometry** | Mixed: body + left lobe CT; right lobe illustrative | Upstream label swap corrected. |
| Digestive | Small intestine (`cat_visceral_small-intestine`) | **Real geometry** | CT-segmented (`pixelbeaker`) | — |
| Digestive | Large intestine + rectum (`cat_visceral_large-intestine`) | **Real geometry** | Mixed: colon CT; rectum illustrative | Rectum merged into large intestine mesh; cecum not separate. |
| Digestive | Esophagus (`cat_visceral_esophagus`) | **Real geometry** | Illustrative landmark-modeled | — |
| Digestive | Oral cavity, tongue, separate gallbladder, cecum, separate rectum | **Missing geometry** | — | Documented limitation. |
| **Urinary** | Kidneys L/R | **Real geometry** | CT-segmented (`pixelbeaker`) | — |
| Urinary | Urinary bladder + urethra | **Real geometry** | Bladder CT; urethra illustrative & merged | Urethra not separately selectable. |
| Urinary | Ureters, separate urethra | **Missing geometry** | — | Documented limitation. |
| **Other Organs** | Spleen | **Real geometry** | CT-segmented (`pixelbeaker`) | Upstream label swap corrected. |
| Other Organs | Thyroid lobes L/R | **Real geometry** | Illustrative landmark-modeled | — |
| Other Organs | Prostate | **Real geometry** | Illustrative landmark-modeled | Male reference only. |
| Other Organs | Cerebrum, cerebellum, brainstem | **Real geometry** | MRI population template (Cornell, Johnson et al. 2019, CC0 1.0) | — |
| Other Organs | Adrenal glands, ovaries/uterus/testes | **Missing geometry** | — | Documented limitation. |
| **Skeleton** | 114 meshes (85 stems): skull, mandible, hyoid, vestigial clavicles, spine C1–Cd17, ribs 1–13, S1–S8, limbs | **Real geometry** | Mixed: RISD scans (skull/mandible), *Feline Skeleton Dec* (CC BY 4.0), illustrative hyoid/clavicles | No os penis. |
| **Muscular** | 129 meshes (65 stems) with `_FIBRE` striations | **Real geometry** | *Feline Ecorche Dec* (CC BY 4.0, after Goldfinger) | Includes `caudofemoralis`, `brachioradialis`, `soleus`, `diaphragm`, etc. Minor deep muscles absent upstream. |
| **External** | 5 meshes: skin, retractable claws L/R, eyes L/R | **Real geometry** | *Cat Model* by Lova Dahn (CC BY 4.0), TPS-warped | No whisker geometry. |

- **Verification Status**: Automated checks ALL passed (0 integrity errors, 0 cat validator errors, 269/269 meshes mapped, 30 lessons / 30 quizzes, `tsc --noEmit` pass, `vite build` pass). Live browser WebGL screenshot QA pending (no headless browser binary in container).

## 4. Domestic Cow — *Bos taurus* (`cow`) — *Integrated & Verified (Session 4)*
- **Common Names**: FR: Vache domestique | AR: البقرة الأهلية
- **Model Source**: Species-specific Meshopt GLBs from `Ketbome/vet-atlas` (`public/models/cow/*.glb`, 6.7 MB total, 218 meshes, CC BY 4.0 / CC BY-SA 4.0).
- **Hierarchy & Levels**: 104 total nodes — **22 Beginner / 52 Intermediate / 86 Advanced**.
- **Educational Content & Localization**: 7-step guided tour (`GUIDED_TOURS.cow`), **30 ordered adaptive lessons** (10/10/10), **30 multi-format adaptive questions** (10/10/10 across all 10 types). **100% FR & AR JSON parity** (`cow_learning.json` + `anatomy.json`, 0 errors).

| System | Structure | 3D Geometry Status | Provenance / Accuracy | Notes / Limitations |
|---|---|---|---|---|
| **Cardiovascular** | Heart (`cow_visceral_heart`) | **Real scan, FIXED visibility** (29,952 tris) | Visible Heart Lab (UMN, CC BY 4.0) | Was 100% occluded (`0%` all 6 sides) by opaque lungs; exposed via default **Cardiac Window**. Single exterior mesh (no internal valves). |
| **Digestive (Ruminant)** | **Rumen** (40k tris), **Reticulum** (12k tris), **Omasum** (10k tris), **Abomasum** (10k tris) | **Real 4-compartment scans** | OVCanatomy, Univ. of Guelph (CC BY 4.0) | Directly visible in all 3 levels as top-level organs (`rumen` L64%/R36%, `reticulum` L33%, `omasum` R65%, `abomasum` R86%). |
| **Other Viscera** | Brain, lungs, trachea, esophagus, liver, pancreas, spleen, small/large intestine, kidneys, bladder, uterus, ovaries L/R, thyroid | **Real geometry (illustrative)** | Vet Atlas landmark placement (CC BY-SA 4.0) | No gallbladder separate mesh; no ureters. |
| **Skeleton** | 102 meshes: young cow photogrammetry, fused ox metacarpus (III+IV), elk carpals (same ruminant formula) | **Real geometry** | Huis van Hilde / PRINMA / Wesleyan (CC BY-SA 4.0 / CC BY 4.0) | Ribs 1–3/10–13, sternum 6–7/xiphoid, Cd3–18 modeled upstream. |
| **Muscular** | 85 meshes (34 groups incl. diaphragm) | **Procedural illustrative** | Vet Atlas bovine adaptation (CC BY-SA 4.0) | `biceps femoris` & `gluteus superficialis` separate upstream rather than fused gluteobiceps. |
| **External** | 6 meshes: dairy cow skin, udder, horns L/R, hooves L/R | **Real geometry** | Thunk3D scan (CC BY 4.0) | Right horn mirrored; hoof claws unsplit upstream (no interdigital cleft/dewclaws). |

## 5. Domestic Horse — *Equus caballus* (`horse`) — *Integrated & Verified (Session 4)*
- **Common Names**: FR: Cheval domestique | AR: الحصان
- **Model Source**: Species-specific Meshopt GLBs from `Ketbome/vet-atlas` (`public/models/horse/*.glb`, 5.2 MB total, 249 meshes, CC BY 4.0 / CC BY-SA 4.0).
- **Hierarchy & Levels**: 107 total nodes (38 skeleton, 44 muscles, 22 organs, 3 skin) — **18 Beginner / 53 Intermediate / 90 Advanced**.
- **Educational Content & Localization**: 7-step guided tour (`GUIDED_TOURS.horse`), **30 ordered adaptive lessons** (10/10/10), **30 multi-format adaptive questions** (10/10/10 across all 10 types). **100% FR & AR JSON parity** (`horse_learning.json` + `anatomy.json`, 0 errors).

| System | Structure | 3D Geometry Status | Provenance / Accuracy | Notes / Limitations |
|---|---|---|---|---|
| **Cardiovascular** | Heart (`horse_visceral_heart`) | **Real scan, FIXED visibility** (30,000 tris) | UNSA-VF plastinated heart (CC BY 4.0) | Was `12% L / 0% R` exposed by opaque lungs; exposed via default **Cardiac Window**. Single exterior mesh (no internal valves). |
| **Digestive (Hindgut)** | **Simple stomach** (12k tris), **Large colon** (39,750 tris), **Cecum** (12k tris), **Small colon** (4,384 tris) | **Mixed real scans + illustrative** | shiftstudio stomach (CC BY 4.0), OVCanatomy large colon (CC BY 4.0), Vet Atlas illustrative cecum & small colon | Clearly distinguishes hindgut fermentation from bovine 4-compartment stomach. Horse lacks gallbladder. |
| **Other Viscera** | Brain (cerebrum/cerebellum/brainstem), lungs, trachea, esophagus, liver, pancreas, spleen, small intestine, kidneys, bladder, uterus, ovaries L/R, thyroid | **Real geometry (illustrative)** | Vet Atlas landmark placement (CC BY-SA 4.0) | — |
| **Skeleton** | 119 meshes: CT skull/mandible, 18 thoracic & 6 lumbar vertebrae, ribs 1–18, single-toed **Mc/Mt III cannon bones** & P1–P3 | **Mixed CT + sculpted** | Edinburgh Royal (Dick) CT skull + Diego Luján García sculpt (CC BY 4.0) | Clear contrast with bovine fused III+IV cannon bones. |
| **Muscular & Stay Apparatus** | 99 meshes incl. `interosseus-medius` (suspensory ligament), `check-ligaments`, SDFT/DDFT (thoracic/pelvic), `peroneus-tertius`, diaphragm | **Procedural illustrative** | Vet Atlas equine musculature (CC BY-SA 4.0) | Covers passive stay apparatus & reciprocal stifle–hock apparatus. |
| **External** | 7 meshes: body skin, 4 single-toed hooves, eyes L/R | **Real geometry** | Lova Dahn Friesian equine model (CC BY 4.0) | Clean ~1.60 m withers silhouette. |

## 6. Common Frog — *Rana temporaria* (`frog`) — *Sculpted Organic Replacement & Verified (Session 7)*
- **Common Names**: FR: Grenouille rousse | AR: الضفدع الشائع
- **Model Source**: Sculpted multi-module procedural TypeScript builder (`src/viewer/frogSculpt.ts`, `frogLandmarks.ts`, `frogSkeleton.ts`, `frogMuscles.ts`, `frogOrgans.ts`, `frogBuilder.ts`, `format: 'procedural-ts'`, `accuracyStatus: 'educational-schematic'`), proportions inspired by `majidmanzarpour/threejs-procedural-animals` (`-Z` forward / `-X` left / `+Y` up frame, `S = 6.5x`).
- **Geometry & Material Stats**: **95 continuous sculpted meshes** (down from 257 primitive parts), **62 unique leaf `structureId`s** (0 missing, 0 extra), `63,300` (`low`) / `77,736` (`medium`) / `103,778` (`high`) triangles, `0` raycast hull-containment pokes across axial skeleton/musculature/organs, floor `minY = -0.0018..0.0016`, `cameraTarget: [0, 0.22, -0.09]`. Uses deterministic `DataTexture` dermal tubercle bump/roughness maps (`frog-skin`), radial golden-amber/copper iris + horizontal elliptical pupil map (`frog-eye`), translucent webbed membranes (`frog-membrane`), serosal organ bump (`wet-organ`), and GLSL `_fibre` striations + Achilles tendon transition (`muscles`).
- **Hierarchy & Levels**: 74 total nodes (20 skeleton, 13 muscles, 34 organs, 7 skin; 12 Beginner parent groups + 62 sculpted leaf meshes).
- **Cardiovascular (3-Chambered Amphibian Heart)**: 5 distinct selectable sub-meshes (`frog-org-heart-ventricle`, `frog-org-heart-atrium-right`, `frog-org-heart-atrium-left`, `frog-org-conus-arteriosus`, `frog-org-heart-sinus-venosus`) plus `frog-org-great-vessels` (carotid, systemic & pulmocutaneous arches + caval veins). Exposed by default via **Cardiac Window** translucent lungs (`frog-org-lungs`).
- **Amphibian-Specific Anatomy**: Fenestrated cranium + edentulous mandible + Y-hyoid, ribless vertebrae II–VIII, atlas, sacrum, keeled urostyle, firmisternal pectoral girdle + curved suprascapulae, curved V-ilia, condylar bowed long bones + fused radio-ulna & tibiofibula sulci, elongated parallel astragalus/calcaneus tarsals, 4-finger manus & 5-toe webbed pes with subarticular tubercles & male nuptial pads, pleated buccal pump & vocal sac, glottis/larynx, anterior-anchored forked tongue, sharp-edged 3-lobed liver + emerald gallbladder, honeycomb-textured lungs, coiled small intestine, cloaca, fat bodies, distinct male (`testes`, `nuptial-pads` `[♂]`) & female (`ovaries`, `oviducts` `[♀]`) homologous structures, optic lobes, flush umbo tympanic membrane, and vertex-colored *Rana temporaria* skin with supraorbital brows, narial pits, dorsolateral folds & dark temporal mask.
- **Asset Quality**: Sculpted educational-schematic procedural geometry (honestly marked `educational-schematic`; open-license CT/scan GLB hosts checked in Session 7 had no usable downloadable *Rana* GLB).
- **Educational Content & Localization**: 7-step guided tour (`GUIDED_TOURS.frog`), **30 ordered adaptive lessons** (10 Beg / 10 Int / 10 Adv), **30 multi-format adaptive questions** (10/10/10 across all 10 formats incl. 6-step `frog-a-q4` circulation sequence, `species-compare`, `short-answer`, and lung ghosting on cardiac items). **100% FR & AR JSON parity** (`anatomy.json` 74/74 + `frog_learning.json` 30/30 + `guided.frog`, 0 errors).
- **Verification Status**: Automated checks ALL passed (Node 3D geometry/LOD/containment/`_fibre` audit, 62/62 mesh-to-leaf parity, `validate-content.mjs` 0 errors, `tsc --noEmit`, `lint_applet`, `compile_applet`). Live browser WebGL screenshot QA pending (no headless browser binary in container).

## 7. Planned Slots (`awaiting-assets`)
- **Human** (*Homo sapiens*, `human`): Slot wired for `/models/humans/human-anatomy.glb` (`nqwrc/3d-anatomy` has 7 GLBs available).

