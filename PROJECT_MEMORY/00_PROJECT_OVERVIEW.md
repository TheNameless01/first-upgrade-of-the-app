# Anatomia Atlas — Project Overview

*Updated 2026-12-20 (Session 14 — English Integration & Permanent Memory System).*

Anatomia Atlas is an interactive, trilingual (`English | Français | العربية`), offline-capable 3D comparative anatomy learning platform built with React, TypeScript, Vite, Tailwind CSS, and Three.js.

## Mission
Deliver scientifically accurate, progressively layered 3D anatomical exploration and adaptive assessment across **7 vertebrate species** (Dog, Cat, Cow, Horse, Atlantic Salmon, Common Frog, and Human) with zero UI clutter, native LTR/RTL support, and strict quality-preserving resource budgets.

## Core Capabilities
- **7 Interactive 3D Specimens**: 5 GLB-backed species (`dog`, `cat`, `cow`, `horse`, `human` — **23 GLBs, 46.87 MiB**) and 2 procedural TypeScript species (`salmon`, `frog`), plus landmark-aligned procedural supplements for Human skin and female pelvic organs.
- **3 Learning Levels**: `beginner`, `intermediate`, `advanced` (controls terminology depth and visible structural granularity).
- **Trilingual First-Class Localization**: Default `'en'` (English, LTR), full `'fr'` (French, LTR), and full `'ar'` (Arabic, RTL) with exact parity across UI, anatomy catalogs, **210 lessons**, and **216 adaptive quizzes** (10 interactive formats).
- **13 Human Subsystems + Male/Female Variants**: Full Z-Anatomy Draco dataset (`2,827/2,827` raw nodes mapped to `1,643` canonical leaves + `153` macro/supplement specs = **1,796** entries).
- **Decoupled Performance Controls**: `QualityLevel` (`low|medium|high`) and `PerformanceProfile` (`eco|balanced|high`) operate independently from `LearningLevel`.

## Memory System Entry Points
- New sessions: `PROJECT_MEMORY/QUICK_START_FOR_NEW_SESSIONS.md` → `PROJECT_MEMORY/11_SESSION_HANDOVER.md` → `PROJECT_MEMORY/FILE_INDEX.md`.
- Deep specialty docs: `PROJECT_MEMORY/PERFORMANCE/` and `PROJECT_MEMORY/EDUCATIONAL_CONTENT/`.
