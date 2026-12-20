# Anatomy & Asset Pipeline

**Anatomia Atlas** renders **7 species** (`2,322` distinct source structure IDs / `2,386` validated structure blocks) using a unified abstraction across pre-built `.glb` meshes, hierarchical Human macro groups, and runtime procedural TypeScript builders.

## Species Asset Architecture

| Species | Asset Mode | Compression / Tech | Total Validated Nodes | Subsystems / Layers |
|---|---|---|---|---|
| **Domestic Dog** | 4 GLBs (`public/models/dog/*.glb`) | Meshopt + `KHR_mesh_quantization` | `132` (`15` / `43` / `102`) | Skeleton, Muscles, Organs, Skin |
| **Domestic Cat** | 4 GLBs (`public/models/cat/*.glb`) | Meshopt + `KHR_mesh_quantization` | `134` (`17` / `39` / `106`) | Skeleton, Muscles, Organs, Skin |
| **Domestic Cow** | 4 GLBs (`public/models/cow/*.glb`) | Meshopt + `KHR_mesh_quantization` | `104` (`22` / `52` / `86`) | Skeleton, Muscles, Organs, Skin |
| **Domestic Horse** | 4 GLBs (`public/models/horse/*.glb`) | Meshopt + `KHR_mesh_quantization` | `107` (`18` / `53` / `90`) | Skeleton, Muscles, Organs, Skin |
| **Atlantic Salmon** | Procedural TS (`salmonBuilder.ts` + lazy `salmonAdvancedBuilder.ts`) | Runtime morphometric geometry | `39` (`10` / `22` / `33`) | Skeleton, Muscles, Organs, Skin |
| **Common Frog** | Procedural TS (`frogBuilder.ts` + modular helpers) | Sculpted multi-LOD (`low`/`medium`/`high`) | `74` (`22` / `48` / `62` leaves) | Skeleton, Muscles, Organs, Skin |
| **Human** | 7 Draco GLBs (`public/models/human/*.glb`) + procedural supplements | `KHR_draco_mesh_compression` + schematic TS | `1,796` (`34` / `118` / `1,653`) | 13 subsystems + Male/Female variants |

## 1. Non-Human Mammal GLB Pipeline (`dog`, `cat`, `cow`, `horse`)

- Four system-level GLBs per species (`skeletal.glb`, `muscular.glb`, `visceral.glb`, `integumentary.glb`) are sourced from `Ketbome/vet-atlas`.
- Each mesh node name is mapped deterministically to a canonical `structureId` through species-specific resolvers (`dogAssetMapping.ts`, `catAssetMapping.ts`, `cowAssetMapping.ts`, `horseAssetMapping.ts`) inside [`src/viewer/glbLoader.ts`](../src/viewer/glbLoader.ts).
- Muscular GLBs carry custom `_FIBRE` vertex attributes rendered via [`src/viewer/materials.ts`](../src/viewer/materials.ts) to visualize realistic muscle fascicle striation without heavy image textures.
- **On-demand loading:** Skeleton loads first; additional system GLBs fetch lazily as Guided Assembly stages advance or Free Layers enable them.

## 2. Human Hybrid Pipeline (`1,643` Z-Anatomy Leaves + `153` Macro Specs)

Human anatomy operates at a much finer scale than veterinary models (`18.09 MiB` across `7` Draco GLBs with `2,827` raw nodes):

1. **Seven Subsystem GLBs:** `skeletal.glb`, `joints.glb`, `muscular.glb`, `cardiovascular.glb`, `lymphatic.glb`, `nervous.glb`, and `visceral.glb` carry stable `extras.za_name` identifiers from Z-Anatomy / BodyParts3D.
2. **Coordinate Alignment:** `CREATURES` marks `human` with `rotateY180: true` so the loaded Human assembly aligns with the app's canonical **`-Z` anterior / `+Y` upward** studio coordinate frame.
3. **153 Macro & Group Specs (`src/anatomy/humanMacroSpecs.ts`):**
   - **34 Beginner macro groups** (e.g., *Skull and mandible*, *Thoracic cage*, *Heart and great vessels*) that aggregate underlying GLB meshes so Beginner mode stays approachable with zero empty groups.
   - **109 Intermediate anatomical parent structures** organizing regional anatomy between Beginner and Advanced levels.
   - **10 Procedural supplement structures** (`src/viewer/humanSupplementBuilder.ts`) providing the translucent outer skin envelope, nails, hair, a 3-layer histological skin plaque (`human-skin-layers`), and female pelvic reproductive structures (uterus, cervix, uterine tubes, ovaries, vagina, vulva).
4. **Concurrency Control:** Human GLBs load concurrently according to the active [`PerformanceProfile`](../src/services/performanceProfile.ts) (`eco: 2`, `balanced: 3`, `high: 6`).

## 3. Pure Procedural Species (`salmon` & `frog`)

- **Atlantic Salmon (`salmonBuilder.ts` + `salmonAdvancedBuilder.ts`):** Synthesizes lofted salmonid body profiles, rayed fins, W-shaped myomeres, and visceral organs locally in TypeScript. Advanced fine anatomy (otoliths, lateral line canal, gallbladder, gonads, branchiostegal rays, aerobic red muscle) lazy-loads only when `Advanced` level is active.
- **Common Frog (`frogSculpt.ts`, `frogSkeleton.ts`, `frogMuscles.ts`, `frogOrgans.ts`, `frogBuilder.ts`):** Multi-module sculpted *Rana temporaria* across `low` (`30,220` / `63.3k`), `medium` (`42,540`), and `high` (`68,748` / `103.8k`) triangle LODs (per `05_ASSET_PROVENANCE.md` / `manifest.ts`), including fenestrated cranium, urostyle, firmisternal pectoral girdle, tibiofibula, `_fibre` muscles, 3-chambered heart, honeycomb lungs, and procedural dermal bump/roughness maps.

## 4. Anatomical Coordinate Standard & Verification

- Every species aligns to **`-Z` anterior (forward)**, **`+Y` dorsal/upward**, **`-X` left / `+X` right** (`facing: '-z'`).
- Both [`scripts/validate-content.mjs`](../scripts/validate-content.mjs) and runtime [`src/services/contentValidator.ts`](../src/services/contentValidator.ts) enforce:
  - Non-human structures resolve directly to GLB mesh identifiers or procedural builders.
  - Human Beginner/Intermediate macro groups cover at least one valid descendant leaf inside the 7 Human GLBs.
  - All `10/10` procedural Human supplement IDs stay in 1-to-1 parity with `HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS`.
  - No cycles or cross-species `parentId` links exist anywhere in the structure graph.

---

← Back to [README](../README.md) · Next: [Localization](LOCALIZATION.md) · [Performance](PERFORMANCE.md)
