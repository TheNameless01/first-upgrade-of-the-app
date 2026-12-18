import { ACHIEVEMENTS } from '../education/curriculum';
import type { AdaptiveTopicId, LearningLevel, UserProgress } from '../types/anatomy';

const PROGRESS_STORAGE_KEY = 'anatomia_user_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  exploredStructures: {},
  completedGuidedStages: {},
  quizScores: {},
  completedLessons: [],
  unlockedAchievements: [],
  questionAttempts: {},
  levelStats: {},
  masteredTopics: {},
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
  const existing = current.exploredStructures[speciesId] ?? [];
  if (existing.includes(structureId)) return current;
  return saveProgress({
    ...current,
    exploredStructures: {
      ...current.exploredStructures,
      [speciesId]: [...existing, structureId],
    },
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
  };
  saveProgress(fresh);
  return fresh;
}
