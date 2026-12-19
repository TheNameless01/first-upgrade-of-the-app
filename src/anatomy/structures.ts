import type {
  AnatomicalStructureMeta,
  AnatomicalSystemId,
  LearningLevel,
} from '../types/anatomy';
import { CAT_STRUCTURES } from './catHierarchy';
import { COW_STRUCTURES } from './cowHierarchy';
import { DOG_STRUCTURES } from './dogHierarchy';
import { FROG_STRUCTURES } from './frogHierarchy';
import { HORSE_STRUCTURES } from './horseHierarchy';
import { HUMAN_STRUCTURES } from './humanHierarchy';
import { SALMON_STRUCTURES } from './salmonHierarchy';

export const ANATOMICAL_STRUCTURES: AnatomicalStructureMeta[] = [
  ...DOG_STRUCTURES,
  ...CAT_STRUCTURES,
  ...COW_STRUCTURES,
  ...HORSE_STRUCTURES,
  ...SALMON_STRUCTURES,
  ...FROG_STRUCTURES,
  ...HUMAN_STRUCTURES,
];

export const LEVEL_RANK: Record<LearningLevel, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

// Precomputed O(1) lookup indexes built once at module init (avoids repeated linear scans over 2,386+ structures)
const STRUCTURE_MAP = new Map<string, AnatomicalStructureMeta>();
const BY_SPECIES_MAP = new Map<string, AnatomicalStructureMeta[]>();
const BY_SPECIES_LEVEL_MAP = new Map<string, AnatomicalStructureMeta[]>();
const BY_SPECIES_SYSTEM_MAP = new Map<string, AnatomicalStructureMeta[]>();
const BY_SPECIES_SYSTEM_LEVEL_MAP = new Map<string, AnatomicalStructureMeta[]>();
const CHILDREN_MAP = new Map<string, AnatomicalStructureMeta[]>();
const CHILDREN_LEVEL_MAP = new Map<string, AnatomicalStructureMeta[]>();

const RESOLVED_LEVEL_CACHE = new Map<string, string>();
const ANCESTORS_CACHE = new Map<string, AnatomicalStructureMeta[]>();
const BEGINNER_COLOR_CACHE = new Map<string, string | undefined>();

function pushBucket<T>(map: Map<string, T[]>, key: string, item: T) {
  let bucket = map.get(key);
  if (!bucket) {
    bucket = [];
    map.set(key, bucket);
  }
  bucket.push(item);
}

for (const s of ANATOMICAL_STRUCTURES) {
  STRUCTURE_MAP.set(s.id, s);
  pushBucket(BY_SPECIES_MAP, s.speciesId, s);
  pushBucket(BY_SPECIES_SYSTEM_MAP, `${s.speciesId}:${s.system}`, s);
  if (s.parentId) {
    pushBucket(CHILDREN_MAP, s.parentId, s);
  }
  for (const lvl of s.visibleInLevels) {
    pushBucket(BY_SPECIES_LEVEL_MAP, `${s.speciesId}:${lvl}`, s);
    pushBucket(BY_SPECIES_SYSTEM_LEVEL_MAP, `${s.speciesId}:${s.system}:${lvl}`, s);
    if (s.parentId) {
      pushBucket(CHILDREN_LEVEL_MAP, `${s.parentId}:${lvl}`, s);
    }
  }
}

const EMPTY_LIST: AnatomicalStructureMeta[] = [];

export function isLevelAtLeast(current: LearningLevel, min?: LearningLevel): boolean {
  if (!min) return true;
  return LEVEL_RANK[current] >= LEVEL_RANK[min];
}

export function getStructuresBySpecies(speciesId: string): AnatomicalStructureMeta[] {
  return BY_SPECIES_MAP.get(speciesId) ?? EMPTY_LIST;
}

export function getStructuresForLevel(
  speciesId: string,
  level: LearningLevel,
): AnatomicalStructureMeta[] {
  return BY_SPECIES_LEVEL_MAP.get(`${speciesId}:${level}`) ?? EMPTY_LIST;
}

export function getStructureById(id: string): AnatomicalStructureMeta | undefined {
  return STRUCTURE_MAP.get(id);
}

export function getStructuresBySystem(
  speciesId: string,
  system: AnatomicalSystemId,
  level?: LearningLevel,
): AnatomicalStructureMeta[] {
  if (level) {
    return BY_SPECIES_SYSTEM_LEVEL_MAP.get(`${speciesId}:${system}:${level}`) ?? EMPTY_LIST;
  }
  return BY_SPECIES_SYSTEM_MAP.get(`${speciesId}:${system}`) ?? EMPTY_LIST;
}

/**
 * Resolves any fine-grained leaf structure ID (or parent node ID) to the
 * corresponding selectable structure at `level`, walking up `parentId` when needed,
 * or descending via precomputed CHILDREN_MAP if switching to a finer level.
 */
export function resolveStructureForLevel(structureId: string, level: LearningLevel): string {
  const cacheKey = `${structureId}:${level}`;
  const cached = RESOLVED_LEVEL_CACHE.get(cacheKey);
  if (cached !== undefined) return cached;

  const start = STRUCTURE_MAP.get(structureId);
  if (!start) return structureId;
  if (start.visibleInLevels.includes(level)) {
    RESOLVED_LEVEL_CACHE.set(cacheKey, start.id);
    return start.id;
  }

  // Walk upward toward parent group if switching to a simpler level
  let cur: AnatomicalStructureMeta | undefined = start;
  const visited = new Set<string>();
  while (cur && cur.parentId && !visited.has(cur.id)) {
    visited.add(cur.id);
    const parent = STRUCTURE_MAP.get(cur.parentId);
    if (!parent) break;
    if (parent.visibleInLevels.includes(level)) {
      RESOLVED_LEVEL_CACHE.set(cacheKey, parent.id);
      return parent.id;
    }
    cur = parent;
  }

  // Otherwise descend via precomputed CHILDREN_MAP (O(subtree) instead of O(N*subtree))
  const queue: string[] = [start.id];
  const seen = new Set<string>(queue);
  while (queue.length > 0) {
    const pid = queue.shift()!;
    const children = CHILDREN_MAP.get(pid);
    if (!children) continue;
    for (const candidate of children) {
      if (seen.has(candidate.id)) continue;
      if (candidate.visibleInLevels.includes(level)) {
        RESOLVED_LEVEL_CACHE.set(cacheKey, candidate.id);
        return candidate.id;
      }
      seen.add(candidate.id);
      queue.push(candidate.id);
    }
  }

  RESOLVED_LEVEL_CACHE.set(cacheKey, structureId);
  return structureId;
}

export function getStructureAncestors(id: string): AnatomicalStructureMeta[] {
  const cached = ANCESTORS_CACHE.get(id);
  if (cached) return cached;

  const ancestors: AnatomicalStructureMeta[] = [];
  let cur = STRUCTURE_MAP.get(id);
  const visited = new Set<string>();
  while (cur?.parentId && !visited.has(cur.id)) {
    visited.add(cur.id);
    const parent = STRUCTURE_MAP.get(cur.parentId);
    if (!parent) break;
    ancestors.unshift(parent);
    cur = parent;
  }
  ANCESTORS_CACHE.set(id, ancestors);
  return ancestors;
}

export function getStructureChildren(
  parentId: string,
  level?: LearningLevel,
): AnatomicalStructureMeta[] {
  if (level) {
    return CHILDREN_LEVEL_MAP.get(`${parentId}:${level}`) ?? EMPTY_LIST;
  }
  return CHILDREN_MAP.get(parentId) ?? EMPTY_LIST;
}

export function getBeginnerGroupColor(structureId: string): string | undefined {
  if (BEGINNER_COLOR_CACHE.has(structureId)) {
    return BEGINNER_COLOR_CACHE.get(structureId);
  }
  let result: string | undefined;
  let cur = STRUCTURE_MAP.get(structureId);
  const visited = new Set<string>();
  while (cur && !visited.has(cur.id)) {
    if (cur.beginnerGroupColor) {
      result = cur.beginnerGroupColor;
      break;
    }
    visited.add(cur.id);
    cur = cur.parentId ? STRUCTURE_MAP.get(cur.parentId) : undefined;
  }
  BEGINNER_COLOR_CACHE.set(structureId, result);
  return result;
}
