# Known Issues and Environment Limitations

*Compact list of verified open issues. Historical rejections remain in `08_KNOWN_ISSUES_AND_REJECTIONS.md`.*

## Verified Limitations
1. **Hardware GPU Telemetry Unavailable in Container**: Live UI and WebGL rendering across all 14 views (including EN/FR/AR RTL) were visually verified in headless Chromium (`chrome-headless-shell 155.0.8059.12` via SwiftShader software WebGL in Session 19). Hardware-accelerated FPS, frame time, draw calls, FCP/LCP, and GPU VRAM remain unmeasured here; measure on target desktop GPUs when profiling hardware performance.
2. **No `.git` Repository in Workspace**: Git history is unavailable inside `/app/applet`. Human `humanMacroSpecs.ts` (153 specs), `humanSupplementBuilder.ts`, and `human_anatomy_plate_fullbleed_1797775725602.jpg` (`1200×896`) are verified reconstructed equivalents (legacy `human_anatomy_plate_1797676140197.jpg` is absent).
3. **Non-Commercial Asset Clauses**: Dog (`public/models/dog/skeletal.glb`) and Human (`public/models/human/*.glb` — Dundee Inner Ear `CC BY-NC-SA 4.0`, lissiecowley Kidney `CC BY-NC 4.0`) include NC clauses. Resolve licensing before any commercial distribution.
4. **Offline First-Load Scope**: `public/sw.js` precaches app shell, Draco decoders, and **Dog GLBs only**. Cat, Cow, Horse, Human GLBs (`37.77 MiB`) and unvisited lazy JS chunks require one prior online load before offline use.
5. **Duplicate Draco Assets in Build Output**: Vite emits Draco decoder assets under `dist/assets/` alongside `public/draco/` (`745.5 KB`). Left untouched until live offline decoding is verified.
6. **Arabic Explanation Depth Variance**: Arabic lesson explanations are concise relative to French/English on Frog (`AR/FR 0.38`) and Dog/Salmon/Human (`0.47–0.49`) — optional future depth expansion.
7. **Procedural Human Supplements**: Translucent skin envelope and female pelvic reproductive organs are `educational-schematic` procedural models aligned to Z-Anatomy landmarks rather than scanned meshes.
8. **Garbled FR/AR Z-Anatomy Leaf Names (75+ entries)**: Token-by-token machine-translated strings in `src/i18n/locales/{fr,ar}/human_anatomy.json` (e.g., `"Profond partie de tibial collatéral ligament"`). Tracked in `PROJECT_MEMORY/SCIENTIFIC_QUALITY/ANATOMY_AUDIT.md` for a dedicated TA/domain editorial pass.
9. **Boilerplate EN `importance` Fields (106 entries)**: Scientifically harmless generic `importance` lines in `src/i18n/locales/en/anatomy.json` (primarily `horse-skel-*`). Optional future enrichment pass.
10. **Pending Studio Piano Audio Renders (`public/audio/`)**: Container lacks `GEMINI_API_KEY` (Lyria 4) and local SoundFont piano synthesizers. Original MIDI scores and mastering specs (`*.mid`, `*.spec.json`, `PROVENANCE.md`) plus the complete `MusicEngine` fallback UI are in place; `.ogg`/`.m4a`/`.mp3` audio files must be rendered externally and copied into `public/audio/*` before audible acoustic playback occurs.
