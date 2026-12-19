# Skill: Large Dataset Optimization

## Purpose
Keep queries, hierarchy traversals, translations, and bilingual search instantaneous as the atlas scales past 2,300+ structures, 210+ lessons, and 216+ quizzes.

## Core Patterns (Applied in `structures.ts`, `I18nProvider.tsx`, `ExplorerView.tsx`)
1. **Precomputed O(1) Lookup Maps (`src/anatomy/structures.ts`)**:
   - Build `STRUCTURE_MAP`, `BY_SPECIES_MAP`, `BY_SPECIES_LEVEL_MAP`, `BY_SPECIES_SYSTEM_MAP`, `BY_SPECIES_SYSTEM_LEVEL_MAP`, `CHILDREN_MAP`, and `CHILDREN_LEVEL_MAP` once at module initialization.
   - Replace every `array.filter()` / `array.find()` over `ANATOMICAL_STRUCTURES` with O(1) Map lookups.
2. **Memoize Derived Graph Operations**:
   - Cache `resolveStructureForLevel(id, level)`, `getStructureAncestors(id)`, and `getBeginnerGroupColor(id)` in module-level Maps.
   - Traverse `CHILDREN_MAP` directly inside BFS instead of scanning the full structure array at every queue step.
3. **O(1) Translation Access & Path Caching (`I18nProvider.tsx`)**:
   - Store loaded adaptive lessons and quizzes in `Map` instances (`lessonsMap`, `quizzesMap`).
   - Cache split dot-paths in `PATH_CACHE` inside `resolvePath()`.
4. **Precomputed Normalized Search Index (`ExplorerView.tsx`)**:
   - Unicode NFD + Arabic tashkeel normalization is expensive when executed 1,653 times per keystroke. Precompute `searchIndex: Map<string, string>` inside `useMemo` keyed on `[structures, language, bundleVersion]`, reducing keystrokes to plain `.includes()`.
5. **Version-Keyed Reactivity**:
   - Increment a lightweight `bundleVersion` counter when async locale packs land so memoized search indices and selectors update cleanly without deep-cloning dictionaries.
