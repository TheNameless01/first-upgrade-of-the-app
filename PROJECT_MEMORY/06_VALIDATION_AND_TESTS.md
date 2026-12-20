# Validation and Tests

*Last executed on 2026-12-20 (Session 20).*

## Automated CLI & Build Suite
| Check | Command / Tool | Result | Notes |
|---|---|---|---|
| Adaptive Music Engine & Scores | `npx tsx scripts/test-audio-engine.ts` | **PASS** (`9/9` suites, `0` failures) | Equal-power law, route context mapping, autoplay guard, rapid transition cancellation, mute/pause/manual preservation, `.ogg/.m4a/.mp3` fallback, MIDI headers |
| English Localization Audit | `node scripts/audit-en-localization.mjs` | **PASS** (`0` errors, `0` warnings) | `11/11` EN files, `2,322` source IDs, `2,390` localized entries, `210` lessons, `216` quizzes |
| Trilingual Content + Graph + GLB Parity | `node scripts/validate-content.mjs` | **PASS** (`0` errors, `0` warnings) | `2,386` structures (`2,386` covered, `10` procedural builder-verified, `1,643/1,643` Z-Anatomy GLB leaves verified in binary headers), cycles/cross-species/`relatedIds` checked |
| Runtime Content Integrity Validator | `validateAnatomyContent()` + `validateStructureGraph()` | **PASS** (`2,386/2,386` covered, `0` errors, `0` warnings) | Tested against real `ANATOMICAL_STRUCTURES` + 6 adversarial negative test cases |
| Procedural 3D Supplement Check | Headless Three.js builder audit (`humanSupplementBuilder.ts`) | **PASS** (`10/10` exact IDs) | All `10` `HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS` (including `human-skin-layers` 3-layer plaque) built with aligned bounding boxes |
| Learner-Facing Prose Audit | `node scripts/audit-educational-content.mjs --strict` | **PASS** (`0` candidates) | Zero technical/dev leaks across FR/AR curricula; `210/210` textbook references |
| Documentation & Screenshot Link Audit | Node relative link/anchor/image validator | **PASS** (`13` files, `0` errors) | Verified every relative link, image path, and GitHub anchor across `README.md` and `docs/*.md` |
| Headless Chromium UI, WebGL & Audio State QA | `playwright-cli` + `chrome-headless-shell` | **PASS** (`0` errors) | Verified `1440×900` + `390×844` EN/FR/AR RTL headers (`0` overflow), all views, `MusicController`, `Settings` Soundtrack, & missing-asset fallback |
| TypeScript Check | `lint_applet` (`tsc --noEmit`) | **PASS** (`0` errors) | Clean strict type-check |
| Production Build | `compile_applet` (`vite build`) | **PASS** | `hasWebGLRenderer: false` on entry chunk; `dist/index.html` `<html lang="en" dir="ltr">`, `theme-color="#0B1117"` |

## Earlier Verified Baseline (Sessions 10, 12, 16 & 19)
- `23/23` GLBs valid `glTF` v2 headers (`46.87 MiB`); Human `7/7` Draco GLBs `HTTP 200 OK` + `/draco/*` decoders `200 OK`; `common.json` parity `374/374/374`; Journey IDs `29/29`; Dark palette & WebGL backdrop audits `0` matches; `14/14` visual screenshots captured (`docs/assets/screenshots/`).

## Checks Not Available in This Environment
- **Hardware GPU Telemetry**: Hardware-accelerated GPU FPS, FCP/LCP, draw calls, Draco WASM timing, and VRAM require a hardware-accelerated desktop browser.
- **Live Acoustic Piano Playback Audibility**: External Lyria 4 API or studio SoundFont rendering is unavailable in-container; `.ogg/.m4a/.mp3` master audio playback quality awaits external audio generation into `public/audio/`.
