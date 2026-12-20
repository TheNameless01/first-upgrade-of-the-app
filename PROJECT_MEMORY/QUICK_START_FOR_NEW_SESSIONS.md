# Quick Start for New Sessions — Anatomia Atlas

Start here before editing code. This brief points to single-source-of-truth docs without duplicating them.

## 1. Read First
1. `PROJECT_MEMORY/11_SESSION_HANDOVER.md` — latest verified state and immediate next step.
2. `PROJECT_MEMORY/FILE_INDEX.md` — complete map of source, assets, scripts, memory docs, and skills.
3. `PROJECT_MEMORY/04_CONTENT_AND_LOCALIZATION_STATUS.md` — exact EN/FR/AR coverage and curriculum table.
4. `PROJECT_MEMORY/09_DEVELOPMENT_RULES.md` — non-negotiable engineering, scientific, and parity guardrails.

## 2. Core Snapshot
- **Languages**: `en` (**default**, LTR), `fr` (LTR), `ar` (RTL); selector displays `English | Français | العربية`.
- **Entry (`src/App.tsx`)**: Frame-0 loads only `en/common.json`, `en/education.json`, and `HomeView` (`index-Jefx_MFn.js` = `777.4 KB` raw, `hasWebGLRenderer: false`). Secondary views, `vendor-three` (`1,595.9 KB`), FR/AR core bundles, anatomy catalogs, and all 21 `*_learning.json` packs load lazily.
- **Creatures (7)**: Dog, Cat, Cow, Horse (4 GLBs each), Salmon & Frog (procedural TS), Human (7 restored Z-Anatomy Draco GLBs, `18.09 MiB`, 13 subsystems, Male/Female variants, procedural supplements).
- **Content**: `2,322` validated source IDs (`2,390` localized entries/locale), `210` lessons, `216` adaptive quizzes, `33` locale JSON files.
- **Decoupled Controls**: `LearningLevel` (pedagogy), `QualityLevel` (rendering), and `PerformanceProfile` (`eco`/`balanced`/`high` resource budgets) are strictly independent.

## 3. Verification Commands
```bash
node scripts/audit-en-localization.mjs
node scripts/validate-content.mjs
node scripts/audit-educational-content.mjs --strict
npm run lint     # tsc --noEmit
npm run build    # Vite build into dist/
```
In AI Studio, run `lint_applet` and `compile_applet` together on final verification.

## 4. Key Specialty Folders
- Performance: `PROJECT_MEMORY/PERFORMANCE/` & `PROJECT_SKILLS/PERFORMANCE/`
- Educational standards: `PROJECT_MEMORY/EDUCATIONAL_CONTENT/` & `PROJECT_SKILLS/EDUCATIONAL_CONTENT/`
- Localization & memory skills: `PROJECT_SKILLS/26_english_academic_localization.md`, `27_translation_audit_and_qa.md`, `28_memory_and_handover_maintenance.md`

## 5. Critical Limits
- No Chromium binary exists in this container — live visual WebGL QA, FPS, FCP/LCP, and GPU VRAM remain `unavailable`.
- `public/sw.js` precaches shell, Draco decoders, and Dog GLBs eagerly; all other GLBs cache after first online visit.
- Preserve all 2,322 IDs, 3 locales, 210 lessons, 216 quizzes, and zero-clutter UI rules (no telemetry overlays, no unrequested AI features).
