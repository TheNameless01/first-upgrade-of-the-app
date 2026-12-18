# Recommended Next Steps

1. **Live Browser Visual QA**: Open the app in a desktop browser with WebGL and visually inspect all 5 species (**Dog**, **Salmon**, **Cat**, **Cow**, **Horse**), Cardiac Window ON/OFF, Beginner/Intermediate/Advanced levels, FR (LTR) and AR (RTL), Learning Center rich lesson cards & system filters, and Quizzes modes (`level`, `cumulative`, `review-wrong`, `short-answer`, `species-compare`, 6-step `sequence-order`, and topic breakdown summary). Automated headless screenshot capture is unavailable in this container.
2. **Human (*Homo sapiens*) & Frog (*Rana temporaria*)**: Integrate real GLBs into the existing `awaiting-assets` slots when prioritized (`nqwrc/3d-anatomy` holds human GLBs).
3. **Desktop Packaging**: Initialize Tauri (`src-tauri/`) when Windows desktop packaging is requested.
4. **Expanded Deep Anatomy Assets**: When higher-resolution veterinary scans become available (e.g. heart chambers/valves, peripheral vessels/nerves, female canine/feline reproductive organs), integrate them following the existing provenance & Cardiac Window standards.
