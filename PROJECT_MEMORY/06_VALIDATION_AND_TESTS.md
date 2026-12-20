# Validation and Tests

*Last executed on 2026-12-20 (Session 16).*

## Automated CLI & Build Suite
| Check | Command / Tool | Result | Notes |
|---|---|---|---|
| English Localization Audit | `node scripts/audit-en-localization.mjs` | **PASS** (`0` errors, `0` warnings) | `11/11` EN files, `2,322` source IDs, `2,390` localized entries, `210` lessons, `216` quizzes |
| Trilingual Content Integrity | `node scripts/validate-content.mjs` | **PASS** (`0` errors, `0` warnings) | `2,386` structures checked across EN/FR/AR, all 7 learning packs, full `relatedIds` graph check |
| Learner-Facing Prose Audit | `node scripts/audit-educational-content.mjs --strict` | **PASS** (`0` candidates) | Zero technical/dev leaks across FR/AR curricula; `210/210` textbook references |
| `common.json` Key Parity | Node flat-key diff (`en`/`fr`/`ar`) | **PASS** (`335/335/335`) | `0` missing / `0` extra keys in FR & AR |
| Guided Journeys ID Check | Node cross-check vs `src/anatomy/` + `en` locale | **PASS** (`29/29` unique IDs) | All `32` journey steps reference real validated anatomical structures |
| Dark Palette & WebGL Backdrop Audit | `grep` across `src/components/` | **PASS** (`0` matches) | Zero stray light Tailwind classes; zero `backdrop-filter`/`backdrop-blur` over WebGL |
| Runtime Content Integrity Validator | `src/services/contentValidator.ts` + `ANATOMICAL_STRUCTURES` coverage check | **PASS** (`2,386/2,386` covered, `0` missing) | Fixed hierarchy-aware descendant mesh check, procedural supplement `meshIdentifiers`, and reparented 28 vertebral/valve leaves in `humanZaCatalogData.json` |
| TypeScript Check | `lint_applet` (`tsc --noEmit`) | **PASS** (`0` errors) | Clean strict type-check |
| Production Build | `compile_applet` (`vite build`) | **PASS** | `55` JS chunks; entry has `hasWebGLRenderer: false`; `dist/index.html` `<html lang="en" dir="ltr">`, `theme-color="#0B1117"` |

## Earlier Verified Baseline (Sessions 10 & 12)
- `23/23` GLBs valid `glTF` v2 headers (`46.87 MiB`); Human `7/7` Draco GLBs `HTTP 200 OK` + `/draco/*` decoders `200 OK`; `2,827/2,827` raw Human nodes mapped to `1,643` leaves.

## Checks Not Available in This Environment
- **Live Browser / WebGL QA**: No Chromium binary is installed in this container. Visual rendering, hover/focus/popover/RTL screenshots, dark studio lighting aesthetics on actual GLBs, FPS, FCP/LCP, draw calls, Draco WASM decode timing, and WebGL VRAM were **not** measured here and must not be fabricated.
