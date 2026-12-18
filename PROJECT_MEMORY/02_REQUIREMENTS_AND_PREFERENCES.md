# Project Requirements and User Preferences

## Mandatory Working Rules
1. **Continuity First**: Never start from scratch or redesign the existing working application. Preserve the current UI direction, architecture, and working species.
2. **Real Species-Specific Anatomy**: Prioritize genuine anatomical 3D models (CT scans, structured-light scans, sculpted veterinary écorchés) over primitive procedural geometry. Never reuse one species' anatomy (e.g., dog) as another species (e.g., cat).
3. **Investigate All Four Reference Repositories**:
   - `https://github.com/Ketbome/vet-atlas`
   - `https://github.com/elvarofficial/teardown`
   - `https://github.com/nqwrc/3d-anatomy`
   - `https://github.com/majidmanzarpour/threejs-procedural-animals`
   Inspect actual files/assets, not just READMEs.
4. **Honesty & Scientific Accuracy**: Never invent missing anatomy, license claims, or verification results. Document limitations, unavailable structures, and unverified visual checks honestly.
5. **Genuine Progressive Detail Levels**: Beginner, Intermediate, and Advanced must expose progressively finer anatomical groupings, additional 3D structures where geometry supports them, scientific Latin names, relationships, and deeper educational text — not just different labels.
6. **Complete Multilingual Support**: French (`fr`, LTR) and Arabic (`ar`, RTL) must remain in parity inside JSON locale files. Scientific Latin names must render with `dir="ltr"` inside Arabic content, and the 3D viewport must stay anatomically unmirrored (`anatomia-viewport-ltr`).
7. **Target Hardware Performance**: Smooth on average PCs with ~8 GB RAM and integrated graphics (no dedicated GPU required). Use lazy loading, Meshopt/Draco compression, shared materials, on-demand rendering, and proper GPU disposal.
8. **Zero Unwanted Redesigns / Restyling**: Keep the clean light editorial scientific atlas aesthetic (`#F7F8FA` / `#F1F5F9` / teal-700 accent). No `backdrop-filter` / `backdrop-blur` over the WebGL canvas, no distracting pulsating indicators.
9. **Separate Persistent Documentation**:
   - `PROJECT_MEMORY/`: Project-specific state, decisions, provenance, issues, history, handover.
   - `PROJECT_SKILLS/`: Small, atomic, reusable instructions for recurring engineering tasks.
10. **Regression Safety**: Every new species must preserve existing species (dog, salmon, etc.), viewer modes, detail levels, and localization.

## Things the User Explicitly Dislikes
- Primitive procedural blobs masquerading as realistic mammalian anatomy when real models exist.
- Reusing dog anatomy for a cat or other distinct species.
- Architecture-only responses when actual implementation is requested.
- Skipping asset provenance, license verification, or honest limitation reporting.
- Mixing project history with reusable workflow instructions in bloated documents.
- Claiming a model is "complete" or "visually verified" without inspecting or honestly noting verification limits.
