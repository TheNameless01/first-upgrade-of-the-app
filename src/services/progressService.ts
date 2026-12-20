import { ACHIEVEMENTS } from '../education/curriculum';
import type {
  AdaptiveTopicId,
  LearningLevel,
  RecentStructureEntry,
  UserProgress,
} from '../types/anatomy';

const PROGRESS_STORAGE_KEY = 'anatomia_user_progress_v1';
const MAX_RECENT_STRUCTURES = 12;

export type MasteryRankId =
  | 'observer'
  | 'student'
  | 'explorer'
  | 'anatomist'
  | 'specialist'
  | 'curator';

export interface MasteryRankThreshold {
  id: MasteryRankId;
  minXp: number;
}

export const MASTERY_RANKS: readonly MasteryRankThreshold[] = [
  { id: 'observer', minXp: 0 },
  { id: 'student', minXp: 150 },
  { id: 'explorer', minXp: 450 },
  { id: 'anatomist', minXp: 950 },
  { id: 'specialist', minXp: 1700 },
  { id: 'curator', minXp: 2800 },
] as const;

export interface ProgressionSummary {
  totalXp: number;
  rank: MasteryRankId;
  nextRank: MasteryRankId | null;
  rankProgressPct: number;
  xpIntoRank: number;
  xpForNextRank: number;
  totalStructures: number;
  totalStages: number;
  totalLessons: number;
  totalJourneys: number;
  totalCorrectAnswers: number;
  totalSpeciesExplored: number;
  totalAchievements: number;
}

const DEFAULT_PROGRESS: UserProgress = {
  exploredStructures: {},
  completedGuidedStages: {},
  quizScores: {},
  completedLessons: [],
  unlockedAchievements: [],
  questionAttempts: {},
  levelStats: {},
  masteredTopics: {},
  completedJourneys: [],
  recentStructures: [],
  lastActive: undefined,
};

function evaluateAchievements(progress: UserProgress): string[] {
  const totalStructures = Object.values(progress.exploredStructures).reduce(
    (sum, list) => sum + list.length,
    0,
  );
  const maxStagesInOneSpecies = Math.max(
    0,
    ...Object.values(progress.completedGuidedStages).map((s) => s.length),
  );
  const quizzesPassed = Object.values(progress.quizScores).filter(
    (q) => q.total > 0 && q.score / q.total >= 0.5,
  ).length;
  const speciesExplored = Object.values(progress.exploredStructures).filter(
    (list) => list.length > 0,
  ).length;
  const topicsMastered = Object.values(progress.masteredTopics ?? {}).reduce(
    (sum, list) => sum + list.length,
    0,
  );

  const unlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (ach.conditionType === 'structures_explored' && totalStructures >= ach.threshold) {
      unlocked.push(ach.id);
    } else if (ach.conditionType === 'stages_completed' && maxStagesInOneSpecies >= ach.threshold) {
      unlocked.push(ach.id);
    } else if (ach.conditionType === 'quizzes_passed' && quizzesPassed >= ach.threshold) {
      unlocked.push(ach.id);
    } else if (ach.conditionType === 'species_explored' && speciesExplored >= ach.threshold) {
      unlocked.push(ach.id);
    } else if (ach.conditionType === 'topics_mastered' && topicsMastered >= ach.threshold) {
      unlocked.push(ach.id);
    }
  }
  return unlocked;
}

/**
 * Pure ethical progression calculator — every XP point reflects a real completed learning activity.
 * Zero random rewards, zero streak decay, zero punitive mechanics.
 */
export function computeProgressionSummary(progress: UserProgress): ProgressionSummary {
  const totalStructures = Object.values(progress.exploredStructures).reduce(
    (sum, list) => sum + list.length,
    0,
  );
  const totalStages = Object.values(progress.completedGuidedStages).reduce(
    (sum, list) => sum + list.length,
    0,
  );
  const totalLessons = progress.completedLessons.length;
  const totalJourneys = progress.completedJourneys?.length ?? 0;
  const totalCorrectAnswers = Object.values(progress.questionAttempts ?? {}).filter(
    (rec) => rec.correct,
  ).length;
  const totalSpeciesExplored = Object.values(progress.exploredStructures).filter(
    (list) => list.length > 0,
  ).length;
  const totalAchievements = progress.unlockedAchievements.length;

  const totalXp =
    totalStructures * 10 +
    totalStages * 25 +
    totalLessons * 50 +
    totalCorrectAnswers * 15 +
    totalJourneys * 120 +
    totalAchievements * 75;

  let currentIdx = 0;
  for (let i = 0; i < MASTERY_RANKS.length; i++) {
    if (totalXp >= MASTERY_RANKS[i].minXp) {
      currentIdx = i;
    }
  }
  const current = MASTERY_RANKS[currentIdx];
  const next = MASTERY_RANKS[currentIdx + 1] ?? null;
  const xpIntoRank = totalXp - current.minXp;
  const xpForNextRank = next ? next.minXp - current.minXp : 0;
  const rankProgressPct = next
    ? Math.min(100, Math.round((xpIntoRank / xpForNextRank) * 100))
    : 100;

  return {
    totalXp,
    rank: current.id,
    nextRank: next ? next.id : null,
    rankProgressPct,
    xpIntoRank,
    xpForNextRank,
    totalStructures,
    totalStages,
    totalLessons,
    totalJourneys,
    totalCorrectAnswers,
    totalSpeciesExplored,
    totalAchievements,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const merged: UserProgress = {
      exploredStructures: parsed.exploredStructures ?? {},
      completedGuidedStages: parsed.completedGuidedStages ?? {},
      quizScores: parsed.quizScores ?? {},
      completedLessons: parsed.completedLessons ?? [],
      unlockedAchievements: parsed.unlockedAchievements ?? [],
      questionAttempts: parsed.questionAttempts ?? {},
      levelStats: parsed.levelStats ?? {},
      masteredTopics: parsed.masteredTopics ?? {},
      completedJourneys: parsed.completedJourneys ?? [],
      recentStructures: Array.isArray(parsed.recentStructures)
        ? parsed.recentStructures.slice(0, MAX_RECENT_STRUCTURES)
        : [],
      lastActive: parsed.lastActive,
    };
    merged.unlockedAchievements = evaluateAchievements(merged);
    return merged;
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): UserProgress {
  const updated: UserProgress = {
    ...progress,
    unlockedAchievements: evaluateAchievements(progress),
  };
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function recordStructureExplored(
  current: UserProgress,
  speciesId: string,
  structureId: string,
): UserProgress {
  const now = new Date().toISOString();
  const existing = current.exploredStructures[speciesId] ?? [];
  const nextExplored = existing.includes(structureId)
    ? existing
    : [...existing, structureId];

  const prevRecent = current.recentStructures ?? [];
  const alreadyTop =
    prevRecent[0]?.speciesId === speciesId && prevRecent[0]?.structureId === structureId;

  if (existing.includes(structureId) && alreadyTop) {
    return current;
  }

  const nextRecent: RecentStructureEntry[] = [
    { speciesId, structureId, at: now },
    ...prevRecent.filter(
      (entry) => !(entry.speciesId === speciesId && entry.structureId === structureId),
    ),
  ].slice(0, MAX_RECENT_STRUCTURES);

  return saveProgress({
    ...current,
    exploredStructures: {
      ...current.exploredStructures,
      [speciesId]: nextExplored,
    },
    recentStructures: nextRecent,
    lastActive: { speciesId, structureId, at: now },
  });
}

export function recordJourneyCompleted(
  current: UserProgress,
  journeyId: string,
  speciesId: string,
): UserProgress {
  const prev = current.completedJourneys ?? [];
  const now = new Date().toISOString();
  if (prev.includes(journeyId)) {
    return saveProgress({
      ...current,
      lastActive: { speciesId, at: now },
    });
  }
  return saveProgress({
    ...current,
    completedJourneys: [...prev, journeyId],
    lastActive: { speciesId, at: now },
  });
}

export function recordGuidedStage(
  current: UserProgress,
  speciesId: string,
  stage: number,
): UserProgress {
  const existing = current.completedGuidedStages[speciesId] ?? [];
  if (existing.includes(stage)) return current;
  return saveProgress({
    ...current,
    completedGuidedStages: {
      ...current.completedGuidedStages,
      [speciesId]: [...existing, stage].sort((a, b) => a - b),
    },
    lastActive: { speciesId, at: new Date().toISOString() },
  });
}

export function recordQuestionAttempt(
  current: UserProgress,
  speciesId: string,
  questionId: string,
  level: LearningLevel,
  isCorrect: boolean,
  topic?: AdaptiveTopicId,
): UserProgress {
  const attemptsMap = { ...(current.questionAttempts ?? {}) };
  const prev = attemptsMap[questionId];
  attemptsMap[questionId] = {
    correct: isCorrect,
    attempts: (prev?.attempts ?? 0) + 1,
    level,
    topic,
    lastAt: new Date().toISOString(),
  };

  const levelStatsMap = { ...(current.levelStats ?? {}) };
  const spStats = { ...(levelStatsMap[speciesId] ?? {}) };
  const prevLvl = spStats[level] ?? { answered: 0, correct: 0, challengesCompleted: 0 };
  spStats[level] = {
    answered: prevLvl.answered + 1,
    correct: prevLvl.correct + (isCorrect ? 1 : 0),
    challengesCompleted: prevLvl.challengesCompleted,
  };
  levelStatsMap[speciesId] = spStats;

  // Topic mastery requires demonstrated accuracy (at least one correct question in that topic,
  // with >= 80% accuracy across answered questions for that species + level + topic).
  const masteredMap = { ...(current.masteredTopics ?? {}) };
  if (topic) {
    const topicAttempts = Object.entries(attemptsMap).filter(
      ([qid, rec]) => qid.startsWith(`${speciesId}-`) && rec.level === level && rec.topic === topic,
    );
    const correctCount = topicAttempts.filter(([, rec]) => rec.correct).length;
    const key = `${level}:${topic}`;
    const list = new Set(masteredMap[speciesId] ?? []);
    if (topicAttempts.length >= 1 && correctCount / topicAttempts.length >= 0.8) {
      list.add(key);
    } else {
      list.delete(key);
    }
    masteredMap[speciesId] = Array.from(list);
  }

  return saveProgress({
    ...current,
    questionAttempts: attemptsMap,
    levelStats: levelStatsMap,
    masteredTopics: masteredMap,
    lastActive: { speciesId, at: new Date().toISOString() },
  });
}

export function recordQuizScore(
  current: UserProgress,
  speciesId: string,
  score: number,
  total: number,
  level?: LearningLevel,
): UserProgress {
  const levelStatsMap = { ...(current.levelStats ?? {}) };
  if (level && total > 0 && score / total >= 0.6) {
    const spStats = { ...(levelStatsMap[speciesId] ?? {}) };
    const prevLvl = spStats[level] ?? { answered: 0, correct: 0, challengesCompleted: 0 };
    spStats[level] = {
      ...prevLvl,
      challengesCompleted: prevLvl.challengesCompleted + 1,
    };
    levelStatsMap[speciesId] = spStats;
  }

  const scoreKey = level ? `${speciesId}:${level}` : speciesId;
  return saveProgress({
    ...current,
    quizScores: {
      ...current.quizScores,
      [speciesId]: {
        score,
        total,
        completedAt: new Date().toISOString(),
      },
      [scoreKey]: {
        score,
        total,
        completedAt: new Date().toISOString(),
      },
    },
    levelStats: levelStatsMap,
    lastActive: { speciesId, at: new Date().toISOString() },
  });
}

export function toggleLessonCompleted(current: UserProgress, lessonId: string): UserProgress {
  const exists = current.completedLessons.includes(lessonId);
  const completedLessons = exists
    ? current.completedLessons.filter((id) => id !== lessonId)
    : [...current.completedLessons, lessonId];
  return saveProgress({
    ...current,
    completedLessons,
  });
}

export function resetAllProgress(): UserProgress {
  const fresh: UserProgress = {
    exploredStructures: {},
    completedGuidedStages: {},
    quizScores: {},
    completedLessons: [],
    unlockedAchievements: [],
    questionAttempts: {},
    levelStats: {},
    masteredTopics: {},
    completedJourneys: [],
    recentStructures: [],
    lastActive: undefined,
  };
  saveProgress(fresh);
  return fresh;
}
