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

## 4. Session 10 Stress-Test & Verification Results (Executed in Node / Disk)
### A. GLB LRU Cache (`src/viewer/glbLoader.ts` with mocked `fetch` & real disk GLB byte sizes)
| Test Case | Measured Result |
| --- | --- |
| 5 concurrent requests (same uncached Human GLB) | `1` fetch call (in-flight dedup verified) |
| Cache hit + `buffer.slice(0)` isolation | `0` extra fetches; consumer mutation did not alter cached byte (`0x67`) |
| All 7 Human GLBs (`18.09 MiB`) in `balanced` (`24 MiB`) | `7` entries retained; reopen = `0` extra fetches |
| All 5 GLB species (`46.87 MiB`) in `balanced` (`24 MiB`) | Bounded to `11` entries / `23.26 MiB` (`<= 24 MiB`); MRU Human retained, LRU Dog evicted |
| All 5 GLB species (`46.87 MiB`) in `high` (`56 MiB`) | `23` entries / `46.87 MiB` retained; reopen = `0` extra fetches |
| Dynamic shrink `high -> balanced -> eco` | `23 (46.87 MiB) -> 11 (23.26 MiB) -> 0 (0 B)` |
| `eco` (`0 B` budget) 2 sequential loads | `2` fetches, `0` entries cached |
| Simulated offline fetch failure + retry | Threw cleanly, cleared `inFlightBufferRequests`, recovered & cached on retry |

### B. Disk Assets, Chunk Integrity & Dataset Stress
- **GLB headers (`public/models/`)**: 23/23 valid `glTF` v2 headers matching exact byte sizes — Dog `9.09 MiB` (4), Cat `7.83 MiB` (4), Cow `6.68 MiB` (4), Horse `5.17 MiB` (4), Human `18.09 MiB` (7), Total **`46.87 MiB`** (`49,141,864 B`).
- **Draco decoders (`public/draco/`)**: 3 files, `745.5 KB` (`763,341 B`).
- **Registry & SW references**: `23/23` registry GLB URLs exist; `9/9` SW `CORE_ASSETS` URLs exist.
- **Locale packs**: FR (`11` files, `2,492.2 KB`) & AR (`11` files, `2,969.9 KB`) — `594` anatomy, `1,796` human, `210` lessons, `216` quizzes each.
- **`structureCounts.ts` drift check**: `0` mismatches across 7 species × 3 levels (`dog 15/43/102`, `salmon 10/22/33`, `cat 17/39/106`, `cow 22/52/86`, `horse 18/53/90`, `frog 22/48/62`, `human 34/118/1653`).
- **`structures.ts` stress**: `30×(7×3)` level cycles (`79,350` items) in **`0.87 ms`**; `2,000×5` hierarchy/lookup/color ops in **`9.58 ms`**; FR+AR Human Advanced (`1,653` structs) index build in **`108.51 ms`**; `200` bilingual scans (`11,417` hits) in **`68.27 ms`**.
- **I18n loader boolean guard**: Concurrent FR anatomy `[true, false, false]`, cached revisit `false`; FR human `[true, false]`, revisit `false`; FR dog learning `[true, false]`, revisit `false`; AR core & all learning first/revisit `true / false`; snapshot `2,390` FR / `2,390` AR entries.

## 5. Browser Runtime Metrics (Honest Availability Disclosure)
| Metric | Status |
| --- | --- |
| Live FPS (idle / orbit / explode) | `unavailable` (no Chromium/Playwright binary in container) |
| First Contentful Paint / LCP | `unavailable` (no headless browser binary in container) |
| WebGL draw calls / GPU VRAM | `unavailable` (no headless browser binary in container) |
| Draco WASM decode latency | `unavailable` (no headless browser binary in container) |
| Main-thread long tasks | `unavailable` (no headless browser binary in container) |
