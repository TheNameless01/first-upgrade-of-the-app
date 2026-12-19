# Anatomia Atlas — Project Overview

## Purpose
**Anatomia Atlas** is an interactive, multilingual (French and Arabic with full RTL support) 3D educational anatomy platform built for progressive learning of vertebrate and comparative anatomy. Users explore real and morphometric multi-layer 3D specimens across four anatomical systems: **skeleton**, **muscles**, **internal organs (viscera)**, and **external body (integument)**.

## Target Users
- Veterinary and biology students studying comparative anatomy.
- Educators demonstrating anatomical systems step by step in French or Arabic.
- Curious learners progressing from Beginner overviews to Advanced scientific terminology.

## Core Technology Stack
- **Frontend**: React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4, with route-level `React.lazy()` code splitting and a dedicated lazy `vendor-three` chunk.
- **3D Engine**: Three.js (`0.187.0`) with `OrbitControls`, `RoomEnvironment` PMREM lighting, singleton `GLTFLoader` + local offline `DRACOLoader` (`/public/draco/`) + `MeshoptDecoder`, bounded LRU raw GLB cache, and O(1) `structureMeshesMap` indexing.
- **Icons & Fonts**: `lucide-react`, DM Sans, Outfit, IBM Plex Mono, and IBM Plex Sans Arabic.
- **Localization**: On-demand lazy JSON FR (`ltr`) and AR (`rtl`) bundles (`common`, `education`, `anatomy`, `human_anatomy`, and 14 per-species `*_learning.json` packs) with precomputed accent/tashkeel-insensitive search indexing.
- **Persistence**: Browser `localStorage` for exploration progress, completed guided stages, lessons, quiz scores, achievements, language, and decoupled `PerformanceProfile` (`eco` | `balanced` | `high`).
- **Offline & Desktop Path**: Service worker (`public/sw.js`), Web App Manifest (`public/manifest.webmanifest`), and static `dist/` packaging path for Tauri Windows `.msi`/`.exe` builds.

## Current Species (7 Live)
- **Domestic Dog** (*Canis lupus familiaris*), **Domestic Cat** (*Felis catus*), **Domestic Cow** (*Bos taurus*), **Domestic Horse** (*Equus caballus*) — Real Vet Atlas Meshopt GLBs (4 systems each).
- **Atlantic Salmon** (*Salmo salar*) & **Common Frog** (*Rana temporaria*) — Sculpted procedural TypeScript builders (`educational-schematic`).
- **Human** (*Homo sapiens*) — 7 Z-Anatomy Draco GLBs + procedural skin & female reproductive supplements (1,796 hierarchy entries, 13 sub-systems, Male/Female variants, 3 clipping planes).

## Educational Content Standards
- All learner-facing text in French (LTR) and Arabic (RTL) follows the academic writing, storytelling, terminology, and zero-technical-leak standards documented in `PROJECT_MEMORY/EDUCATIONAL_CONTENT/` and `PROJECT_SKILLS/EDUCATIONAL_CONTENT/`.
- Developer/3D provenance (`GLB`, compression, licenses, source repositories) stays strictly separated in `src/anatomy/manifest.ts` and `PROJECT_MEMORY/05_ASSET_PROVENANCE.md`.

## Long-Term Vision
Expand into a cohesive comparative vertebrate anatomy atlas covering mammals, fish, amphibians, birds, reptiles, and human anatomy while maintaining offline readiness, scientific honesty (accurate provenance & licenses), academic-grade learner-facing writing, and smooth performance on average PCs (8 GB RAM, integrated graphics).
