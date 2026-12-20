# Session Handover Summary

*Updated 2026-12-20 (End of Session 22 — Living Main Screen: Interactive Butterflies & Fireflies).*

## Read First
1. `PROJECT_MEMORY/QUICK_START_FOR_NEW_SESSIONS.md`
2. `README.md`, `docs/ARCHITECTURE.md`, and `public/audio/PROVENANCE.md`
3. `PROJECT_MEMORY/SCIENTIFIC_QUALITY/HUMAN_INTEGRITY_RECONCILIATION.md`
4. `PROJECT_MEMORY/UI_UX/DESIGN_SYSTEM.md`
5. `PROJECT_MEMORY/06_VALIDATION_AND_TESTS.md`

## Verified Current State
- **Rendered Original Piano Soundtrack (`public/audio/` & `src/audio/`)**: `scripts/render-audio-tracks.mjs` rendered all three seamless `48 kHz` stereo tracks (`the-unknown.{ogg,mp3}`, `the-study.{ogg,mp3}`, `quiet-focus.{ogg,mp3}`) using `FluidSynth 2.3.1` + `MuseScore_General_Full.sf3` (`MIT`) + `FFmpeg` EBU R128 mastering (`PROVENANCE.md`), paired with `MusicEngine` fade-in envelope, `.ogg -> .mp3` fallback, and `public/sw.js` `anatomia-atlas-v4` synthesized `206` byte-range audio responses. Live `HTMLAudioElement` playback (`Playing`, `Transitioning`, `Pause`, `Mute`, `Settings` preservation, `Disable`) verified in headless Chromium (`0` errors).
- **Living Main Screen (`src/ambient/`)**: Added interactive, Observatory-harmonized Canvas2D butterflies ([`butterflyRenderer.ts`](../src/ambient/butterflyRenderer.ts)) and warm glowing fireflies + click ripples ([`fireflyRenderer.ts`](../src/ambient/fireflyRenderer.ts)) mounted **only** on `HomeView` (`pointer-events-none`, DPR `<= 2`, zero duplicate WebGL contexts).
  - **Physics & Interaction**: Organic curved wing-beat flights with intermittent hovers/turns/exit intervals; pointer swirl/attraction on fireflies and shy/investigation steering on butterflies; expanding light ripples on click that brighten/gather fireflies and gently scatter butterflies.
  - **Music Sync, Performance & Accessibility**: Subscribes to `useMusic()` and smoothly interpolates behavior across *Discovery*, *Learning*, and *Quiet Focus*; scales particle counts to `PerformanceProfile` (`eco`/`balanced`/`high`) and viewport size; pauses cleanly when hidden or when a Guided Journey modal is open; honors `prefers-reduced-motion: reduce`; persisted opt-out toggle in **Settings** (`anatomia_ambient_life_v1`) localized across EN/FR/AR RTL (`common.json` = 372/372/372 keys).

## Last Verification Results (All Passing)
- `npx tsx scripts/test-ambient-atmosphere.ts`: **6 test suites | 0 failures** (mood scaling, profile/viewport budgets, phase scheduler, smooth interpolation, click/pointer physics, localStorage persistence).
- `npx tsx scripts/test-audio-engine.ts`: **9 test suites | 0 failures** (including real `OggS` & `MP3` file headers & sizes).
- Headless Chromium live UI & Canvas check (`playwright-cli`): Verified non-blank animated pixels on `HomeView`, `pointerEvents: none`, exclusion from `Learn` / `Quizzes` / `Explorer`, `Settings` `Off`/`Active` toggle persistence, `prefers-reduced-motion: reduce` disablement, desktop `1440×900` & mobile `390×844` EN/FR/AR RTL (`dir="rtl"`, `0` overflow, `0` errors).
- `npm run validate`: **2,386 structures | 0 errors | 0 warnings**.
- `node scripts/audit-en-localization.mjs`: **11/11 EN files | 0 errors | 0 warnings**.
- `node scripts/audit-educational-content.mjs --strict`: **0 candidates**.
- `lint_applet` (`tsc --noEmit`) & `compile_applet` (`vite build`): **0 errors**.

## Open Risks / Environment Limits
- **Hardware GPU Telemetry & Backlog**: Hardware GPU FPS/VRAM, FR/AR Z-Anatomy leaf edits (75+), and NC license clauses remain documented for future specialized passes.

## Immediate Next Step
1. Address optional content/licensing backlog items in `PROJECT_MEMORY/10_NEXT_STEPS.md` as needed.
