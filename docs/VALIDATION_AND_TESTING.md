# Validation & Testing

**Anatomia Atlas** pairs build-time CLI verification scripts with an in-app runtime integrity diagnostic so content, 3D mesh identifiers, localization files, and provenance records remain synchronized.

## 1. Command-Line Validation Suite

All scripts run from the repository root with zero external services required:

### Full Content, Asset & Parity Integrity
```bash
npm run validate
```
Executes [`scripts/validate-content.mjs`](../scripts/validate-content.mjs), validating:
- **Structure Graph:** All `2,386` validated structure entries (`7` species) have non-empty `id`, `speciesId`, valid `system`, no circular or cross-species `parentId` references, and deterministic level coverage.
- **GLB & Procedural Binding:** Confirms every non-human structure maps to real GLB mesh identifiers or procedural builders, verifies binary headers on all **23** GLB files (`public/models/**/*.glb`), verifies all **1,643** Z-Anatomy leaf `rawNames` inside the 7 Human GLBs, and enforces **10/10** 1-to-1 parity for `HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS`.
- **Trilingual Parity:** Confirms `en`, `fr`, and `ar` contain identical keys across `common.json`, `education.json`, `anatomy.json`, `human_anatomy.json`, and all `7` `*_learning.json` curriculum files (`33` JSON files total), with zero empty or malformed values.
- **Manifest Integrity:** Verifies every species `assetId` resolves to `ASSET_MANIFEST` with explicit license and provenance metadata.

### English Localization Audit
```bash
node scripts/audit-en-localization.mjs
```
Audits all `11` English JSON files under `src/i18n/locales/en/` for key completeness, structural schema conformance, untranslated residual strings, and empty fields.

### Educational Prose Audit
```bash
node scripts/audit-educational-content.mjs --strict
```
Scans learner-facing text in lessons and quizzes for leftover internal identifiers, GLB filenames, or technical jargon leakage (exits non-zero if any candidate is flagged).

### TypeScript Type-Check & Production Build
```bash
npm run lint
npm run build
```
Runs `tsc --noEmit` across the TypeScript project and builds the Vite bundle into `dist/`, verifying `vendor-three` splitting and zero unresolved imports.

## 2. In-App Runtime Diagnostics (`Settings`)

Opening **Settings** runs [`validateAnatomyContent()`](../src/services/contentValidator.ts) dynamically against the live loaded registries and displays:
- Total validated species (`7`), structures (`2,386`), and asset manifest entries (`26`).
- Zero-error status summary (`0 errors · 0 warnings`) alongside the complete interactive **Anatomical sources & licenses** inventory.

## 3. Interactive Browser & WebGL Verification

Live UI and WebGL checks can be run against `npm run dev` (`http://localhost:3000`) or `npm run preview`:
- All **14** core application states (`Home`, `Species`, `Detail`, `Explorer`, `Free Layers`, `Learn`, `Lesson Detail`, `Quiz 3D`, `Guided Journey`, `Progress`, `Settings`, `FR LTR`, `AR RTL`) were verified visually at `1440×900` using headless Chromium with SwiftShader WebGL (`0` console errors; see [Screenshot Gallery](SCREENSHOTS.md)).
- Note: Automated unit-test runners (`vitest`/`jest`) are not configured in `package.json`; verification relies on TypeScript checking, Vite bundling, the three static content/localization/prose audit scripts, runtime validation, and manual/headless browser inspection.

---

← Back to [README](../README.md) · Next: [Contributing](CONTRIBUTING.md) · [Credits & Attribution](CREDITS_AND_ATTRIBUTION.md)
