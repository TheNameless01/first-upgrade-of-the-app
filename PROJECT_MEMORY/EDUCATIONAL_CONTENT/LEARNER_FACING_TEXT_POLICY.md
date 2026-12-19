# Learner-Facing Text Policy — Anatomia Atlas

Enforces strict separation between learner and developer communication layers. Automated scanner: `node scripts/audit-educational-content.mjs --strict`.

## Two Separate Layers
- **Learner-facing (`src/i18n/locales/{fr,ar}/*.json`, `src/components/*.tsx`)**: Scientific, clear, calm, academic, zero implementation terminology.
- **Developer-facing (`PROJECT_MEMORY/`, `PROJECT_SKILLS/`, `src/anatomy/manifest.ts`, code comments)**: Full technical provenance, GLB/Draco architecture, triangle budgets, mapping rules, and performance metrics.

## Excluded from Learner Prose
- Formats/codecs (`GLB`, `GLTF`, `Draco`, `Meshopt`, `JSON`, `WASM`)
- Geometry/runtime internals (`maillage`, `mesh`, `triangles`, `tris`, `cache`, `React`, `Vite`, `Tauri`, `PWA`, `localStorage`, `frontend`, `backend`, `indexées`, `clés de traduction`, `procédural`)
- Raw enums & repository IDs (`ct-reconstructed`, `veterinary-verified`, `educational-schematic`, `Z-Anatomy`, `Vet Atlas`, `OVCanatomy`, `Visible Heart Lab`, `UNSA-VF`, `Thunk3D`, `RISD`, `cat_visceral_*`, `1643`, `676`, `30 000`)

## Scientific Allowlist (Context-Sensitive)
Legitimate anatomical terms are preserved: `polygone de Willis`, `triangles cervicaux`, `triangle de Scarpa / fémoral`, `nœud sinusal`, `nœuds lymphatiques`, `عظم لوح الكتف المثلث`, and everyday French `vite` (fast) / `maîtrisé` (mastered).
