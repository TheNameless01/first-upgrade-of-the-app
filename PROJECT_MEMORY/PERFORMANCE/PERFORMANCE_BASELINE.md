# Performance Baseline Report

*Measured on 2026-12-19 prior to Session 9 optimization pass.*
*Environment: Linux container, Node.js v22.24.0, Vite 8.3.0, Three.js 0.187.0. No headless Chromium/Playwright binary available.*

## 1. Initial Production Bundle Baseline (`dist/assets/`)

| Asset | Raw Size | Gzip Size | Notes |
| --- | ---: | ---: | --- |
| `index-6ltG6peA.js` | **9,001.9 KB** (8.79 MB) | **1,216.6 KB** (1.19 MB) | Monolithic bundle: ALL FR+AR JSON, Three.js, all 8 views |
| `index-BT57mUGs.css` | 45.4 KB | 7.6 KB | Tailwind CSS |
| `salmonAdvancedBuilder-BEqcikqI.js` | 4.9 KB | 1.6 KB | Only existing dynamic chunk |
| `draco_decoder-fzg4nYZr.js` | 702.5 KB | 145.3 KB | Bundled Draco fallback |
| `draco_decoder-C32yEggz.wasm` | 279.0 KB | 86.6 KB | Emitted Draco WASM |
| `draco_decoder-Z1_iN-Ht.wasm` | 187.9 KB | 62.0 KB | Duplicate/second Draco WASM |
| `draco_wasm_wrapper-*.js` (×2) | 114.5 KB | 23.1 KB | Duplicate Draco wrappers |
| 7 Editorial JPG Plates | 4,211.6 KB | 4,211.6 KB | Bundled into `dist/assets/` via ES imports |
| **Total `dist/assets/`** | **14.21 MB** | **5.62 MB** | — |

Verified inside monolithic `index-6ltG6peA.js`:
- Contains Arabic `human_anatomy.json` (`الشق الجانبي`): **true**
- Contains French `human_anatomy.json` (`Sillon latéral`): **true**
- Contains Three.js `WebGLRenderer` & `DRACOLoader`: **true**
- Contains `@google/genai`: **false** (tree-shaken out)

## 2. Raw Source Dataset & Asset Sizes

| Category | Size | Breakdown |
| --- | ---: | --- |
| `src/i18n/locales/fr/` | 2.5 MB | `human_anatomy.json` (1.7M), `anatomy.json` (473K), 7 learning JSONs (304K), `education.json` (21K), `common.json` (13K) |
| `src/i18n/locales/ar/` | 3.0 MB | `human_anatomy.json` (2.0M), `anatomy.json` (552K), 7 learning JSONs (364K), `education.json` (26K), `common.json` (16K) |
| `src/anatomy/` | 1.1 MB | `humanZaCatalogData.json` (660K), 7 hierarchies + mappings (~450K) |
| `public/draco/` | 746 KB | `draco_decoder.js` (501K), `draco_decoder.wasm` (188K), `draco_wasm_wrapper.js` (58K) |
| `public/models/human/` | 19.0 MB | 7 Draco GLBs (`cardiovascular` 5.4M, `muscular` 4.3M, `nervous` 3.7M, `skeletal` 1.8M, `visceral` 1.8M, `joints` 901K, `lymphatic` 410K) |
| `public/models/dog/` | 9.2 MB | 4 Meshopt GLBs |
| `public/models/cat/` | 8.1 MB | 4 Meshopt GLBs |
| `public/models/cow/` | 6.7 MB | 4 Meshopt GLBs |
| `public/models/horse/` | 5.2 MB | 4 Meshopt GLBs |

## 3. Data & Indexing Micro-Benchmarks (Node.js v22, 2,386 Total Structures)

| Operation | Baseline | Root Cause |
| --- | ---: | --- |
| `dog` / `salmon` / `cat` / `cow` / `horse` / `human` / `frog` 4× filter | 0.78 / 0.54 / 0.46 / 0.59 / 0.57 / 1.22 / 0.34 ms | Linear `.filter()` over all 2,386 entries |
| FR `anatomy.structures` object spread | 4.77 ms | Synchronous spread of ~2,386 entries for both FR and AR at boot |
| 100× linear FR Human Advanced search | **113.31 ms** | Full linear scan per keystroke (without NFD normalization; even slower with normalization in UI) |
| 50×3 `resolveStructureForLevel(macro → advanced)` | **16.39 ms** | BFS scanning all 2,386 structures per queue node |
| 500× `getStructureChildren('human-skel-cranium')` | **32.30 ms** | Linear `.filter()` over all 2,386 structures |
| Node process memory (after importing FR anatomy + hierarchies) | 207.4 MB RSS / 20.2 MB heapUsed | — |

## 4. Browser Runtime Metrics (Unavailable in Container)

Because no headless browser binary (`chromium`, `google-chrome`, `playwright`) is installed in this container, the following live browser metrics are explicitly marked **unavailable** (not estimated or invented):

- Initial browser FCP / LCP / TTI: **unavailable**
- Time to first useful 3D frame (per creature): **unavailable**
- Live GLB network & decode wall time (per creature): **unavailable**
- Creature-switch & level-switch wall time: **unavailable**
- Browser FPS (idle / orbiting / Human complex scene): **unavailable**
- GPU VRAM / WebGL draw calls / WebGL heap: **unavailable**
- Interactive raycast hover latency: **unavailable**

See [PERFORMANCE_AUDIT.md](./PERFORMANCE_AUDIT.md) for identified bottlenecks and [OPTIMIZATION_LOG.md](./OPTIMIZATION_LOG.md) for implemented improvements.
