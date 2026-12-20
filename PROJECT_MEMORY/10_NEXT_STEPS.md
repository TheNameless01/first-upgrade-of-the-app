# Next Steps (Prioritized)

1. **Live Desktop Browser QA (Highest Priority)**: Open the built app in Chromium/Chrome/Firefox/Safari to visually verify all 3 locales (`English`, `Français`, `العربية` RTL), Human 7-GLB rendering + Male/Female variants + 3 clipping planes, SVG leader lines, `eco`/`balanced`/`high` profiles, and offline reload behavior. Capture real FPS, draw calls, FCP/LCP, and Draco decode timings.
2. **Optional Arabic Depth Expansion**: Enrich Arabic lesson explanations on Frog (`AR/FR 0.38`) and Dog/Salmon/Human (`0.47–0.49`) toward `0.55–0.65` relative depth without touching IDs or references.
3. **Optional `audit-educational-content.mjs` EN Table Extension**: Extend the existing FR/AR summary table in `audit-educational-content.mjs` to display EN explanation averages and reference counts alongside FR/AR.
4. **Offline Draco Asset Deduplication**: After confirming offline Draco decoding in a live browser, investigate removing duplicate emitted Draco assets inside `dist/assets/` while keeping `public/draco/` intact.
5. **Commercial Licensing Review (If Applicable)**: Before any commercial release, review or replace NC-licensed Dog (`skeletal.glb`) and Human (Dundee Inner Ear, lissiecowley Kidney) sub-components.
