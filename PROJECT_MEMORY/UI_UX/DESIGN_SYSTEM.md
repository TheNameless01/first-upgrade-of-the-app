# Anatomia Atlas — Design System (Session 16)

## Direction: Deep Specimen Observatory
A calm, museum-grade dark scientific workstation crafted so illuminated 3D anatomical specimens, warm ivory skeletons, deep coral musculature, ochre viscera, and parchment typography stay the hero.

## Color Tokens (`src/index.css`)
- **Canvas & Surfaces**:
  - `--bg-canvas`: `#0B1117` (root canvas & `theme-color`)
  - `--surface-1`: `#121B25` (primary cards, rails, modals)
  - `--surface-2`: `#17222F` (nested wells, interactive buttons)
  - `--surface-3`: `#1E2C3C` (active segmented pill, hovered elevated state)
  - `--surface-viewport`: `#0E1620` (Three.js studio backdrop, fog, error/loading backdrop)
- **Ink**:
  - `--text-primary`: `#F1F5F9`
  - `--text-secondary`: `#BCCAD8`
  - `--text-muted`: `#8496AA`
- **Brand & Accents**:
  - `--accent-primary`: `#2DD4BF` (surgical teal; active nav, primary CTA with `#062825` ink, selected 3D leader line & clip frame)
  - `--accent-secondary`: `#E2B86B` (specimen brass gold; Guided Journeys, mastery rank/achievements, hover mark, related 3D neighbor line)
- **Semantic States**:
  - Correct / completed: `#34D399` on `#102A22` (`border-[#34D399]/35`)
  - Incorrect / misconception: `#F07178` on `#2A161A` (`border-[#F07178]/35`)
  - Warning / nuance: `#E2B86B` on `#241E13` (`border-[#E2B86B]/35`)
- **Anatomical System Coding**:
  - Skeleton `--sys-skeleton`: `#E7DFCE`
  - Muscles `--sys-muscles`: `#E07A6B`
  - Organs `--sys-organs`: `#E5A95C`
  - Skin `--sys-skin`: `#8FB3B8`

## Reusable Component Classes (`@layer components`)
- `.atlas-surface`, `.atlas-card-interactive`
- `.atlas-btn-primary`, `.atlas-btn-secondary`, `.atlas-btn-ghost`
- `.atlas-input`, `.atlas-segmented`, `.atlas-segmented-item`
- `.atlas-progress-track`, `.atlas-progress-fill`, `.atlas-progress-fill-gold`

## Hard Architectural Rules
- **Zero `backdrop-filter` / `backdrop-blur`** over WebGL (`AnatomyViewport`, `ExplorerView`, `QuizzesView`).
- **3D Viewport stays LTR** (`.anatomia-viewport-ltr`) in Arabic RTL mode.
- **Zero stray light Tailwind classes** (`bg-white`, `bg-slate-*`, `text-slate-*`, etc.) verified across `src/components/`.
