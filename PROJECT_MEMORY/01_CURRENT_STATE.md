# Current Implementation State

*Last verified on 2026-12-20 (Session 22).*

## Snapshot
- **Visual Identity**: **Deep Specimen Observatory** museum-grade dark scientific theme (`#0B1117` canvas, `#121B25` surface, `#0E1620` 3D studio backdrop, `#2DD4BF` surgical teal primary accent, `#E2B86B` specimen brass secondary accent, `#E7DFCE`/`#E07A6B`/`#E5A95C`/`#8FB3B8` anatomy system tokens). Zero stray light classes in `src/components/`.
- **Languages**: `en` (**default**, LTR), `fr` (LTR), `ar` (RTL). `common.json` exact parity: **372 / 372 / 372 keys**. Dark-styled accessible `LanguageSelector.tsx` in header popover & settings radio cards.
- **Species (7 live)**: Dog (`132` nodes), Cat (`134`), Cow (`104`), Horse (`107`), Salmon (`39` procedural), Frog (`74` procedural), Human (`1,796` entries across 13 subsystems, Male/Female variants, 7 restored Z-Anatomy Draco GLBs + 10 verified procedural supplement meshes incl. Session 18 `human-skin-layers` 3-layer plaque).
- **Validated Totals**: **2,322** source structure IDs (`2,386` blocks verified in both runtime `validateAnatomyContent()` and `validate-content.mjs`, `2,386/2,386` covered, `0` errors / `0` warnings), **2,390** localized entries/locale, **210** lessons, **216** adaptive quizzes, **8** trilingual **Guided Anatomical Journeys** (`32` steps / `29` unique verified `structureId`s).
- **3D & Audio Assets**: `23` valid `glTF` v2 GLBs (`46.87 MiB`), local `/draco/` decoders (`745.5 KB`), `7` ES-imported editorial JPEG plates, `3` mastered `48 kHz` stereo `.ogg` + `.mp3` piano loops (`public/audio/`), and `public/sw.js` `anatomia-atlas-v4`.

## Active Architecture Highlights
- **Frame-0 Entry**: `HomeView` stays completely decoupled from Three.js (`hasWebGLRenderer: false`, reads `structureCounts.ts`), pairing with lightweight Canvas2D `LivingObservatoryCanvas`. All secondary views and `JourneyPlayer` load lazily.
- **Living Main Screen (`src/ambient/`)**: Home-only `pointer-events-none` Canvas2D simulation (`LivingObservatoryCanvas.tsx`, `ambientMoods.ts`, `ambientSimulation.ts`, `butterflyRenderer.ts`, `fireflyRenderer.ts`) synced to `MusicProvider` moods (`Discovery`/`Learning`/`Quiet Focus`), responsive to pointer movement/clicks, bounded by `PerformanceProfile`, paused on hidden tabs/open Journeys, disabled under `prefers-reduced-motion: reduce`, with persisted Settings toggle (`ambientPreferences.ts`).
- **Adaptive Piano Soundtrack (`src/audio/`)**: `MusicEngine.ts` + split `MusicProvider.tsx` (`enabled: false` default, equal-power crossfades, fade-in envelope, `.ogg -> .mp3` loader, `MusicController.tsx` + Settings controls).
- **Integrity & Validation**: Hierarchy-aware `validateStructureGraph()` (`src/services/contentValidator.ts`) + aligned CLI `scripts/validate-content.mjs` enforce `HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS` 1-to-1 builder parity, cycle/cross-species rejection, direct non-human mesh coverage, upward-only Human macro coverage, and `1,643/1,643` Human Z-Anatomy GLB node presence (`PROJECT_MEMORY/SCIENTIFIC_QUALITY/HUMAN_INTEGRITY_RECONCILIATION.md`).
- **Guided Journeys & Ethical Progression**: Lazy-loaded `JourneyPlayer.tsx`, `ProgressionToast.tsx`, backward-compatible `UserProgress` (`completedJourneys`, capped `recentStructures`, `lastActive`), pure XP + 6 localized mastery ranks (`computeProgressionSummary`).
- **3D Studio & Motion**: `AnatomyViewerEngine.ts` dark studio backdrop/fog (`0x0E1620`), subtle grid, `#2DD4BF` clip frame, `#E2B86B` hover mark, and `prefers-reduced-motion` instant camera framing guards. Zero `backdrop-filter` over WebGL.

## Verification Status (Session 22)
- `npx tsx scripts/test-ambient-atmosphere.ts`: **6/6 test suites | 0 failures**.
- `npx tsx scripts/test-audio-engine.ts`: **9/9 test suites | 0 failures**.
- `node scripts/validate-content.mjs`: **2,386 structures (2,386 covered, 10 procedural, 1,643 Z-Anatomy GLB leaves) | 0 errors | 0 warnings**.
- `node scripts/audit-en-localization.mjs`: **11/11 EN files | 0 errors | 0 warnings**.
- `node scripts/audit-educational-content.mjs --strict`: **0 technical-leak candidates**.
- Headless Chromium (`playwright-cli`): Verified `HomeView` animated Canvas2D overlay, exclusion from `Learn`/`Quizzes`/`Explorer`, `Settings` Off/Active toggle, `prefers-reduced-motion: reduce`, live `HTMLAudioElement` playback, and EN/FR/AR RTL `1440×900` + `390×844` (`0` errors, `0` overflow). Hardware GPU telemetry remains external.
- `tsc --noEmit` (`lint_applet`) & `vite build` (`compile_applet`): **0 errors**.
