# System Architecture

**Anatomia Atlas** is a client-side **React 19 + TypeScript + Three.js** single-page application bundled with **Vite 8** and styled with **Tailwind CSS v4**. Its architecture prioritizes an ultra-light initial load, lazy WebGL and localization delivery, deterministic 3D mesh-to-structure resolution, and strict single-specimen GPU memory ownership.

## High-Level Architecture Diagram

```mermaid
flowchart TB
  App["App Shell (src/App.tsx)"]
  I18n["I18nProvider (EN eager, FR/AR & *_learning lazy)"]
  Music["MusicProvider + MusicEngine (lazy audio, dual-deck crossfades)"]
  Home["Home / Library / Detail Views"]
  Edu["Learning Center / Quizzes / Progress / Settings"]
  Journey["JourneyPlayer (lazy)"]
  Explorer["ExplorerView & AnatomyViewport (lazy)"]
  Engine["AnatomyViewerEngine (Three.js + OrbitControls + Raycast)"]
  Loader["glbLoader (Singleton DRACOLoader + MeshoptDecoder + LRU Cache)"]
  Proc["Procedural Builders (salmonBuilder, frogBuilder, humanSupplementBuilder)"]
  Catalog["Anatomy Catalog (O(1) Maps: structures.ts, humanMacroSpecs, humanZaCatalogData)"]
  Storage["Browser Storage (localStorage Progress/Settings + Service Worker sw.js)"]

  App --> I18n
  App --> Music
  App --> Home
  App --> Edu
  App --> Journey
  App --> Explorer
  Home -. counts only .-> Catalog
  Explorer --> Engine
  Explorer --> Catalog
  Journey --> Catalog
  Edu --> Catalog
  Engine --> Loader
  Engine --> Proc
  App <--> Storage
```

## Core Design Principles

### 1. Frame-0 Bundle Separation (`vendor-three` + Lazy Views)
- The entry shell ([`src/App.tsx`](../src/App.tsx)) renders `HomeView` without importing `three`, full specimen meshes, or the full `humanZaCatalogData.json` graph.
- Home creature cards read precomputed counts from [`src/anatomy/structureCounts.ts`](../src/anatomy/structureCounts.ts) so the initial JavaScript chunk stays WebGL-free (`hasWebGLRenderer: false`).
- `ExplorerView`, `LearningCenterView`, `QuizzesView`, `ProgressView`, `SettingsView`, `LibraryView`, `CreatureDetailView`, and `JourneyPlayer` load lazily on navigation (`React.lazy` + `Suspense`).
- [`vite.config.ts`](../vite.config.ts) splits `node_modules/three` into a dedicated `vendor-three` chunk.

### 2. Three.js Specimen Engine & GPU Lifecycle
- [`src/viewer/AnatomyViewport.tsx`](../src/components/AnatomyViewport.tsx) wraps [`src/viewer/AnatomyViewerEngine.ts`](../src/viewer/AnatomyViewerEngine.ts) via an imperative handle (`AnatomyViewportHandle`) shared by both `ExplorerView` and embedded quiz viewports in `QuizzesView`.
- **Single Active Specimen:** Switching species disposes all active geometries, textures, and non-shared materials cleanly on the GPU before mounting the next specimen.
- **Raycast & Hover Caching:** Meshes are indexed per structure ID for O(1) highlight/isolation lookup, while `pointermove` raycasting is throttled according to the active [`PerformanceProfile`](../src/services/performanceProfile.ts) (`90ms` / `45ms` / `24ms`).
- **Clipping Planes & Reduced Motion:** Supports global `THREE.Plane` sagittal/coronal/axial cutaways (applied to active and override materials) and checks `prefers-reduced-motion` to snap camera transitions cleanly instead of animating when reduced motion is active.

### 3. Unified Asset Loading & Procedural Fallbacks
- [`src/viewer/glbLoader.ts`](../src/viewer/glbLoader.ts) maintains singleton `DRACOLoader` (backed locally by `/draco/`) and `MeshoptDecoder` instances, preventing repeated WASM worker creation.
- In-flight `fetch()` deduplication prevents duplicate transfers when views mount simultaneously, while raw compressed `ArrayBuffer` payloads sit in a profile-bounded LRU cache (`eco: 0`, `balanced: 24 MB`, `high: 56 MB`).
- Salmon (`salmonBuilder.ts` + lazy `salmonAdvancedBuilder.ts`), Frog (`frogBuilder.ts` + modular helpers), and Human outer skin & female pelvic reproductive organs (`humanSupplementBuilder.ts`) synthesize procedural Three.js geometry aligned to the canonical `-Z` forward / `+Y` up frame.

### 4. O(1) Anatomical Hierarchy & Progressive Resolution
- [`src/anatomy/structures.ts`](../src/anatomy/structures.ts) builds `Map` buckets once at module initialization (`STRUCTURE_MAP`, `BY_SPECIES_MAP`, `BY_SPECIES_LEVEL_MAP`, `CHILDREN_MAP`, ancestor/level resolution caches) over `2,386` validated structure entries (`2,322` source structure IDs).
- `resolveStructureForLevel()` lifts granular leaf selections up to their visible Beginner group or Intermediate parent automatically so clicking a fine Z-Anatomy mesh in Beginner mode highlights and explains the appropriate whole group without confusing learners.

### 5. Modular Lazy Localization (`en` / `fr` / `ar`)
- [`src/i18n/I18nProvider.tsx`](../src/i18n/I18nProvider.tsx) eagerly loads only the `en` UI shell (`common.json`, `education.json`).
- Switching to French or Arabic dynamically imports that locale's shell, anatomy catalogs (`anatomy.json`, `human_anatomy.json`), and per-species `*_learning.json` packs into an in-memory cache, updates `document.documentElement.lang` / `dir` (`ltr` vs `rtl`), and switches atomically once loaded to avoid mixed-language flashes.

### 6. Adaptive Cinematic Piano Soundtrack (`src/audio/`)
- [`src/audio/MusicProvider.tsx`](../src/audio/MusicProvider.tsx) separates `MusicActionsContext` from `MusicSnapshotContext` so route-level context synchronization never forces crossfade-tick re-renders across `AppShell` or `ExplorerView`.
- [`src/audio/MusicEngine.ts`](../src/audio/MusicEngine.ts) manages a single centralized dual-deck audio engine (`enabled: false` by default, zero autoplay), equal-power cosine/sine crossfades (`6–10s` Discovery↔Learning, `4–7s` Learning↔Quiet Focus, `6–10s` Quiet Focus↔Discovery), `.ogg -> .m4a -> .mp3` fallback loading, rapid route cancellation via monotonic `transitionToken`, mute/pause preservation, and graceful `'unavailable'` recovery when master audio files are pending.
- Route mapping lives in [`src/audio/contextMapping.ts`](../src/audio/contextMapping.ts): *Discovery* (`Home`, `Species`, `Detail`, `Explorer`, or active `Guided Journeys`), *Learning* (`Learn`, `Progress`), *Quiet Focus* (`Quizzes`), and mode preservation on `Settings`.

### 7. Client-Side State & Local Persistence
- Progress state (`exploredStructures`, `completedGuidedStages`, `quizScores`, `completedLessons`, `unlockedAchievements`, `questionAttempts`, `masteredTopics`, `completedJourneys`, `recentStructures`) persists locally under `localStorage` key `anatomia_user_progress_v1` via [`src/services/progressService.ts`](../src/services/progressService.ts).
- Learning level, 3D quality, performance profile, audio preferences (`anatomia_audio_preferences_v1`), and language preference persist under dedicated `localStorage` keys.
- Offline caching is managed by [`public/sw.js`](../public/sw.js) (skipping partial `206` range responses cleanly while caching complete audio assets when present).

---

← Back to [README](../README.md) · Next: [Project Structure](PROJECT_STRUCTURE.md) · [Anatomy Asset Pipeline](ANATOMY_ASSET_PIPELINE.md)
