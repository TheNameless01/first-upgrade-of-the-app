# Getting Started

This guide covers running **Anatomia Atlas** locally for development, previewing a production build, and verifying static content.

## Prerequisites

- **Node.js**: Current LTS (Node 20+ or Node 22+ recommended; `@types/node` targets Node 22 types).
- **npm**: Included with Node.js.
- **Modern WebGL-capable browser**: Chrome, Firefox, Safari, or Edge with hardware or software WebGL enabled.

> **Pure Client-Side Architecture:** Anatomia Atlas builds to static files in `dist/`. No external API keys, database services, or running backend servers are required.

## Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd <repository-folder>
npm install
```

## Available Scripts (`package.json`)

| Command | Action | Notes |
|---|---|---|
| `npm run dev` | Starts Vite dev server on `http://localhost:3000` (`--host=0.0.0.0`) | Default development port is `3000` |
| `npm run build` | Builds the production bundle into `dist/` | Splits `three` into `vendor-three` and preserves offline `public/` assets |
| `npm run preview` | Serves the compiled `dist/` directory locally | Useful for testing production chunk loading and `/draco/` decoding |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) | Zero emitted JS artifacts |
| `npm run validate` | Runs `node scripts/validate-content.mjs` | Checks all 2,386 structure blocks, EN/FR/AR localization parity, GLBs, and manifest rules |
| `npm run clean` | Removes `dist` and `server.js` | Reset build output |

Additional repository audit scripts live in [`scripts/`](../scripts/):

```bash
node scripts/audit-en-localization.mjs
node scripts/audit-educational-content.mjs --strict
```

See [Validation & Testing](VALIDATION_AND_TESTING.md) for what each check inspects.

## Typical First-Run Workflow

1. **Start the app:**
   ```bash
   npm run dev
   ```
2. Open [`http://localhost:3000`](http://localhost:3000) in your browser.
3. From the Home screen, choose **Explore in 3D** or pick any species from **Species**.
4. Switch languages at any time using the top-right language switcher (**English** / **Français** / **العربية**) or inside **Settings**.

## Offline Support & First Load

Anatomia Atlas registers a Service Worker ([`public/sw.js`](../public/sw.js)) and Web App Manifest ([`public/manifest.webmanifest`](../public/manifest.webmanifest)):

- The app shell, local Draco decoders (`public/draco/`), and Dog GLB models precache first.
- Other species GLB models (`cat`, `cow`, `horse`, `human`) and non-default locale packs (`fr`, `ar`) cache progressively after their first online view.
- User progress and display preferences persist in browser `localStorage` without an account.

## Troubleshooting

- **Slow 3D loading or constrained RAM:** Open **Settings** (gear icon) and set **3D Quality** to `Low` and **Performance profile** to `Eco` (disables the raw GLB memory buffer cache and lowers concurrent Human GLB fetches).
- **Content errors after editing locales or structures:** Run `npm run validate` and check [`docs/VALIDATION_AND_TESTING.md`](VALIDATION_AND_TESTING.md).
- **Desktop packaging:** For historical Tauri desktop packaging notes, see [`docs/TAURI_AND_TESTING.md`](TAURI_AND_TESTING.md).

---

← Back to [README](../README.md) · Next: [User Guide](USER_GUIDE.md) · [Architecture](ARCHITECTURE.md)
