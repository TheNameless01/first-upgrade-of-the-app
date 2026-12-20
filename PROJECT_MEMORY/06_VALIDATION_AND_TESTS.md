# Validation and Tests

*Last executed on 2026-12-20 (Session 19).*

## Automated CLI & Build Suite
| Check | Command / Tool | Result | Notes |
|---|---|---|---|
| English Localization Audit | `node scripts/audit-en-localization.mjs` | **PASS** (`0` errors, `0` warnings) | `11/11` EN files, `2,322` source IDs, `2,390` localized entries, `210` lessons, `216` quizzes |
| Trilingual Content + Graph + GLB Parity | `node scripts/validate-content.mjs` | **PASS** (`0` errors, `0` warnings) | `2,386` structures (`2,386` covered, `10` procedural builder-verified, `1,643/1,643` Z-Anatomy GLB leaves verified in binary headers), cycles/cross-species/`relatedIds` checked |
| Runtime Content Integrity Validator | `validateAnatomyContent()` + `validateStructureGraph()` | **PASS** (`2,386/2,386` covered, `0` errors, `0` warnings) | Tested against real `ANATOMICAL_STRUCTURES` + 6 adversarial negative test cases (unmapped leaf, empty parent/child, cross-species parent, circular `parentId`, invalid procedural mapping, non-human empty mesh) |
| Procedural 3D Supplement Check | Headless Three.js builder audit (`humanSupplementBuilder.ts`) | **PASS** (`10/10` exact IDs) | All `10` `HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS` (including `human-skin-layers` 3-layer plaque) built with anatomically aligned bounding boxes |
| Learner-Facing Prose Audit | `node scripts/audit-educational-content.mjs --strict` | **PASS** (`0` candidates) | Zero technical/dev leaks across FR/AR curricula; `210/210` textbook references |
| Documentation & Screenshot Link Audit | Node relative link/anchor/image validator | **PASS** (`13` files, `158` refs, `0` errors) | Verified every relative link, image path, and GitHub anchor across `README.md` and `docs/*.md` |
| Headless Chromium & WebGL Visual QA | `playwright-cli` + `chrome-headless-shell 155.0.8059.12` | **PASS** (`14/14` captures, `0` console errors) | Verified `1440×900` dark Observatory UI, Human 3D GLBs, Free Layers, 3D Quiz, Lesson, Guided Journey, Progress, Settings, FR LTR, AR RTL (`docs/assets/screenshots/`) |
| TypeScript Check | `lint_applet` (`tsc --noEmit`) | **PASS** (`0` errors) | Clean strict type-check |
| Production Build | `compile_applet` (`vite build`) | **PASS** | `55` JS chunks; entry `hasWebGLRenderer: false`; `dist/index.html` `<html lang="en" dir="ltr">`, `theme-color="#0B1117"` |

## Earlier Verified Baseline (Sessions 10, 12 & 16)
- `23/23` GLBs valid `glTF` v2 headers (`46.87 MiB`); Human `7/7` Draco GLBs `HTTP 200 OK` + `/draco/*` decoders `200 OK`; `common.json` parity `335/335/335`; Journey IDs `29/29`; Dark palette & WebGL backdrop audits `0` matches.

## Checks Not Available in This Environment
- **Hardware GPU Telemetry**: Headless Chromium software WebGL rendering and EN/FR/AR RTL visual layout were verified in Session 19, while hardware GPU FPS, FCP/LCP, draw calls, Draco WASM decode timing, and VRAM require a hardware-accelerated desktop browser.
