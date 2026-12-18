# Recommended Next Steps

1. **Live Browser Visual QA**: Open the app in a desktop browser with WebGL and visually inspect **Cow** and **Horse** across all 4 systems, Cardiac Window ON/OFF, Beginner/Intermediate/Advanced levels, FR (LTR) and AR (RTL), exploded views, and quizzes (automated headless screenshot capture is unavailable in this container).
2. **Close Pre-Existing Dog/Salmon Validation Errors**: Add the missing FR/AR `anatomy.json` entries for newer Dog and Salmon hierarchy IDs so `node scripts/validate-content.mjs` reaches `0 errors`.
3. **Human (*Homo sapiens*) & Frog (*Rana temporaria*)**: Integrate real GLBs into the existing `awaiting-assets` slots when prioritized (`nqwrc/3d-anatomy` holds human GLBs).
4. **Adaptive Learning Expansion**: Port the Cat/Cow/Horse adaptive learning-path and 8-format quiz architecture to Dog and Salmon.
