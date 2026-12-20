# Quick Start for New Sessions — Anatomia Atlas

Start here before editing code. Concise pointers to single-source-of-truth docs.

## 1. Read First
1. `PROJECT_MEMORY/11_SESSION_HANDOVER.md` — latest verified state and immediate next step.
2. `PROJECT_MEMORY/UI_UX/DESIGN_SYSTEM.md` — **Deep Specimen Observatory** dark tokens & WebGL rules.
3. `PROJECT_MEMORY/LEARNING_EXPERIENCE/GUIDED_JOURNEYS.md` — 8 trilingual story journeys (`32` steps).
4. `PROJECT_MEMORY/FILE_INDEX.md` — complete map of source, assets, scripts, memory docs, and skills.
5. `PROJECT_MEMORY/09_DEVELOPMENT_RULES.md` — non-negotiable engineering, scientific, and parity guardrails.

## 2. Core Snapshot
- **Design System**: Deep Specimen Observatory (`#0B1117` canvas, `#121B25` surface, `#0E1620` 3D studio backdrop, `#2DD4BF` surgical teal, `#E2B86B` brass gold). Zero `backdrop-filter` over WebGL.
- **Languages**: `en` (**default**, LTR), `fr` (LTR), `ar` (RTL); `common.json` **335/335/335** keys.
- **Entry (`src/App.tsx`)**: Frame-0 loads only `en/common.json`, `en/education.json`, and `HomeView` (`index-DJFzcBgr.js` = `789.0 KB` raw, `hasWebGLRenderer: false`). Secondary views, `JourneyPlayer`, FR/AR bundles, anatomy catalogs, and all 21 `*_learning.json` packs load lazily.
- **Creatures (7)**: Dog, Cat, Cow, Horse (4 GLBs each), Salmon & Frog (procedural TS), Human (7 restored Z-Anatomy Draco GLBs, `18.09 MiB`, 13 subsystems, Male/Female variants, 10 verified procedural supplement IDs).
- **Content**: `2,322` source IDs (`2,386` verified blocks, `2,386/2,386` mesh/descendant covered, `2,390` localized entries/locale), `210` lessons, `216` adaptive quizzes, `8` Guided Journeys (`29/29` real IDs), `33` locale JSON files.
- **Ethical Progression**: Backward-compatible `anatomia_user_progress_v1` with pure XP + 6 localized mastery ranks (`Observer` → `Curator`), recent discoveries timeline, and non-blocking `ProgressionToast`.

## 3. Verification Commands
```bash
node scripts/audit-en-localization.mjs
node scripts/validate-content.mjs
node scripts/audit-educational-content.mjs --strict
npm run lint     # tsc --noEmit
npm run build    # Vite build into dist/
```
In AI Studio, run `lint_applet` and `compile_applet` together on final verification.

## 4. Key Specialty Folders & Documentation
- Public GitHub & Developer Docs: `README.md` and `docs/` (`14` verified screenshots in `docs/assets/screenshots/`)
- Design, UX & Motion: `PROJECT_MEMORY/UI_UX/` (`DESIGN_SYSTEM.md`, `UX_AUDIT.md`, `MOTION_DESIGN.md`, `LANGUAGE_SELECTOR.md`)
- Journeys & Progression: `PROJECT_MEMORY/LEARNING_EXPERIENCE/` (`GUIDED_JOURNEYS.md`, `ENGAGEMENT_AND_PROGRESSION.md`)
- Scientific audit & reconciliation: `PROJECT_MEMORY/SCIENTIFIC_QUALITY/` (`ANATOMY_AUDIT.md`, `HUMAN_INTEGRITY_RECONCILIATION.md`)
- Performance & Education standards: `PROJECT_MEMORY/PERFORMANCE/` & `PROJECT_MEMORY/EDUCATIONAL_CONTENT/`

## 5. Critical Limits
- Headless Chromium (`chrome-headless-shell 155`) SwiftShader WebGL rendering and EN/FR/AR RTL layouts were verified in Session 19; hardware GPU FPS, FCP/LCP, and VRAM remain unmeasured here.
- Preserve all 2,322 IDs, 3 locales, 210 lessons, 216 quizzes, `.anatomia-viewport-ltr`, and zero `backdrop-filter` over WebGL.
