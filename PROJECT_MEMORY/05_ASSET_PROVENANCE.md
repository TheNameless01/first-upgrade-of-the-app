# 3D Assets and Resource Sources (Provenance)

## Repository Audit Summary (2026-12-18)
All four original repositories were inspected directly via GitHub API:
1. **`Ketbome/vet-atlas`** — 1,686 files, **16 GLBs** across 4 species (`cat`, `cow`, `dog`, `horse`), 4 systems each (`skeletal`, `muscular`, `visceral`, `integumentary`). Primary source for Dog and Cat. Upstream scripts (`scripts/build-cat-visceral.ts`, `scripts/ct/cat_visceral.py`) inspected directly in Session 3 for exact per-organ provenance.
2. **`nqwrc/3d-anatomy`** — 58 files, **7 human GLBs** (`cardiovascular`, `joints`, `lymphatic`, `muscular`, `nervous`, `skeletal`, `visceral`). No cat assets.
3. **`majidmanzarpour/threejs-procedural-animals`** — 271 files, procedural JS builders including `src/species/cat/`. No GLB files.
4. **`elvarofficial/teardown`** — 73 files, 0 3D animal assets.

## Bundled Assets

### Domestic Dog (`public/models/dog/`)
| File | Size | System | Source | License | Commercial |
|---|---|---|---|---|---|
| `skeletal.glb` | 4.4 MB | Skeleton | Vet Atlas / Massey Univ., Greyhound CT (RVC), LMU Munich, Scan the World, VetAgro Sup | Mixed (CC BY-SA 4.0 / CC BY 4.0 / CC BY-NC-SA 4.0 / CC BY-NC-ND 4.0) | No (NC clauses) |
| `muscular.glb` | 2.7 MB | Muscles | RVC Greyhound Hindlimb (Hutchinson) + Vet Atlas procedural musculature | CC BY 4.0 / CC BY-SA 4.0 | Yes |
| `visceral.glb` | 1.7 MB | Organs | pixelbeaker CT + Cornell Canine Brain MRI (Johnson & Barry 2019) + Vet Atlas | CC BY 4.0 / CC0 1.0 / CC BY-SA 4.0 | Yes |
| `integumentary.glb` | 392 KB | Skin | Lova Dahn Canine Model (Sketchfab) registered via Vet Atlas | CC BY 4.0 | Yes |

### Domestic Cat (`public/models/cat/`) — Downloaded 2026-12-18 from `Ketbome/vet-atlas`
| File | Size | System | Meshes | Source | License | Commercial |
|---|---|---|---|---|---|---|
| `skeletal.glb` | 2.7 MB | Skeleton | 114 (85 stems) | *Feline Skeleton Dec* by westerly (CC BY 4.0) + RISD Nature Lab Artec Spider skull & mandible scans (CC BY 4.0) + modeled hyoid/clavicles | CC BY 4.0 / CC BY-SA 4.0 | Yes |
| `muscular.glb` | 2.0 MB | Muscles | 129 (65 stems) | *Feline Ecorche Dec* by westerly (CC BY 4.0, after Goldfinger) registered onto cat skeleton with `_FIBRE` attributes (includes `cat_muscular_diaphragm`) | CC BY 4.0 | Yes |
| `visceral.glb` | 1.7 MB | Organs | 21 (18 stems) | Mixed CT + MRI + illustrative (detailed organ breakdown below) | CC BY 4.0 / CC0 1.0 / CC BY-SA 4.0 | Yes |
| `integumentary.glb` | 1.7 MB | Skin | 5 (3 stems) | *Cat Model* by Lova Dahn (Sketchfab, CC BY 4.0), TPS-warped onto cat skeleton with separate eyes and claws | CC BY 4.0 | Yes |

#### Ground-Truth Provenance of All 21 Cat Visceral Meshes (`scripts/ct/cat_visceral.py`)
- **CT-segmented (`pixelbeaker`, CC BY 4.0)**:
  - `liver` (gallbladder merged inside)
  - `stomach`
  - `pancreas` (body + left lobe CT; right lobe illustrative)
  - `spleen` (upstream label swap corrected)
  - `small-intestine`
  - `large-intestine` (colon CT; rectum illustrative & merged)
  - `kidneys` L/R
  - `bladder` (urethra illustrative & merged)
  - abdominal portion of `great-vessels` (`Object_15`)
- **MRI population template (Cornell Feline Brain MRI Atlas, Johnson et al. 2019, CC0 1.0)**:
  - `cerebrum`, `cerebellum`, `brainstem`
- **Illustrative landmark-modeled (procedural inside `cat_visceral.py`, CC BY-SA 4.0)**:
  - `heart` (`cat_visceral_heart`: 5,002 verts / 10,000 tris; `trans=[-0.0006, 0.1784, -0.0636]`, `scale=[0.0236, 0.0236, 0.0236]`; base ventral to tracheal bifurcation T4–T5, apex near 6th costal cartilage left of midline)
  - `lungs` L/R (no wide cardiac notch — caused default occlusion when rendered opaque)
  - `trachea` (principal bronchi merged)
  - `esophagus`
  - thoracic portion of `great-vessels` (aortic arch, brachiocephalic trunk, left subclavian, thoracic caudal vena cava — merged with CT abdominal vessels into one mesh; `accuracyStatus` corrected to `'educational-schematic'`)
  - `thyroid` L/R
  - `urethra` (merged into `bladder`)
  - `prostate`
  - `rectum` (merged into `large-intestine`)

*Other Cat attribution notes:*
- Cat skull is RISD specimen 18.85 left half mirrored and closed at midline; mandible is specimen 439.03 scaled ~28% to fit.
- Cat GLBs use `EXT_meshopt_compression` and `KHR_mesh_quantization` (`y = 0` floor, `Y` up, facing `-Z`, left `-X`, nose-to-rump `0.46 m`).

### Atlantic Salmon
- `src/viewer/salmonBuilder.ts` + `src/viewer/salmonAdvancedBuilder.ts`: Procedural morphometric TypeScript geometry (Apache-2.0 / MIT).

### Editorial Plates (`src/assets/images/` — Static ES Imports in `src/creatures/registry.ts`)
All three plates are now emitted with content hashes into `dist/assets/` during `vite build`:
- `dog_anatomy_plate_1797608773605.jpg` (818 KB bundled)
- `salmon_anatomy_plate_1797608772675.jpg` (701 KB bundled)
- `cat_anatomy_plate_1797615742975.jpg` (491 KB bundled)

## Domestic Cow (*Bos taurus*) — `public/models/cow/` (6.7 MB, 218 meshes, Commercial: Yes)
- `skeletal.glb` (3.7M, 102 meshes): Huis van Hilde young cow photogrammetry + PRINMA ox metacarpus + Wesleyan elk carpals (`CC BY-SA 4.0` / `CC BY 4.0`).
- `muscular.glb` (893K, 85 meshes): Vet Atlas procedural bovine musculature (`CC BY-SA 4.0`, `educational-schematic`).
- `visceral.glb` (1.8M, 25 meshes): OVCanatomy 4-compartment stomach (`rumen` 40k, `reticulum` 12k, `omasum` 10k, `abomasum` 10k tris, `CC BY 4.0`) + Visible Heart Lab heart (`29,952` tris, `CC BY 4.0`) + illustrative viscera (`CC BY-SA 4.0`).
- `integumentary.glb` (411K, 6 meshes): Thunk3D dairy cow scan (`CC BY 4.0`).
- Plate: `src/assets/images/cow_anatomy_plate_1797617189138.jpg` (static ES import).

## Domestic Horse (*Equus caballus*) — `public/models/horse/` (5.2 MB, 249 meshes, Commercial: Yes)
- `skeletal.glb` (1.8M, 119 meshes): Edinburgh Royal (Dick) CT horse skull/mandible + Diego Luján García postcranial sculpt (`CC BY 4.0`).
- `muscular.glb` (1.1M, 99 meshes): Vet Atlas procedural equine musculature incl. stay-apparatus tendons (`CC BY-SA 4.0`, `educational-schematic`).
- `visceral.glb` (1.9M, 24 meshes): UNSA-VF plastinated heart (`30,000` tris, `CC BY 4.0`) + OVCanatomy large colon (`39,750` tris, `CC BY 4.0`) + shiftstudio simple stomach (`12,000` tris, `CC BY 4.0`) + illustrative cecum/small colon & remaining viscera (`CC BY-SA 4.0`).
- `integumentary.glb` (585K, 7 meshes): Lova Dahn Friesian equine model (`CC BY 4.0`).
## Common Frog (*Rana temporaria*) — `src/viewer/frogBuilder.ts` (`procedural-ts`, MIT)
- **External Repository Audit (2026-12-18)**: `Ketbome/vet-atlas` (0 frog GLBs), `elvarofficial/teardown` (0 3D models), `nqwrc/3d-anatomy` (7 human GLBs only), `majidmanzarpour/threejs-procedural-animals` (**MIT License**, 8 procedural ranid frog JS files in `src/species/frog/`). Unlicensed `srmk/frog-anatomy` (`NO_LIC`) rejected.
- **Implementation**: Built multi-layer TypeScript procedural model (`src/viewer/frogBuilder.ts`, `format: 'procedural-ts'`, `accuracyStatus: 'educational-schematic'`, `sourceRefIds: ['ref-procedural']`) adapted from the MIT ranid rig morphometrics (`180°` Y-rotated into Anatomia Atlas `-Z` forward frame, `S = 6.5x`). 257 meshes, 62 sculpted leaf `structureId`s, 30,220 / 42,540 / 68,748 tris (`low` / `medium` / `high`).
- **Plate**: `src/assets/images/frog_anatomy_plate_1797618859005.jpg` (586 KB bundled into `dist/assets/` via static ES import).

## Human (*Homo sapiens*) — `public/models/human/` (19 MB, 2,827 raw nodes, 7 Draco GLBs) + `humanSupplementBuilder.ts`
- **Source & Mixed Licenses** (documented in `public/models/human/License.txt` and `src/anatomy/manifest.ts`):
  - `skeletal.glb` (1.8M, 277 nodes), `joints.glb` (901K, 349 nodes), `muscular.glb` (4.3M, 669 nodes), `cardiovascular.glb` (5.4M, 676 nodes), `lymphatic.glb` (410K, 158 nodes), `nervous.glb` (3.7M, 580 nodes), `visceral.glb` (1.8M, 118 nodes).
  - Upstream origins: Z-Anatomy (`CC-BY-SA 4.0`), BodyParts3D (`CC-BY-SA 2.1 Japan`), University of Dundee CAHID (`CC-BY 4.0` & Inner Ear `CC-BY-NC-SA 4.0`), and lissiecowley Kidney (`CC-BY-NC 4.0`).
  - Procedural supplements (`human-procedural-supplements`, `MIT`, `educational-schematic`): translucent skin envelope and female reproductive organs (uterus, cervix, uterine tubes, ovaries, vagina, vulva).
- **Editorial Plate**: `src/assets/images/human_anatomy_plate_1797676140197.jpg` (static ES import `humanPlate` bundled into `dist/assets/`).
- **Session 8 Repo Re-Audit (via web search)**:
  - `nqwrc/3d-anatomy`: Verified flattened-graph + `extras.za_name` + shared-material-cloning pattern already aligned with our engine; `systems.json` structure-index sync matches `validate-content.mjs`.
  - `elvarofficial/teardown`: Confirmed `THREE.Plane` cutaway techniques (our engine already applies clipping planes to active and override materials + `clipShadows = true` and pre-compiles shaders on load). No human 3D assets in repo.
  - `Ketbome/vet-atlas`: Veterinary species only (`dog`, `cat`, `cow`, `horse`); no human GLBs.
  - `majidmanzarpour/threejs-procedural-animals`: Procedural non-human animals only (MIT); no human GLBs.

## All 7 Bundled Editorial Plates (`dist/assets/`)
- `dog_anatomy_plate_1797608773605.jpg` (now ES-imported in `HomeView` hero too)
- `salmon_anatomy_plate_1797608772675.jpg`
- `cat_anatomy_plate_1797615742975.jpg`
- `cow_anatomy_plate_1797617189138.jpg`
- `horse_anatomy_plate_1797617488120.jpg`
- `frog_anatomy_plate_1797618859005.jpg`
- `human_anatomy_plate_1797676140197.jpg`

## Asset Optimization & Delivery Integrity (Session 9)
- Zero anatomical GLB meshes were decimated, removed, or re-compressed; zero textures or editorial plates were downgraded.
- All GLBs are delivered through singleton `DRACOLoader` (`/draco/` local offline decoder) and `MeshoptDecoder`, with in-flight fetch deduplication and a profile-bounded LRU raw `ArrayBuffer` cache (`eco: 0 MB`, `balanced: 24 MB`, `high: 56 MB`).
- Note: Vite currently emits duplicate Draco assets inside `dist/assets/` (~1,284 KB raw) alongside `public/draco/` (746 KB). Kept untouched until offline decoding is verified in a live browser.
