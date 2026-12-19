# Recommended Next Steps

1. **Live Browser Visual QA**: Open the app in a desktop browser with WebGL and visually inspect all 6 species (**Dog**, **Salmon**, **Cat**, **Cow**, **Horse**, **Frog**), Cardiac Window ON/OFF (especially Frog's 3-chambered heart with translucent lungs), Beginner/Intermediate/Advanced levels, FR (LTR) and AR (RTL), Learning Center rich lesson cards & system filters, and Quizzes modes (`level`, `cumulative`, `review-wrong`, `short-answer`, `species-compare`, 6-step `sequence-order`, and topic breakdown summary). Automated headless screenshot capture is unavailable in this container.
2. **Human (*Homo sapiens*)**: Integrate real GLBs from `nqwrc/3d-anatomy` (7 GLBs available) into the final `awaiting-assets` slot when prioritized.
3. **Desktop Packaging**: Initialize Tauri (`src-tauri/`) when Windows desktop packaging is requested.
4. **Expanded Deep Anatomy Assets**: When higher-resolution veterinary or micro-CT amphibian scans become available (e.g. heart chambers/valves, peripheral vessels/nerves, female canine/feline reproductive organs, open-license *Rana*/*Xenopus* GLB), integrate them following the existing provenance & Cardiac Window standards.
