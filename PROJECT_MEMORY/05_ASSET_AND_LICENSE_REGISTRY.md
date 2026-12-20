# Asset and License Registry

*Compact authoritative registry. Full per-organ provenance remains in `05_ASSET_PROVENANCE.md`.*

## 3D Model Summary (23 GLBs, 46.87 MiB + 2 Procedural Species)
| Species | Format / Path | Files | Upstream Source | Licenses | Commercial |
|---|---|---|---|---|---|
| Dog | `public/models/dog/*.glb` | 4 | `Ketbome/vet-atlas` (Massey, RVC, LMU, Cornell MRI, Lova Dahn) | Mixed incl. CC BY-NC-SA / NC-ND | **No** (NC clauses) |
| Cat | `public/models/cat/*.glb` | 4 | `Ketbome/vet-atlas` (westerly, RISD, pixelbeaker CT, Cornell MRI) | CC BY 4.0 / CC0 / CC BY-SA 4.0 | Yes |
| Cow | `public/models/cow/*.glb` | 4 | `Ketbome/vet-atlas` (Huis van Hilde, OVCanatomy, Visible Heart Lab) | CC BY 4.0 / CC BY-SA 4.0 | Yes |
| Horse | `public/models/horse/*.glb` | 4 | `Ketbome/vet-atlas` (Edinburgh CT, UNSA-VF, OVCanatomy, Lova Dahn) | CC BY 4.0 / CC BY-SA 4.0 | Yes |
| Salmon | `src/viewer/salmonBuilder.ts` (+ advanced) | Procedural | Original TypeScript morphometric geometry | MIT / Apache-2.0 | Yes |
| Frog | `src/viewer/frogBuilder.ts` | Procedural | Adapted from `majidmanzarpour/threejs-procedural-animals` | MIT | Yes |
| Human | `public/models/human/*.glb` + `License.txt` | 7 Draco (`18.09 MiB`) | `nqwrc/3d-anatomy` (Z-Anatomy, BodyParts3D, Dundee CAHID, lissiecowley) | Mixed: CC BY-SA 4.0 / 2.1 JP / CC BY 4.0 / **CC BY-NC** | **No** (NC clauses) |
| Human Supplements | `src/viewer/humanSupplementBuilder.ts` | Procedural | Reconstructed skin envelope & female pelvic organs | MIT (`educational-schematic`) | Yes |

## Decoders & Editorial Plates
- **Draco Decoders**: `public/draco/` (`745.5 KB`, local offline WASM/JS; singleton `DRACOLoader`).
- **Editorial Plates (`src/assets/images/`)**: 7 static ES-imported JPEGs bundled into `dist/assets/` (Human uses regenerated `human_anatomy_plate_fullbleed_1797775725602.jpg`, `1200×896`; note legacy `human_anatomy_plate_1797676140197.jpg` is absent from disk).
- **Compression & Caching**: Cat/Dog/Cow/Horse use `EXT_meshopt_compression` + `KHR_mesh_quantization`; Human uses `KHR_draco_mesh_compression`. Raw GLB buffers sit in the profile-bounded LRU cache (`eco: 0`, `balanced: 24 MiB`, `high: 56 MiB`).
