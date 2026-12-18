# Anatomia Atlas — Project Overview

## Purpose
**Anatomia Atlas** is an interactive, multilingual (French and Arabic with full RTL support) 3D educational anatomy platform built for progressive learning of vertebrate and comparative anatomy. Users explore real and morphometric multi-layer 3D specimens across four anatomical systems: **skeleton**, **muscles**, **internal organs (viscera)**, and **external body (integument)**.

## Target Users
- Veterinary and biology students studying comparative anatomy.
- Educators demonstrating anatomical systems step by step in French or Arabic.
- Curious learners progressing from Beginner overviews to Advanced scientific terminology.

## Core Technology Stack
- **Frontend**: React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4.
- **3D Engine**: Three.js (`0.187.0`) with `OrbitControls`, `RoomEnvironment` PMREM lighting, `GLTFLoader`, local offline `DRACOLoader` (`/public/draco/`), and `MeshoptDecoder`.
- **Icons & Fonts**: `lucide-react`, DM Sans, Outfit, IBM Plex Mono, and IBM Plex Sans Arabic.
- **Localization**: JSON-driven FR (`ltr`) and AR (`rtl`) bundles (`common.json`, `anatomy.json`, `education.json`) with accent/tashkeel-insensitive search normalization.
- **Persistence**: Browser `localStorage` for exploration progress, completed guided stages, lessons, quiz scores, and achievements.
- **Offline & Desktop Path**: Service worker (`public/sw.js`), Web App Manifest (`public/manifest.webmanifest`), and static `dist/` packaging path for Tauri Windows `.msi`/`.exe` builds.

## Current Species
- **Domestic Dog** (*Canis lupus familiaris*) — Real CT/scan Meshopt GLBs (4 systems).
- **Atlantic Salmon** (*Salmo salar*) — Morphometric procedural TypeScript builder with lazy Advanced LOD.
- **Domestic Cat** (*Felis catus*) — Integration in progress using real species-specific Meshopt GLBs (4 systems).
- **Human** (*Homo sapiens*) & **Common Frog** (*Rana temporaria*) — Placeholder slots (`awaiting-assets`).

## Long-Term Vision
Expand into a cohesive comparative vertebrate anatomy atlas covering mammals, fish, amphibians, birds, reptiles, and human anatomy while maintaining offline readiness, scientific honesty (accurate provenance & licenses), and smooth performance on average PCs (8 GB RAM, integrated graphics).
