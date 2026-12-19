# Skill: 3D Asset Pipeline Optimization

## Purpose
Optimize GLB/GLTF loading, decompression, caching, and streaming without altering anatomical fidelity, mesh completeness, or texture quality.

## Core Patterns (Applied in `src/viewer/glbLoader.ts`)
1. **Singleton Loaders & Decoders**: Keep a single module-level `DRACOLoader` (configured once with local offline path `/draco/`) and `GLTFLoader` (with `MeshoptDecoder`). Creating/disposing a `DRACOLoader` per file repeatedly tears down WASM workers.
2. **In-Flight Fetch Deduplication**: Track active fetches in `inFlightBufferRequests: Map<string, Promise<ArrayBuffer>>` so rapid route/layer toggles never trigger duplicate downloads.
3. **Bounded LRU Raw Buffer Cache**: Cache compressed `ArrayBuffer` payloads up to a profile-driven budget (`eco`: 0 MB, `balanced`: 24 MB, `high`: 56 MB). Evict least-recently-used entries strictly when over budget.
4. **Neuter-Safe Parsing**: Always pass `buffer.slice(0)` to `loader.parse()` so worker `ArrayBuffer` transfers cannot detach the cached copy.
5. **Bounded Streaming Concurrency**: Batch multi-module loads (e.g., Human 7 Z-Anatomy GLBs) using `PerformanceProfile.humanModuleConcurrency` (`2 / 3 / 6`) to prevent simultaneous WASM decode spikes on low-memory PCs.
6. **Offline-First Decoder Strategy**: Serve Draco WASM files locally from `public/draco/` so the app never depends on external CDNs. Note any duplicate bundler-emitted decoder assets for future cleanup only after live browser verification.

## Safety Rules
- Never decimate anatomical meshes or downscale scientific textures under the label of "optimization".
- Always verify geometry/mesh counts and `validate-content.mjs` pass after loader changes.
