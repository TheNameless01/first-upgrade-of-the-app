# Current Implementation State

*Last verified on 2026-12-20 (Session 16).*

## Snapshot
- **Visual Identity**: **Deep Specimen Observatory** museum-grade dark scientific theme (`#0B1117` canvas, `#121B25` surface, `#0E1620` 3D studio backdrop, `#2DD4BF` surgical teal primary accent, `#E2B86B` specimen brass secondary accent, `#E7DFCE`/`#E07A6B`/`#E5A95C`/`#8FB3B8` anatomy system tokens). Zero stray light classes in `src/components/`.
- **Languages**: `en` (**default**, LTR), `fr` (LTR), `ar` (RTL). `common.json` exact parity: **335 / 335 / 335 keys**. Dark-styled accessible `LanguageSelector.tsx` in header popover & settings radio cards.
- **Species (7 live)**: Dog (`132` nodes), Cat (`134`), Cow (`104`), Horse (`107`), Salmon (`39` procedural), Frog (`74` procedural), Human (`1,796` entries across 13 subsystems, Male/Female variants, 7 restored Z-Anatomy Draco GLBs + procedural supplements).
- **Validated Totals**: **2,322** source structure IDs (`2,386` blocks verified in `validate-content.mjs`, `0` errors / `0` warnings), **2,390** localized entries/locale, **210** lessons, **216** adaptive quizzes, **8** trilingual **Guided Anatomical Journeys** (`32` steps / `29` unique verified `structureId`s).
- **3D Assets**: `23` valid `glTF` v2 GLBs (`46.87 MiB`), local `/draco/` decoders (`745.5 KB`), `7` ES-imported editorial JPEG plates.

## Active Architecture Highlights
- **Frame-0 Entry**: `index-CJDWIVR1.js` = **797.1 KB raw** (`hasWebGLRenderer: false`), `<html lang="en" dir="ltr">`, `theme-color: #0B1117`. `55` JS chunks total. `HomeView` remains completely decoupled from Three.js (`structureCounts.ts`).
- **Guided Journeys & Ethical Progression**: Lazy-loaded `JourneyPlayer.tsx`, `ProgressionToast.tsx`, backward-compatible `UserProgress` (`completedJourneys`, capped `recentStructures`, `lastActive`), pure XP + 6 localized mastery ranks (`computeProgressionSummary`).
- **3D Studio & Motion**: `AnatomyViewerEngine.ts` dark studio backdrop/fog (`0x0E1620`), subtle grid, `#2DD4BF` clip frame, `#E2B86B` hover mark, and `prefers-reduced-motion` instant camera framing guards. Zero `backdrop-filter` over WebGL.

## Verification Status (Session 16)
- `node scripts/audit-en-localization.mjs`: **11/11 EN files | 0 errors | 0 warnings**.
- `node scripts/validate-content.mjs`: **2,386 structures (EN/FR/AR, 7 packs) | 0 errors | 0 warnings**.
- `node scripts/audit-educational-content.mjs --strict`: **0 technical-leak candidates**.
- `src/components/` light-class & WebGL backdrop audits: **0 stray light classes | 0 `backdrop-filter` over WebGL**.
- `src/education/journeys.ts` ID verification: **29/29 unique IDs verified real (0 missing)**.
- `tsc --noEmit` (`lint_applet`): **0 errors**.
- `vite build` (`compile_applet`): **Succeeded** (`55` JS chunks).
- **Browser Limitation**: No Chromium binary exists in this container; live WebGL screenshots, hover/focus visual checks, FPS, FCP/LCP, draw calls, and VRAM remain `unavailable`.
