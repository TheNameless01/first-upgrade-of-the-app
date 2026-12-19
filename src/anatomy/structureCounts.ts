import type { LearningLevel } from '../types/anatomy';

/**
 * Lightweight precomputed structure counts per species and learning level so
 * the Home screen renders instantaneously without pulling the full 2,386-structure
 * metadata graph (including humanZaCatalogData.json) into the initial entry bundle.
 *
 * Verified against src/anatomy/structures.ts:
 * dog: 132 (15/43/102), salmon: 39 (10/22/33), cat: 134 (17/39/106),
 * cow: 104 (22/52/86), horse: 107 (18/53/90), human: 1796 (34/118/1653),
 * frog: 74 (22/48/62).
 */
export const CREATURE_STRUCTURE_COUNTS: Record<string, Record<LearningLevel, number>> = {
  dog: { beginner: 15, intermediate: 43, advanced: 102 },
  salmon: { beginner: 10, intermediate: 22, advanced: 33 },
  cat: { beginner: 17, intermediate: 39, advanced: 106 },
  cow: { beginner: 22, intermediate: 52, advanced: 86 },
  horse: { beginner: 18, intermediate: 53, advanced: 90 },
  human: { beginner: 34, intermediate: 118, advanced: 1653 },
  frog: { beginner: 22, intermediate: 48, advanced: 62 },
};

export function getStructureCountForLevel(speciesId: string, level: LearningLevel): number {
  return CREATURE_STRUCTURE_COUNTS[speciesId]?.[level] ?? 0;
}
