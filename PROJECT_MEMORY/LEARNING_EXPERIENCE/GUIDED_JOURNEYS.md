# Anatomia Atlas — Guided Anatomical Journeys (Session 16)

## Purpose
Provide short, story-led, optional guided experiences that connect curiosity hooks, scientific explanations, mini discovery checks, and direct 3D inspection jumps — while keeping free exploration permanently accessible.

## Module
- **Data & helpers**: `src/education/journeys.ts`
  - Exports `GUIDED_JOURNEYS`, `getJourneysForSpecies(speciesId)`, `getJourneyById(id)`, `getDailyDiscovery(date?)`.
- **Player UI**: `src/components/JourneyPlayer.tsx` (lazy-loaded from `src/App.tsx`).
  - Accessible modal (`role="dialog"`, `Escape` close), step progress bar, system color indicator, curiosity hook, narrative, observation prompt, one-click `"Show in 3D"` jump, optional mini discovery check, conclusion screen with XP reward, RTL-aware navigation icons.

## Coverage (8 Trilingual Journeys across all 7 Species)
| Journey ID | Species | Level | Steps | Featured |
| --- | --- | --- | --- | --- |
| `human-inside-body` | Human | beginner | 7 | Yes |
| `human-journey-breath` | Human | intermediate | 4 | No |
| `cow-four-chambers` | Cow | beginner | 5 | Yes |
| `horse-built-for-speed` | Horse | intermediate | 4 | No |
| `dog-runner-architecture` | Dog | beginner | 3 | No |
| `cat-predator-precision` | Cat | beginner | 3 | No |
| `salmon-aquatic-propulsion` | Atlantic Salmon | beginner | 3 | No |
| `frog-dual-life` | Frog | beginner | 3 | No |

## Validation
- **32 steps / 29 unique `structureId`s** programmatically verified present across `src/anatomy/` and `src/i18n/locales/en/`.
- **100% EN / FR / AR localization** embedded per journey object (`title`, `subtitle`, `objective`, `conclusion`, per-step `title`, `hook`, `narrative`, `observationPrompt`, and optional `check`).
