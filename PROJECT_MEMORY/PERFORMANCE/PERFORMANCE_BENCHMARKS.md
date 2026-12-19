# Performance Benchmarks — Before vs After

All numbers below were measured directly in the build container (`/app/applet`) using identical commands before and after Session 9 optimizations. No runtime metrics are estimated or fabricated.

## 1. Bundle Size (`dist/assets/` — Vite Production Build)
| Metric | Before | After | Delta |
| --- | ---: | ---: | ---: |
| Entry chunk `index-*.js` (raw) | **9,001.9 KB** (8.79 MB) | **775.7 KB** (0.76 MB) | **-91.4%** |
| Entry chunk `index-*.js` (gzip) | **1,216.6 KB** (1.19 MB) | **146.2 KB** (0.14 MB) | **-88.0%** |
| `vendor-three-*.js` (lazy Three.js) | bundled in entry | **1,593.6 KB raw / 321.8 KB gz** | split out |
| `structures-*.js` (lazy catalog) | bundled in entry | **944.7 KB raw / 87.9 KB gz** | split out |
| `human_anatomy` FR chunk (lazy) | bundled in entry | **1,631.1 KB raw / 121.0 KB gz** | split out |
| `human_anatomy` AR chunk (lazy) | bundled in entry | **1,975.7 KB raw / 127.6 KB gz** | split out |
| `anatomy` FR / AR chunks (lazy) | bundled in entry | **440.2 KB / 518.8 KB raw** | split out |
| Per-species learning packs (14 lazy) | bundled in entry | **27.5–69.5 KB raw each** | split out |
| `hasWebGLRenderer` in entry | `true` | **`false`** | clean |
| `hasArabicUI` in entry | `true` | **`false`** | clean |
| `hasGenAI` in entry | `false` | **`false`** | clean |
| Total `dist/assets/` (all emitted files) | 14.21 MB raw / 5.62 MB gz | 14.24 MB raw / 5.54 MB gz | -0.08 MB gz (same content, split into 49 chunks) |

## 2. Node Micro-Benchmarks (`src/anatomy/structures.ts` — 2,386 Total Structures)
| Benchmark | Before | After | Speedup / Delta |
| --- | ---: | ---: | ---: |
| `100× FR Human Advanced search` (1,653 items) | 113.31 ms | **32.80 ms** (+7.66 ms 1× index build) | **3.45× faster (-71.1%)** |
| `50×3 resolveStructureForLevel` | 16.39 ms | **0.50 ms** | **32.8× faster (-96.9%)** |
| `500× getStructureChildren('human-skel-cranium')` | 32.30 ms | **0.25 ms** | **129.2× faster (-99.2%)** |
| `500× getStructureAncestors('human-skel-cranium')` | unmeasured | **0.18 ms** | memoized O(1) |
| Node process RSS | 207.4 MB | **183.2 MB** | **-24.2 MB** |
| Node `heapUsed` | 20.2 MB | **17.7 MB** | **-2.5 MB** |

## 3. Content & Build Integrity Verification
- `tsc --noEmit` (`lint_applet`): **PASS** (0 errors)
- Vite production build (`compile_applet`): **PASS**
- `node scripts/validate-content.mjs`: **PASS** (`2322 structures checked | 0 errors | 0 warnings`)
- Structure counts unchanged: Dog `132`, Salmon `39`, Cat `134`, Cow `104`, Horse `107`, Human `1,796`, Frog `74` (**2,386 total**).

## 4. Browser Runtime Metrics (Honest Availability Disclosure)
| Metric | Status |
| --- | --- |
| Live FPS (idle / orbit / explode) | `unavailable` (no Chromium/Playwright binary in container) |
| First Contentful Paint / LCP | `unavailable` (no headless browser binary in container) |
| WebGL draw calls / GPU VRAM | `unavailable` (no headless browser binary in container) |
| Draco WASM decode latency | `unavailable` (no headless browser binary in container) |
