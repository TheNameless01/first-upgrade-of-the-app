# Known Problems and Things the User Dislikes

## Resolved in Session 3 (2026-12-18)
- **Cat Missing Visible Heart (RESOLVED)**: Root cause proven via Node Meshopt decode + 3D triangle raycasting — `cat_visceral_heart` (5,002 verts / 10,000 tris) **was present and properly mapped** in `visceral.glb`, but unlike Dog lungs (43% L / 8% R / 63% F / 73% B open), Cat illustrative lungs completely enclose the heart (**0% L, 0% R, 3% Front, 0% Back, 7% Bottom, 0% Top** raycast visibility when opaque). Fixed via default **Cardiac Window** translucent lungs (`opacity: 0.24`/`0.22`, `depthWrite: false`), an Explorer toggle inside the Organs panel, raycast click-through selection, and automatic `ghostStructureIds: ['cat-org-lungs']` in cardiac/thoracic lessons and quizzes.
- **Editorial Plate Static Bundling (RESOLVED)**: Converted raw string paths `/src/assets/images/*.jpg` in `src/creatures/registry.ts` to static ES imports; all 3 plates now emit into `dist/assets/` during `vite build`.
- **Cat `great-vessels` Provenance Mislabeling (RESOLVED)**: Corrected `accuracyStatus` from `'ct-reconstructed'` to `'educational-schematic'` because thoracic arch/cava are illustrative while only abdominal `Object_15` is CT-segmented.

## Pre-Existing Unresolved Issues (Verified 2026-12-18)
1. **Missing FR/AR Translations for Dog & Salmon Sub-Structures**: `scripts/validate-content.mjs` reports **254 errors / 2 warnings** (all 254 are pre-existing Dog/Salmon entries missing from `src/i18n/locales/{fr,ar}/anatomy.json`). Cat contributes **0** errors.
2. **Missing External GLBs for Human & Frog**: `manifest.ts` references `/models/humans/human-anatomy.glb` and `/models/amphibians/frog-anatomy.glb`, which are not yet bundled (`2 warnings`).
3. **No Headless Browser in This Container**: `chromium`, `google-chrome`, and `playwright` are not installed. Visual WebGL screenshot capture cannot be automated in this container and must be verified in a real browser.
4. **Unused `@google/genai` Dependency**: Present in `package.json` from the template; unused by the app.
5. **Tauri Desktop Not Initialized**: Packaging is documented (`docs/TAURI_AND_TESTING.md`), `src-tauri/` absent.

## Dog Asset Licensing Constraint
- `public/models/dog/skeletal.glb` contains mixed sources including CC BY-NC-SA 4.0 and CC BY-NC-ND 4.0 references; commercial redistribution is marked `no` in `manifest.ts`. (`public/models/cat/*.glb` uses CC BY 4.0 / CC0 1.0 / CC BY-SA 4.0.)

## Cat Model Known Upstream Quirks & Missing Sub-Meshes
- **Single-mesh heart & great vessels**: No separate atria, ventricles, valves, aorta, pulmonary trunk/veins, or venae cavae meshes exist.
- **Lungs lack a wide cardiac notch**: Handled non-destructively at render time via default Cardiac Window translucency (keeps lung geometry intact and selectable).
- **Missing separate visceral meshes**: nasal cavity, pharynx, larynx, separate bronchi, oral cavity, tongue, separate gallbladder (merged in liver), cecum, separate rectum (merged in large intestine), ureters, separate urethra (merged in bladder), adrenal glands, ovaries/uterus/testes.
- **Skull & mandible**: Mirrored sagittal half of RISD 18.85; mandible is specimen 439.03 scaled ~28% up.
- **Abdominal CT (*pixelbeaker*)**: Upstream label swap corrected; right pancreatic lobe, rectum, and thoracic great vessels are illustrative.
- **Feline écorché (`muscular.glb`)**: Minor deep muscles absent upstream.
- **Clavicles & hyoid**: Illustratively modeled in `skeletal.glb`.

## Rejected Approaches & Mistakes to Never Repeat
- **Never** assume a structure is missing from a GLB without decoding the mesh and running triangle raycast occlusion checks.
- **Never** claim CT/scan provenance for illustrative or mixed-provenance meshes.
- **Never** create fake JSON entries or primitive spheres to represent missing anatomical organs.
- **Never** auto-grant mastery or progress credit simply for switching difficulty levels.
- **Never** build a primitive procedural cat or rescale dog meshes when real cat GLBs exist.
- **Never** claim screenshots or visual checks were completed when no browser automation is available.
- **Never** use `bun.lock` (use npm) or `allowedHosts: true` without `as const` in `vite.config.ts`.
