# Development Rules & Guardrails

*Non-negotiable standards for every future session on Anatomia Atlas.*

## 1. Scientific & Educational Integrity
- Never invent anatomical facts, measurements, or benchmark figures; distinguish `educational-schematic` supplements from scanned meshes.
- Use *Terminologia Anatomica* for Human anatomy and *Nomina Anatomica Veterinaria* for veterinary species.
- Keep learner-facing prose free of developer jargon (`GLB`, `modelId`, `Three.js`, `WebGL`, `3D mesh`, `localStorage`).

## 2. Trilingual Parity (`en` | `fr` | `ar`)
- Any new UI key, structure, lesson, or quiz **must** be added across all three locales (`en`, `fr`, `ar`) with zero empty strings (except matching optional empty `missingNote: ""`).
- Keep `LanguageCode = 'en' | 'fr' | 'ar'`, default `'en'` (`dir="ltr"`), and native selector labels `English | Français | العربية`.
- Preserve RTL mirroring (`dir="rtl"`, logical CSS properties `start`/`end`/`ms-`/`me-`/`ps-`/`pe-`) when `'ar'` is active.
- Keep `en/common.json` + `en/education.json` eager only; never eagerly import `fr`/`ar` core bundles, `anatomy.json`, `human_anatomy.json`, or `*_learning.json` packs.

## 3. Performance & 3D Engine Preservation
- Keep `HomeView` decoupled from Three.js and full structure catalogs (`structureCounts.ts` must stay in sync with `structures.ts`).
- Keep `LearningLevel`, `QualityLevel`, and `PerformanceProfile` strictly decoupled. Never hide anatomical structures or downgrade textures under `eco`/`balanced`.
- Preserve singleton `DRACOLoader`, neuter-safe LRU cache (`buffer.slice(0)`), and strict GPU disposal in `clearActiveSpecies()` / `dispose()`.
- Do not add telemetry overlays, debug logs, `backdrop-filter` blur layers over WebGL, or unrequested AI/chatbot features.

## 4. Required Verification Before Finishing Any Turn
```bash
node scripts/audit-en-localization.mjs
node scripts/validate-content.mjs
node scripts/audit-educational-content.mjs --strict
npm run lint     # tsc --noEmit
npm run build    # confirm entry index-*.js has hasWebGLRenderer: false
```

## 5. Memory Maintenance
- Keep `QUICK_START_FOR_NEW_SESSIONS.md` `< 1,000` words and `11_SESSION_HANDOVER.md` `< 1,500` words.
- Link to specialty folders (`PERFORMANCE/`, `EDUCATIONAL_CONTENT/`) instead of duplicating content; append concise entries to `SESSION_LOG.md`.
