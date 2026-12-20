<p align="center">
  <img src="public/icons/icon.svg" alt="Anatomia Atlas emblem" width="76" height="76" />
</p>

<h1 align="center">Anatomia Atlas</h1>

<p align="center">
  <strong>Interactive 3D Comparative &amp; Human Anatomy Atlas in React, Three.js &amp; TypeScript</strong>
</p>

<p align="center">
  Explore 7 vertebrate species layer by layer across 3 learning depths, 210 structured lessons, 216 interactive quizzes, and full English / French / Arabic (RTL) localization — running completely client-side.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-0.187-000000?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Vite-8.3-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Species-7-0F766E?style=flat-square" alt="7 Species" />
  <img src="https://img.shields.io/badge/Languages-EN%20%7C%20FR%20%7C%20AR_(RTL)-1E293B?style=flat-square" alt="EN FR AR RTL" />
</p>

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Species Library](#species-library)
- [Key Capabilities](#key-capabilities)
- [Quick Start for Developers](#quick-start-for-developers)
- [Documentation](#documentation)
- [Licensing & Asset Provenance](#licensing--asset-provenance)
- [Frequently Asked Questions](#frequently-asked-questions)
- [Roadmap](#roadmap)
- [Acknowledgments](#acknowledgments)

---

## Overview

**Anatomia Atlas** transforms comparative and human anatomical study into an interactive, progressive 3D specimen observatory right inside the browser. Learners move smoothly from whole body regions in **Beginner** mode down to fine osteological, vascular, muscular, and visceral detail in **Advanced** mode — backed by verified CT/MRI reconstructions, sculpted procedural biology, trilingual nomenclature, and curriculum-linked quizzes.

Everything ships as a **client-side web application** with offline Draco decoders (`public/draco/`), bundled models (`23` GLBs + `2` pure procedural engines), and zero server or account requirements.

---

## Screenshots

<p align="center">
  <img src="docs/assets/screenshots/04-explorer-human-3d.png" alt="Anatomia Atlas 3D Human Explorer" width="90%" />
  <br />
  <em>Human 3D Explorer (Stage 2: Z-Anatomy skeletal and muscular assembly in the WebGL studio)</em>
</p>

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/screenshots/05-explorer-structure-selection.png" alt="3D structure selection and anatomical info drawer" />
      <p align="center"><em>Direct 3D mesh selection with floating labels &amp; scientific metadata drawer</em></p>
    </td>
    <td width="50%">
      <img src="docs/assets/screenshots/06-explorer-layers-progressive.png" alt="Free layers isolating human internal organs inside ghosted skeleton" />
      <p align="center"><em>Free Layers mode revealing internal organs inside a ghosted skeleton</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/assets/screenshots/08-lesson-detail.png" alt="Structured lesson card with textbook references and 3D jumps" />
      <p align="center"><em>Level-adapted lesson cards with misconceptions, references &amp; 3D structure jumps</em></p>
    </td>
    <td width="50%">
      <img src="docs/assets/screenshots/09-quiz-interface.png" alt="Interactive 3D quiz interface" />
      <p align="center"><em>Side-by-side 3D identification quizzes with cumulative &amp; mistake-review modes</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/assets/screenshots/10-guided-journey.png" alt="Guided Anatomical Journey step overlay" />
      <p align="center"><em>Guided Anatomical Journeys linking narrative discovery to 3D landmarks</em></p>
    </td>
    <td width="50%">
      <img src="docs/assets/screenshots/14-arabic-rtl-localization.png" alt="Full Arabic RTL interface" />
      <p align="center"><em>Native Arabic RTL (<code>dir="rtl"</code>) layout preserving 3D anatomical coordinates</em></p>
    </td>
  </tr>
</table>

View all **14 captured application screenshots** in the [Screenshot Gallery](docs/SCREENSHOTS.md).

---

## Species Library

All **7 species** (`2,322` unique source structure IDs / `2,386` validated structure blocks) support **Beginner**, **Intermediate**, and **Advanced** exploration across **Skeleton**, **Muscles**, **Internal organs**, and **Skin & exterior**:

| Species | Scientific Name | 3D Asset Format | Beginner / Inter. / Adv. | Anatomical Highlights |
|---|---|---|---|---|
| **Human** | *Homo sapiens* | 7 Draco GLBs + procedural supplements | `34` / `118` / `1,653` | 13 subsystems, Male/Female variants, Sagittal/Coronal/Axial clipping planes |
| **Domestic Dog** | *Canis lupus familiaris* | 4 Meshopt GLBs (`skeletal`, `muscular`, `visceral`, `integumentary`) | `15` / `43` / `102` | Massey/RVC skeletal scans, `_FIBRE` musculature, Cornell brain MRI |
| **Domestic Cat** | *Felis catus* | 4 Meshopt GLBs | `17` / `39` / `106` | RISD skull & mandible scans, feline muscular specializations, CT/MRI viscera |
| **Domestic Cow** | *Bos taurus* | 4 Meshopt GLBs | `22` / `52` / `86` | 4-compartment ruminant stomach (`OVCanatomy`), Visible Heart Lab bovine heart |
| **Domestic Horse** | *Equus caballus* | 4 Meshopt GLBs | `18` / `53` / `90` | Edinburgh CT skull, stay-apparatus tendons, plastinated heart, large colon |
| **Common Frog** | *Rana temporaria* | Procedural TypeScript (`frogBuilder` modules) | `22` / `48` / `62` leaves (`74` total) | Multi-LOD (`low`/`medium`/`high`) urostyle, firmisternal girdle, 3-chambered heart |
| **Atlantic Salmon** | *Salmo salar* | Procedural TypeScript (`salmonBuilder` + lazy `salmonAdvancedBuilder`) | `10` / `22` / `33` (`39` total) | Morphometric lofted body, W-myomeres, otoliths & lateral line canal (Advanced) |

---

## Key Capabilities

- **Progressive 3D Exploration:** Choose **Guided assembly** (Skeleton → Muscles → Internal organs → Skin & exterior), **Free layers** (Visible / Ghost / Hidden / Isolate + continuous dissection slider), or **Interactive dissection** directly on the 3D specimen.
- **Adaptive Depth Without Rewriting the UI:** Switching between **Beginner**, **Intermediate**, and **Advanced** lifts or expands anatomical hierarchies seamlessly (`1,653` granular Z-Anatomy leaves collapse to `34` intuitive macro groups for beginners) and adapts lesson terminology simultaneously.
- **210 Lessons & 8 Guided Journeys:** Every species includes `30` structured lessons (objective, explanation, key terms, misconception, 3D task, academic citations, and clickable 3D structure shortcuts) plus story-driven **Guided Journeys**.
- **216 Adaptive Assessments:** Practice **3D identification** directly on the interactive viewport, multiple choice, pair matching, ordering, and short answers across **By level**, **Cumulative exam**, and **Review mistakes** modes.
- **Ethical, Local-Only Progression:** Earn rank milestones from **Observer** to **Curator** (`localStorage` only — no accounts, no tracking, no streaks, full JSON export/reset).
- **Trilingual EN / FR / AR (`RTL`):** Instant atomic locale switching backed by `33` modular JSON bundles, normalized cross-script search, and clean right-to-left interface mirroring.
- **Configurable Performance Profiles:** Independent **Eco**, **Balanced**, and **High** profiles control raw GLB LRU caching (`0` / `24` / `56 MB`), pointer hover throttling, and concurrent GLB loading, alongside automatic `prefers-reduced-motion` camera framing.

---

## Quick Start for Developers

### Prerequisites

- **Node.js** (LTS 20+ or 22+) and **npm**
- Any WebGL-enabled desktop or mobile browser

### Setup & Commands

```bash
git clone <repository-url>
cd <repository-folder>
npm install
npm run dev
```

Open [`http://localhost:3000`](http://localhost:3000) in your browser.

### Scripts (`package.json` & `scripts/`)

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite development server on port `3000` |
| `npm run build` | Build production static bundle into `dist/` |
| `npm run preview` | Serve the production `dist/` build locally |
| `npm run lint` | Type-check TypeScript (`tsc --noEmit`) |
| `npm run validate` | Validate all `2,386` structures, 23 GLBs, macro parity & EN/FR/AR keys (`scripts/validate-content.mjs`) |
| `node scripts/audit-en-localization.mjs` | Audit all `11` English locale files (`0` errors) |
| `node scripts/audit-educational-content.mjs --strict` | Verify zero internal ID or filename leakage in learner prose |

---

## Documentation

| Guide | Audience | Summary |
|---|---|---|
| [Getting Started](docs/GETTING_STARTED.md) | Developers | Prerequisites, install steps, npm scripts, offline behavior & troubleshooting |
| [User Guide](docs/USER_GUIDE.md) | Learners & Educators | Complete guide to 3D dissection, levels, lessons, journeys, quizzes & settings |
| [Screenshot Gallery](docs/SCREENSHOTS.md) | Everyone | Visual showcase of all 14 real captured screens across English, French & Arabic |
| [Architecture](docs/ARCHITECTURE.md) | Developers | Component lazy splitting, Mermaid diagram, Three.js lifecycle & persistence |
| [Project Structure](docs/PROJECT_STRUCTURE.md) | Contributors | Directory-by-directory map of `src/`, `public/`, `scripts/` & `docs/` |
| [Anatomy & Asset Pipeline](docs/ANATOMY_ASSET_PIPELINE.md) | Developers & 3D Authors | Meshopt/Draco GLBs, `153` Human macro specs, & TypeScript procedural builders |
| [Localization & RTL](docs/LOCALIZATION.md) | Contributors & Translators | `33` locale JSONs, lazy loading, atomic switch, search normalization & RTL rules |
| [Performance](docs/PERFORMANCE.md) | Developers | `Eco`/`Balanced`/`High` profiles, LRU cache, GPU disposal & reduced motion |
| [Validation & Testing](docs/VALIDATION_AND_TESTING.md) | Contributors | CLI audit scripts, runtime Settings validator & build verification |
| [Contributing](docs/CONTRIBUTING.md) | Contributors | Branching, anatomy/locale authoring workflow & asset licensing rules |
| [Credits & Attribution](docs/CREDITS_AND_ATTRIBUTION.md) | Everyone | Detailed source, author & Creative Commons matrix for every asset |
| [Tauri & Desktop Packaging](docs/TAURI_AND_TESTING.md) | Maintainers | Historical Windows desktop packaging path & quality checklist |

---

## Licensing & Asset Provenance

> **Important Notice:** Anatomia Atlas does **not** currently carry a single blanket open-source repository license. Original application TypeScript code and procedural models follow MIT/Apache-2.0 patterns, while bundled third-party 3D specimens retain their upstream Creative Commons terms — including **Non-Commercial (`CC BY-NC` / `CC BY-NC-SA`)** and **Share-Alike (`CC BY-SA`)** clauses.

- **Domestic Dog (`skeletal.glb`):** Mixed licenses including `CC BY-NC-SA 4.0` / `CC BY-NC-ND 4.0` (**not cleared for commercial use**).
- **Human (`public/models/human/*.glb`):** Derivative of **Z-Anatomy** (`CC-BY-SA 4.0`) & **BodyParts3D** (`CC-BY-SA 2.1 Japan`), incorporating **University of Dundee** Inner Ear (`CC-BY-NC-SA 4.0`) and **lissiecowley** Kidney (`CC-BY-NC 4.0`) — see [`public/models/human/License.txt`](public/models/human/License.txt) (**not cleared for commercial use**).
- **Domestic Cat, Cow & Horse GLBs:** `CC BY 4.0` / `CC BY-SA 4.0` / `CC0 1.0` via `Ketbome/vet-atlas`.
- **Atlantic Salmon, Common Frog & Human Procedural Supplements:** Original TypeScript builders (`MIT` / `Apache-2.0`).

Read [Credits, Provenance & Licensing](docs/CREDITS_AND_ATTRIBUTION.md) for full organ-level attribution.

---

## Frequently Asked Questions

**Does Anatomia Atlas require an account or internet backend?**
No. Progress, language, quality, and performance settings live strictly in browser `localStorage`, and `public/sw.js` caches viewed assets for offline study.

**Why does Beginner mode show 34 Human structures while Advanced shows 1,653?**
Rather than overwhelming newcomers with 1,600+ individual anatomical meshes, Beginner groups fine GLB subdivisions into `34` macro regions while keeping every underlying mesh highlighted and inspectable in context.

**Can I use all 3D models inside a commercial product?**
No. Dog `skeletal.glb` and Human sub-assets include `CC BY-NC` / `CC BY-NC-SA` / `CC BY-NC-ND` licenses. Cat, Cow, Horse, Salmon, Frog, and Human procedural supplements carry permissive/commercial-compatible CC or MIT/Apache terms (with Share-Alike obligations where noted).

**Why are some French or Arabic Z-Anatomy fine labels still literal?**
The `75+` literal Z-Anatomy sub-leaf translations in `human_anatomy.json` are documented in the project's known-issues backlog for a dedicated anatomical nomenclature editorial review.

---

## Roadmap

Tracked directly from [`PROJECT_MEMORY/10_NEXT_STEPS.md`](PROJECT_MEMORY/10_NEXT_STEPS.md):

1. **FR/AR Z-Anatomy Leaf Editorial Pass:** Refine `75+` literal machine-translated Human sub-structure labels to idiomatic clinical nomenclature.
2. **Curriculum Prose Enrichment:** Expand `106` concise English `importance` fields (`horse-skel-*`) and deepen Arabic explanations for Frog, Dog, Salmon, and Human lessons.
3. **Optional `journeys.ts` Lazy-Splitting:** Split narrative journey steps out of the main bundle to trim initial JS payload further.
4. **NC Asset Replacement Review (If Commercialized):** Replace NC-licensed Canine and Human sub-meshes before any commercial release.

---

## Acknowledgments

Anatomia Atlas stands on the open scientific work of **Z-Anatomy**, **BodyParts3D (DBCLS)**, **Ketbome / Vet Atlas** contributors, **Massey University**, **Royal Veterinary College**, **RISD Nature Lab**, **Cornell University Veterinary MRI Atlases**, **OVCanatomy (University of Guelph)**, **Visible Heart Lab (University of Minnesota)**, **University of Edinburgh**, **University of Dundee CAHID**, **Huis van Hilde**, **Majid Manzarpour**, and open nomenclature bodies including **WAVA (NAV)** and **FIPAT (Terminologia Anatomica)**.
