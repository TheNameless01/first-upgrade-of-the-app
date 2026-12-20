# Current Implementation State

*Last verified on 2026-12-20 (Session 14).*

## Snapshot
- **Languages**: `en` (**default**, LTR), `fr` (LTR), `ar` (RTL). Selector labels: `English | Français | العربية`. Saved user locale preferences are preserved.
- **Species (7 live)**: Dog (`132` nodes), Cat (`134`), Cow (`104`), Horse (`107`), Salmon (`39` procedural), Frog (`74` procedural), Human (`1,796` entries across 13 subsystems, Male/Female variants, 7 restored Z-Anatomy Draco GLBs + procedural supplements).
- **Validated Totals**: **2,322** source structure IDs (`0` errors, `0` warnings; `2,386` runtime entries including supplements), **2,390** localized catalog entries per language (`1,796` Human + `594` non-human), **210** lessons (`30` per species), **216** adaptive quizzes (`30` per non-human species, `36` Human).
- **3D Assets**: `23` valid `glTF` v2 GLBs (`46.87 MiB`), local `/draco/` decoders (`745.5 KB`), `7` ES-imported editorial JPEG plates.

## Active Architecture Highlights
- **Frame-0 Entry**: `index-Jefx_MFn.js` = **777.4 KB raw** (`hasWebGLRenderer: false`), `<html lang="en" dir="ltr">`. `vendor-three-BRJERzYE.js` (`1,595.9 KB`) and all 50 JS chunks are split cleanly.
- **Lazy i18n Loading**: `src/i18n/I18nProvider.tsx` eagerly bundles only `en/common.json` + `en/education.json`; `fr`/`ar` core bundles, all `anatomy.json` / `human_anatomy.json`, and all **21** `*_learning.json` packs load on demand with in-flight deduplication and O(1) cache maps.
- **Performance Guardrails**: All 12 Session 9/10 optimizations remain active (see `PROJECT_MEMORY/PERFORMANCE/`).

## Verification Status (Session 14)
- `node scripts/audit-en-localization.mjs`: **11/11 EN files | 0 errors | 0 warnings**.
- `node scripts/validate-content.mjs`: **2,322 structures (EN/FR/AR, 7 packs) | 0 errors | 0 warnings**.
- `node scripts/audit-educational-content.mjs --strict`: **0 technical-leak candidates**.
- `npm run lint` (`tsc --noEmit`): **0 errors**.
- `npm run build` (`compile_applet`): **Succeeded** (`50` JS chunks).
- **Browser Limitation**: No Chromium binary exists in this container; live WebGL screenshot QA, FPS, FCP/LCP, draw calls, and VRAM remain `unavailable`.
