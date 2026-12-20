# Technical Decisions

*Authoritative summary of active architectural decisions. Earlier history lives in `07_DESIGN_DECISIONS.md`.*

## Localization & i18n (Session 14)
1. **English (`en`) as Default Locale**: New users start in `en` (`dir="ltr"`), aligning `<html lang="en" dir="ltr">`, `metadata.json`, and `manifest.webmanifest`. Existing users with saved `'fr'` or `'ar'` preferences in `localStorage` keep their choice.
2. **Native Endonym Selector Labels**: Always display `English`, `Français`, and `العربية` in their native scripts across both `TopBar.tsx` and `SettingsView.tsx`.
3. **Frame-0 Budget Preservation**: Only `en/common.json` and `en/education.json` are bundled eagerly. `fr`/`ar` core dictionaries, all anatomy catalogs, and all 21 `*_learning.json` packs stay lazy-loaded (`index-*.js` grew only `+1.8 KB` to `777.4 KB`).
4. **Canonical Structure IDs & Multilingual `acceptedKeywords`**: Structure/lesson/quiz IDs remain language-invariant. Free-text quiz `acceptedKeywords` arrays permit flexible length per language to include valid English, Latin, and French anatomical synonyms.
5. **Dev-Only Missing Key Warnings**: `I18nProvider.tsx` logs deduplicated missing-key diagnostics via `warnMissing()` in dev mode only without crashing or rendering raw keys in production UI.
6. **Zero-Drift Validation**: `contentValidator.ts` and `scripts/validate-content.mjs` enforce EN/FR/AR parity; `scripts/audit-en-localization.mjs` guards against French/Arabic leaks, empty strings, raw dotted keys, and technical jargon.

## Performance & 3D Engine (Sessions 9–12)
7. **Three Decoupled Controls**: `LearningLevel` (pedagogy), `QualityLevel` (rendering fidelity), and `PerformanceProfile` (cache/concurrency/throttle budgets) never conflate.
8. **Single Active Specimen on GPU**: Switching creatures disposes old GPU geometries/materials; raw GLB bytes reside in a neuter-safe bounded LRU cache (`eco: 0`, `balanced: 24 MiB`, `high: 56 MiB`).
9. **Human Hybrid Architecture**: 7 original Z-Anatomy Draco GLBs (`18.09 MiB`) provide core anatomy; `humanSupplementBuilder.ts` supplies landmark-aligned skin and female pelvic organs.
10. **Service Worker Scope**: `public/sw.js` precaches shell, Draco decoders, and Dog GLBs eagerly; other GLBs and lazy chunks cache on first online load.
