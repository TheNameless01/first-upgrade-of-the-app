# Next Steps (Prioritized)

1. **Hardware GPU Profiling**: Capture real hardware-accelerated FPS, frame times, draw calls, FCP/LCP, and GPU VRAM telemetry across desktop/mobile GPUs when profiling production releases (functional WebGL/UI/audio/ambient flows already verified in headless Chromium).
2. **Optional Lazy-Splitting of `journeys.ts`**: If entry bundle size becomes a concern, split full step narratives out of `src/education/journeys.ts` into a lazy chunk (still `hasWebGLRenderer: false`).
3. **FR/AR Z-Anatomy Nomenclature Editorial Pass**: Review and rewrite the **75+** token-by-token machine-translated FR/AR Z-Anatomy leaf names documented in `PROJECT_MEMORY/SCIENTIFIC_QUALITY/ANATOMY_AUDIT.md`.
4. **Optional EN `importance` Enrichment & Arabic Depth Expansion**: Replace the **106** generic boilerplate `importance` lines in `en/anatomy.json` and enrich Arabic lesson explanations on Frog/Dog/Salmon/Human.
5. **Commercial Licensing Review (If Applicable)**: Before any commercial release, review or replace NC-licensed Dog (`skeletal.glb`) and Human (Dundee Inner Ear, lissiecowley Kidney) sub-components.
