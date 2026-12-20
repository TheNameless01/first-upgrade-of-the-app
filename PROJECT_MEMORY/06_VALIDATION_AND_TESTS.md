# Validation and Tests

*Last executed on 2026-12-20 (Session 14).*

## Automated CLI & Build Suite
| Check | Command / Tool | Result | Notes |
|---|---|---|---|
| English Localization Audit | `node scripts/audit-en-localization.mjs` | **PASS** (`0` errors, `0` warnings) | `11/11` EN files, `2,322` source IDs, `2,390` localized entries (`1,796` Human + `594` non-human), `210` lessons, `216` quizzes, `index.html` `lang="en" dir="ltr"`, native labels verified |
| Trilingual Content Integrity | `node scripts/validate-content.mjs` | **PASS** (`0` errors, `0` warnings) | `2,322` structures checked across EN/FR/AR, all 7 learning packs, parentId/level integrity, GLB manifest paths |
| Learner-Facing Prose Audit | `node scripts/audit-educational-content.mjs --strict` | **PASS** (`0` candidates) | Zero technical/dev leaks across FR/AR curricula; `210/210` textbook references |
| TypeScript Check | `lint_applet` (`tsc --noEmit`) | **PASS** (`0` errors) | Clean strict type-check |
| Production Build | `compile_applet` (`vite build`) | **PASS** | `50` JS chunks; entry `index-Jefx_MFn.js` = **`777.4 KB` raw** (`hasWebGLRenderer: false`); `vendor-three-BRJERzYE.js` = **`1,595.9 KB`**; `dist/index.html` has `<html lang="en" dir="ltr">` |

## Earlier Verified Baseline (Sessions 10 & 12)
- `23/23` GLBs valid `glTF` v2 headers (`46.87 MiB`); Human `7/7` Draco GLBs `HTTP 200 OK` + `/draco/*` decoders `200 OK`; `2,827/2,827` raw Human nodes mapped to `1,643` leaves.
- Performance benchmarks and stress tests documented in `PROJECT_MEMORY/PERFORMANCE/`.

## Checks Not Available in This Environment
- **Live Browser / WebGL QA**: No Chromium binary is installed in this container. Visual rendering, interactive clicks, LTR/RTL rendered screenshots, FPS, FCP/LCP, draw calls, Draco WASM decode timing, and WebGL VRAM were **not** measured here and must not be fabricated.
