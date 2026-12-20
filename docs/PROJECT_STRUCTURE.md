# Project Structure

An overview of every top-level directory and module in **Anatomia Atlas**.

```text
.
├── docs/                                # User, developer & screenshot documentation
│   ├── assets/screenshots/              # 14 captured WebGL & UI screenshots
│   ├── ARCHITECTURE.md                  # System design & data flows
│   ├── ANATOMY_ASSET_PIPELINE.md        # GLB, macro specs, & procedural pipeline
│   ├── CONTRIBUTING.md                  # Contributor workflow & validation rules
│   ├── CREDITS_AND_ATTRIBUTION.md       # Full third-party model & dataset licenses
│   ├── GETTING_STARTED.md               # Install, scripts & troubleshooting
│   ├── LOCALIZATION.md                  # EN/FR/AR i18n, lazy bundles & RTL handling
│   ├── PERFORMANCE.md                   # Cache profiles, bundle splitting & GPU disposal
│   ├── PROJECT_STRUCTURE.md             # This file
│   ├── SCREENSHOTS.md                   # Visual tour of all 14 views
│   ├── TAURI_AND_TESTING.md             # Historical Tauri desktop build checklist
│   ├── USER_GUIDE.md                    # Complete learner & educator guide
│   └── VALIDATION_AND_TESTING.md        # Integrity scripts, runtime validator & builds
│
├── public/
│   ├── audio/                           # Original piano MIDI scores, specs & provenance (PROVENANCE.md)
│   │   ├── discovery-mysterious-piano/  # the-unknown.mid & the-unknown.spec.json
│   │   ├── learning-cozy-piano/         # the-study.mid & the-study.spec.json
│   │   ├── quiet-focus-piano/           # quiet-focus.mid & quiet-focus.spec.json
│   │   └── transition-arrangements/     # discovery-to-learning.mid & .spec.json
│   ├── draco/                           # Local offline Draco WASM/JS decoder files
│   ├── icons/icon.svg                   # Application brand mark
│   ├── manifest.webmanifest             # PWA metadata
│   ├── sw.js                            # Service worker for offline caching (range-safe for audio)
│   └── models/                          # 23 compressed 3D GLB assets across 5 species
│       ├── dog/*.glb                    # 4 Meshopt GLBs (skeletal, muscular, visceral, integumentary)
│       ├── cat/*.glb                    # 4 Meshopt GLBs
│       ├── cow/*.glb                    # 4 Meshopt GLBs
│       ├── horse/*.glb                  # 4 Meshopt GLBs
│       └── human/                       # 7 Draco GLBs + upstream License.txt
│           ├── License.txt              # Z-Anatomy / BodyParts3D / Dundee / lissiecowley attribution
│           └── {cardiovascular,joints,lymphatic,muscular,nervous,skeletal,visceral}.glb
│
├── scripts/
│   ├── validate-content.mjs             # Full structural, GLB header, & trilingual parity check
│   ├── audit-en-localization.mjs        # Strict English localization coverage check
│   ├── audit-educational-content.mjs    # Prose clarity & technical-leak audit (--strict)
│   ├── generate-audio-scores.mjs        # Generates original SMF MIDI scores & mastering specs
│   └── test-audio-engine.ts             # Unit/integration test suite for MusicEngine & crossfades
│
├── src/
│   ├── anatomy/                         # Anatomical structures, mappings & provenance manifest
│   │   ├── *AssetMapping.ts             # Raw GLB mesh name -> structureId resolvers per species
│   │   ├── *Hierarchy.ts                # Parent/child structures & level visibility per species
│   │   ├── humanMacroSpecs.ts           # 153 Human Beginner macro groups, Intermediate parents & supplements
│   │   ├── humanZaCatalog.ts            # Typed wrapper around Z-Anatomy catalog data
│   │   ├── humanZaCatalogData.json      # 1,643 Human GLB leaf identifiers & subsystem metadata
│   │   ├── structures.ts                # Unified catalog & O(1) Map indexes + level resolvers
│   │   ├── structureCounts.ts           # Lightweight Home card counts (keeps Three.js out of entry)
│   │   └── manifest.ts                  # SOURCE_REFERENCES & ASSET_MANIFEST inventory
│   │
│   ├── assets/images/                   # 7 bundled species editorial plates (static ES imports)
│   ├── audio/                           # Adaptive soundtrack engine, React provider, & track registry
│   │   ├── MusicEngine.ts               # Dual-deck equal-power crossfade engine & fallback loader
│   │   ├── MusicProvider.tsx            # Split Actions & Snapshot React contexts
│   │   ├── audioPreferences.ts          # localStorage persistence (enabled: false default)
│   │   ├── contextMapping.ts            # Pure route-to-mode resolver (preserves mode on Settings)
│   │   ├── trackRegistry.ts             # Canonical track specs & crossfade duration matrix
│   │   └── types.ts                     # Shared audio interfaces and types
│   ├── components/                      # React views, Explorer UI, MusicController, LanguageSelector
│   ├── creatures/registry.ts            # Canonical 7-species metadata, URLs & camera defaults
│   ├── education/                       # 210 lessons (*LearningPath.ts), 216 quizzes (curriculum.ts), 8 journeys
│   ├── i18n/                            # I18nProvider.tsx + 33 JSON bundles in locales/{en,fr,ar}/
│   ├── services/                        # contentValidator.ts, performanceProfile.ts, progressService.ts
│   ├── types/anatomy.ts                 # Shared TypeScript interfaces and domain unions
│   └── viewer/                          # Three.js viewer engine, GLB loader, materials & procedural builders
│       ├── AnatomyViewerEngine.ts       # WebGLRenderer, scene, lighting, clipping planes, raycasting
│       ├── glbLoader.ts                 # Singleton DRACOLoader/GLTFLoader, Meshopt, LRU ArrayBuffer cache
│       ├── materials.ts                 # Tissue material presets, ghost/selection overrides, _FIBRE shaders
│       ├── proceduralCreatures.ts       # Dispatcher routing procedural species & Human supplements
│       ├── humanSupplementBuilder.ts    # 10 schematic Human skin & female reproductive structures
│       ├── salmonBuilder.ts             # Morphometric Salmon geometry + lazy salmonAdvancedBuilder.ts
│       └── frog*.ts                     # Modular Rana temporaria builders (Sculpt, Skeleton, Muscles, Organs)
│
├── PROJECT_MEMORY/                      # Engineering handover records, scientific audits & session logs
├── PROJECT_SKILLS/                      # Domain guidelines for localization, performance & validation
├── index.html                           # Entry HTML shell
├── metadata.json                        # App identity metadata
├── package.json                         # Dependencies and npm scripts
├── tsconfig.json                        # TypeScript configuration
└── vite.config.ts                       # Vite + Tailwind v4 + manual three chunking config
```

## Key Entry Points

- **UI Entry:** [`src/main.tsx`](../src/main.tsx) mounts [`src/App.tsx`](../src/App.tsx) wrapped in [`I18nProvider`](../src/i18n/I18nProvider.tsx) and [`MusicProvider`](../src/audio/MusicProvider.tsx).
- **Soundtrack Engine:** [`src/audio/MusicEngine.ts`](../src/audio/MusicEngine.ts) drives [`MusicController`](../src/components/MusicController.tsx) and route-based musical transitions.
- **3D Engine Entry:** [`src/components/AnatomyViewport.tsx`](../src/components/AnatomyViewport.tsx) instantiates [`AnatomyViewerEngine`](../src/viewer/AnatomyViewerEngine.ts).
- **Species Registry:** [`src/creatures/registry.ts`](../src/creatures/registry.ts) defines all 7 species, URLs, facing vectors, and default camera framing.
- **Asset & License Truth:** [`src/anatomy/manifest.ts`](../src/anatomy/manifest.ts) documents every GLB and procedural module alongside [`public/models/human/License.txt`](../public/models/human/License.txt) and [`public/audio/PROVENANCE.md`](../public/audio/PROVENANCE.md).

---

← Back to [README](../README.md) · Next: [Anatomy & Asset Pipeline](ANATOMY_ASSET_PIPELINE.md) · [Validation & Testing](VALIDATION_AND_TESTING.md)
