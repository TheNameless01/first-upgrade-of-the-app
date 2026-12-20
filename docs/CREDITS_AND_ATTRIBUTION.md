# Credits, Provenance & Licensing

**Anatomia Atlas** builds upon open-access scientific anatomy reconstructions, veterinary CT/MRI datasets, museum scans, and academic nomenclature standards. Every bundled 3D asset is tracked in [`src/anatomy/manifest.ts`](../src/anatomy/manifest.ts) and displayed inside the app's **Settings** view.

> **Important Repository Licensing Disclosure:** There is **no single blanket OSI license** covering the entire repository bundle. Several bundled Human and Canine 3D models contain **Non-Commercial (`NC`)** and/or **Share-Alike (`SA`)** upstream clauses. Review every component's license below before redistributing or deploying in any commercial context.

---

## 1. 3D Models & Anatomy Engines (`23` GLBs + `3` Procedural Systems)

### Domestic Dog (*Canis lupus familiaris*) — `public/models/dog/` (`9.2 MiB`)
Sourced via [`Ketbome/vet-atlas`](https://github.com/Ketbome/vet-atlas) (`EXT_meshopt_compression`):

| File | Anatomy Accuracy | Upstream Sources & Authors | License | Commercial Use |
|---|---|---|---|---|
| `skeletal.glb` (`4.4 MB`) | CT-reconstructed | Massey Univ. 3D Dog Bone Project, Greyhound Pelvic Limb CT (RVC), LMU Munich, Scan the World, VetAgro Sup | Mixed: `CC BY-SA 4.0` / `CC BY 4.0` / **`CC BY-NC-SA 4.0`** / **`CC BY-NC-ND 4.0`** | **No** (NC clauses) |
| `muscular.glb` (`2.7 MB`) | Veterinary verified | J. Hutchinson Greyhound Hindlimb (RVC, `figshare`) + Vet Atlas procedural musculature (`_FIBRE`) | `CC BY 4.0` / `CC BY-SA 4.0` | Yes (SA applies) |
| `visceral.glb` (`1.7 MB`) | CT-reconstructed | `pixelbeaker` Canine Abdomen & Heart CT + Cornell Canine Brain MRI Atlas (Johnson & Barry 2019) + Vet Atlas | `CC BY 4.0` / `CC0 1.0` / `CC BY-SA 4.0` | Yes (SA applies) |
| `integumentary.glb` (`392 KB`) | Veterinary verified | *Canine Model* by Lova Dahn (Sketchfab) registered via Vet Atlas | `CC BY 4.0` | Yes |

### Domestic Cat (*Felis catus*) — `public/models/cat/` (`8.1 MiB`)
Sourced via [`Ketbome/vet-atlas`](https://github.com/Ketbome/vet-atlas):

| File | Anatomy Accuracy | Upstream Sources & Authors | License | Commercial Use |
|---|---|---|---|---|
| `skeletal.glb` (`2.7 MB`) | CT-reconstructed | *Feline Skeleton Dec* by `westerly` + RISD Nature Lab Artec Spider skull & mandible scans | `CC BY 4.0` / `CC BY-SA 4.0` | Yes |
| `muscular.glb` (`2.0 MB`) | Veterinary verified | *Feline Ecorche Dec* by `westerly` (after Goldfinger) with `_FIBRE` striations | `CC BY 4.0` | Yes |
| `visceral.glb` (`1.7 MB`) | CT-reconstructed | `pixelbeaker` Feline Digestive CT + Cornell Feline Brain MRI Atlas (Johnson et al. 2019) + Vet Atlas | `CC BY 4.0` / `CC0 1.0` / `CC BY-SA 4.0` | Yes (SA applies) |
| `integumentary.glb` (`1.7 MB`) | Veterinary verified | *Domestic Cat Model* by Lova Dahn (Sketchfab) via Vet Atlas | `CC BY 4.0` | Yes |

### Domestic Cow (*Bos taurus*) — `public/models/cow/` (`6.8 MiB`)
Sourced via [`Ketbome/vet-atlas`](https://github.com/Ketbome/vet-atlas):

| File | Anatomy Accuracy | Upstream Sources & Authors | License | Commercial Use |
|---|---|---|---|---|
| `skeletal.glb` (`3.7 MB`) | CT-reconstructed | Huis van Hilde young cow photogrammetry (Kees Zwaan) + PRINMA ox metacarpus (Univ. of Granada) + Wesleyan Univ. elk carpals | `CC BY-SA 4.0` / `CC BY 4.0` | Yes (SA applies) |
| `muscular.glb` (`893 KB`) | Educational schematic | Vet Atlas procedural bovine musculature (`_FIBRE` striations) | `CC BY-SA 4.0` | Yes (SA applies) |
| `visceral.glb` (`1.8 MB`) | CT-reconstructed | OVCanatomy fixed 4-compartment stomach (Joshua Antunes, Univ. of Guelph) + Visible Heart Lab cow heart (Univ. of Minnesota) + Vet Atlas illustrative viscera | `CC BY 4.0` / `CC BY-SA 4.0` | Yes (SA applies) |
| `integumentary.glb` (`411 KB`) | Veterinary verified | Thunk3D dairy cow scan registered via Vet Atlas | `CC BY 4.0` | Yes |

### Domestic Horse (*Equus caballus*) — `public/models/horse/` (`5.4 MiB`)
Sourced via [`Ketbome/vet-atlas`](https://github.com/Ketbome/vet-atlas):

| File | Anatomy Accuracy | Upstream Sources & Authors | License | Commercial Use |
|---|---|---|---|---|
| `skeletal.glb` (`1.8 MB`) | CT-reconstructed | Edinburgh Royal (Dick) School of Veterinary Studies CT skull/mandible + Diego Luján García equine postcranial skeleton | `CC BY 4.0` / `CC BY-SA 4.0` | Yes |
| `muscular.glb` (`1.1 MB`) | Educational schematic | Vet Atlas procedural equine musculature & stay-apparatus tendons | `CC BY-SA 4.0` | Yes (SA applies) |
| `visceral.glb` (`1.9 MB`) | CT-reconstructed | UNSA-VF plastinated heart scan + OVCanatomy large colon scan + `shiftstudio` simple stomach + Vet Atlas viscera | `CC BY 4.0` / `CC BY-SA 4.0` | Yes (SA applies) |
| `integumentary.glb` (`585 KB`) | Veterinary verified | *Friesian Equine Model* by Lova Dahn registered via Vet Atlas | `CC BY 4.0` | Yes |

### Human (*Homo sapiens*) — `public/models/human/` (`18.09 MiB`, `7` Draco GLBs) + Procedural Supplements
GLB bundle sourced via [`nqwrc/3d-anatomy`](https://github.com/nqwrc/3d-anatomy) and documented verbatim in [`public/models/human/License.txt`](../public/models/human/License.txt):

| Asset | Files / Module | Upstream Attribution | License | Commercial Use |
|---|---|---|---|---|
| Human Anatomy GLBs | `skeletal.glb`, `joints.glb`, `muscular.glb`, `cardiovascular.glb`, `lymphatic.glb`, `nervous.glb`, `visceral.glb` | **Z-Anatomy** (Blender open atlas derivative of **BodyParts3D**, DBCLS); **Univ. of Washington** (*Brainder* / *White matter*); **University of Dundee CAHID** (*Cranial Nerves & Foramina* `CC-BY 4.0`, *Inner Ear* **`CC-BY-NC-SA 4.0`**); **lissiecowley** (*Kidney* **`CC-BY-NC 4.0`**); Wikipedia definitions (`CC-BY-SA 3.0` / `GFDL`) | Mixed: `CC-BY-SA 4.0` / `CC-BY-SA 2.1 Japan` / `CC-BY 4.0` / **`CC-BY-NC-SA 4.0`** / **`CC-BY-NC 4.0`** | **No** (NC clauses; SA applies) |
| Human Supplements | `src/viewer/humanSupplementBuilder.ts` | Anatomia Atlas procedural integumentary envelope, 3-layer histology plaque, & female pelvic reproductive anatomy | `MIT` | Yes |

### Pure Procedural Species (`src/viewer/`)

| Species | Module | Upstream Inspiration & Reference | License | Commercial Use |
|---|---|---|---|---|
| **Atlantic Salmon** (*Salmo salar*) | `salmonBuilder.ts`, `salmonAdvancedBuilder.ts` | Original TypeScript morphometric geometry inspired by [`majidmanzarpour/threejs-procedural-animals`](https://github.com/majidmanzarpour/threejs-procedural-animals) + FishBase/FAO osteology reference | `MIT` / `Apache-2.0` | Yes |
| **Common Frog** (*Rana temporaria*) | `frogBuilder.ts`, `frogSculpt.ts`, `frogSkeleton.ts`, `frogMuscles.ts`, `frogOrgans.ts` | Sculpted multi-module TypeScript ranid rig proportions inspired by [`majidmanzarpour/threejs-procedural-animals`](https://github.com/majidmanzarpour/threejs-procedural-animals) | `MIT` | Yes |

---

## 2. Original Soundtrack Compositions (`public/audio/`)

- Original piano-centered MIDI scores and mastering specifications (*The Unknown*, *The Study*, *Quiet Focus*, and *Discovery-to-Learning Bridge*) generated for Anatomia Atlas via [`scripts/generate-audio-scores.mjs`](../scripts/generate-audio-scores.mjs) and documented in [`public/audio/PROVENANCE.md`](../public/audio/PROVENANCE.md).
- Studio-rendered `.ogg`/`.m4a`/`.mp3` audio files are not bundled in-repo because neither an external generative audio API key nor a local SoundFont piano synthesizer was available at build time; [`MusicEngine`](../src/audio/MusicEngine.ts) surfaces this transparently when enabled.

## 3. Scientific Nomenclature & Educational Standards

- **Nomina Anatomica Veterinaria (NAV, 6th ed.)** — World Association of Veterinary Anatomists.
- **Terminologia Anatomica (FIPAT)** and standard comparative/human anatomy references (Standring *Gray's Anatomy*, Evans & de Lahunta *Miller's Anatomy of the Dog*, Dyce/Sack/Wensing, Marieb & Hoehn, FishBase/FAO) cited directly in lesson cards.

## 4. Core Open-Source Libraries & Tooling

- [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite 8](https://vite.dev/), [Tailwind CSS v4](https://tailwindcss.com/)
- [Three.js](https://threejs.org/) (`GLTFLoader`, `DRACOLoader`, `MeshoptDecoder`, `OrbitControls`) + bundled [Google Draco](https://google.github.io/draco/) offline WASM/JS decoders (`public/draco/`)
- [Lucide Icons](https://lucide.dev/)

---

← Back to [README](../README.md) · Next: [Contributing](CONTRIBUTING.md) · [Screenshots](SCREENSHOTS.md)
