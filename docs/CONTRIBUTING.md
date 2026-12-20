# Contributing to Anatomia Atlas

Contributions that improve anatomical accuracy, localization quality, accessibility, 3D inspection ergonomics, or documentation are welcome.

## Important Licensing Notice Before Contributing Assets

This repository does **not** currently carry a single blanket open-source license file. While original application TypeScript code and procedural builders (`salmonBuilder`, `frogBuilder`, `humanSupplementBuilder`) are designed around permissive MIT/Apache-2.0 patterns, bundled third-party 3D models carry **mixed upstream Creative Commons licenses**—including **Non-Commercial (`CC BY-NC` / `CC BY-NC-SA`)** and **Share-Alike (`CC BY-SA`)** terms on Dog and Human GLBs.

**Rules for any asset or translation contribution:**
1. Only submit original work or third-party assets with **verified, compatible redistribution licenses**.
2. Never add assets without registering complete source, author, URL, `license`, `commercialUse`, and `anatomicalAccuracy` fields in [`src/anatomy/manifest.ts`](../src/anatomy/manifest.ts).
3. Preserve upstream attribution files such as [`public/models/human/License.txt`](../public/models/human/License.txt).

See [Credits & Attribution](CREDITS_AND_ATTRIBUTION.md) for the complete asset inventory.

## Development Workflow

1. **Fork & Branch:** Create a focused feature or content branch.
2. **Install & Run:**
   ```bash
   npm install
   npm run dev
   ```
3. **Keep Architecture Boundaries Intact:**
   - Do not import `three` or full structure/human JSON catalogs into [`src/App.tsx`](../src/App.tsx) or [`src/components/HomeView.tsx`](../src/components/HomeView.tsx).
   - Keep `HomeView` counts synced with [`src/anatomy/structureCounts.ts`](../src/anatomy/structureCounts.ts).
   - Never expose internal mesh names, asset filenames, or system IDs in learner-facing copy.

## Updating Anatomy, Lessons, or Translations

1. **Adding or Editing a Structure:**
   - Update the species hierarchy file in `src/anatomy/*Hierarchy.ts` (or `humanMacroSpecs.ts`).
   - Verify the GLB mesh mapping (`*AssetMapping.ts`) or procedural builder renders the target geometry cleanly in the `-Z` anterior / `+Y` upward frame.
   - Add matching localized entries across **all three** locales (`en`, `fr`, `ar`) in `src/i18n/locales/{en,fr,ar}/anatomy.json` (or `human_anatomy.json`).
2. **Editing UI or Curriculum Copy:**
   - Update keys identically in `en`, `fr`, and `ar` (`common.json`, `education.json`, or `*_learning.json`).
   - Check Arabic (`dir="rtl"`) layouts visually so mirrored navigation and directional icons remain clean while 3D orientation stays fixed.

## Mandatory Pre-PR Checks

Run every validation check cleanly before opening a pull request:

```bash
npm run validate
node scripts/audit-en-localization.mjs
node scripts/audit-educational-content.mjs --strict
npm run lint
npm run build
```

All five checks must exit with **0 errors**.

---

← Back to [README](../README.md) · Next: [Credits & Attribution](CREDITS_AND_ATTRIBUTION.md) · [Getting Started](GETTING_STARTED.md)
