# Localization & RTL Architecture

**Anatomia Atlas** provides full trilingual support across **English (`en`, default, LTR)**, **French (`fr`, LTR)**, and **Arabic (`ar`, RTL)** across the UI, anatomical structures, lessons, quizzes, and Guided Journeys.

## File Layout (`33` JSON Files)

Each locale under [`src/i18n/locales/`](../src/i18n/locales/) contains **11 modular JSON files** (`33` total):

| File per Locale | Role | Loading Strategy |
|---|---|---|
| `common.json` | Navigation, buttons, Explorer controls, Settings, Progression UI (`335` keys) | `en` eager on boot; `fr`/`ar` lazy on switch |
| `education.json` | Achievements, quiz prompt labels, Guided Journeys localization | `en` eager on boot; `fr`/`ar` lazy on switch |
| `anatomy.json` | Non-human species structures (`dog`, `cat`, `cow`, `horse`, `salmon`, `frog`) | Lazy on Explorer / Quiz / Progress mount |
| `human_anatomy.json` | `1,796` Human anatomical descriptions, functions, locations & significance | Lazy when Human data is needed |
| `*_learning.json` (`7` files) | Per-species curriculum packs (`dog`, `cat`, `cow`, `horse`, `salmon`, `human`, `frog`) | Lazy per active species in Learning / Progress |

## Lazy Loading & Atomic Language Switching

[`src/i18n/I18nProvider.tsx`](../src/i18n/I18nProvider.tsx) separates shell loading from deep educational catalogs:

1. **Zero-Flash Entry:** Booting in English loads only `en/common.json` and `en/education.json` synchronously.
2. **Atomic Locale Swap:** Calling `setLanguage('fr' | 'ar' | 'en')` fetches any missing UI, anatomy, and active learning bundles into memory *before* updating React state and `document.documentElement.lang` / `dir`. The UI never flashes raw translation keys mid-switch.
3. **O(1) Lookup & Normalized Search:** `normalizeSearchText()` in [`I18nProvider.tsx`](../src/i18n/I18nProvider.tsx) strips Latin diacritics and Arabic diacritics/tatweel/alef variants so searching *"fémur"*, *"femur"*, or *"عظم"* matches cleanly across EN/FR/AR.
4. **Dev Diagnostics:** Development builds emit deduplicated warnings if any runtime key falls back.

## Right-to-Left (RTL) Design Rules

Switching to Arabic (`ar`) applies `dir="rtl"` at the document root:

- **Mirrored:** Top navigation bar, cards, hero blocks, drawers, segmented controls, directional chevron/arrow icons (`ArrowLeft` vs `ArrowRight`), and padding/margin utilities (`ps-*`, `pe-*`, `text-start`).
- **Strictly Preserved:** Scientific binary/binomial tags, Latin/anatomical identifiers where appropriate, numeric counters, and **3D spatial anatomy**. The Three.js viewport orientation and anatomical **Left (`-X`) / Right (`+X`)** remain anatomically accurate and are never horizontally flipped in RTL mode.

## Parity & Known Editorial Backlog

- Automated validation ([`scripts/validate-content.mjs`](../scripts/validate-content.mjs)) enforces key parity across all `en`, `fr`, and `ar` bundles (`0` errors, `0` warnings).
- Known non-blocking editorial items tracked in [`PROJECT_MEMORY/07_KNOWN_ISSUES.md`](../PROJECT_MEMORY/07_KNOWN_ISSUES.md):
  - **75+** FR/AR Z-Anatomy leaf entries contain literal machine-translated phrasing slated for a future anatomical nomenclature review.
  - **106** English `importance` lines (primarily `horse-skel-*`) use brief template summaries scheduled for optional enrichment.
  - Arabic lesson explanations are more concise than French/English on Frog, Dog, Salmon, and Human.

---

← Back to [README](../README.md) · Next: [Performance](PERFORMANCE.md) · [Validation & Testing](VALIDATION_AND_TESTING.md)
