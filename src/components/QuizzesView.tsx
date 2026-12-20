import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Info,
  RotateCcw,
  Target,
  X,
} from 'lucide-react';
import { getStructureById } from '../anatomy/structures';
import { CREATURES } from '../creatures/registry';
import { LESSONS, QUIZZES } from '../education/curriculum';
import { normalizeSearchText, useI18n } from '../i18n/I18nProvider';
import type { PerformanceProfile } from '../services/performanceProfile';
import type {
  AdaptiveTopicId,
  AnatomicalSystemId,
  LayerState,
  LearningLevel,
  QualityLevel,
  QuestionAttemptRecord,
} from '../types/anatomy';
import { AnatomyViewport, type AnatomyViewportHandle } from './AnatomyViewport';

type QuizMode = 'level' | 'cumulative' | 'review-wrong';

interface SessionResultItem {
  questionId: string;
  topic: AdaptiveTopicId;
  level: LearningLevel;
  isCorrect: boolean;
}

const LEVEL_RANK: Record<LearningLevel, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

const SYSTEM_FILTER_OPTIONS: ('all' | AnatomicalSystemId)[] = [
  'all',
  'skeleton',
  'muscles',
  'organs',
  'skin',
];

interface QuizzesViewProps {
  learningLevel: LearningLevel;
  quality: QualityLevel;
  performanceProfile?: PerformanceProfile;
  questionAttempts?: Record<string, QuestionAttemptRecord>;
  onChangeLevel: (level: LearningLevel) => void;
  onRecordAttempt?: (
    speciesId: string,
    questionId: string,
    level: LearningLevel,
    isCorrect: boolean,
    topic?: AdaptiveTopicId,
  ) => void;
  onRecordScore: (
    speciesId: string,
    score: number,
    total: number,
    level?: LearningLevel,
  ) => void;
  onGoToLearn?: (speciesId: string, level: LearningLevel) => void;
}

export const QuizzesView: React.FC<QuizzesViewProps> = ({
  learningLevel,
  quality,
  performanceProfile = 'balanced',
  questionAttempts,
  onChangeLevel,
  onRecordAttempt,
  onRecordScore,
  onGoToLearn,
}) => {
  const {
    t,
    language,
    ensureSpeciesAnatomy,
    ensureLearningPack,
    getCreatureText,
    getQuizPrompt,
    getAdaptiveQuiz,
    getAdaptiveLesson,
    getStructureText,
  } = useI18n();
  const viewportRef = useRef<AnatomyViewportHandle | null>(null);

  const readySpecies = useMemo(
    () => CREATURES.filter((c) => c.availability === 'available'),
    [],
  );

  const [speciesId, setSpeciesId] = useState<string>('cat');
  useEffect(() => {
    void ensureSpeciesAnatomy(speciesId, language);
    void ensureLearningPack(speciesId, language);
  }, [speciesId, language, ensureSpeciesAnatomy, ensureLearningPack]);
  const [quizMode, setQuizMode] = useState<QuizMode>('level');
  const [systemFilter, setSystemFilter] = useState<'all' | AnatomicalSystemId>(
    'all',
  );
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [chosenKey, setChosenKey] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [sessionResults, setSessionResults] = useState<SessionResultItem[]>([]);

  // Interactive state for match-pairs
  const [activeLeftPair, setActiveLeftPair] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});

  // Interactive state for sequence-order
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);

  // Interactive state for short-answer
  const [shortAnswerInput, setShortAnswerInput] = useState('');

  // Snapshot the wrong question IDs when entering review-wrong mode or changing species,
  // so answering correctly mid-session doesn't shift the array indices underneath the user.
  const [wrongSnapshotIds, setWrongSnapshotIds] = useState<string[]>([]);

  const computeWrongIds = (spId: string) =>
    QUIZZES.filter(
      (q) => q.speciesId === spId && questionAttempts?.[q.id]?.correct === false,
    ).map((q) => q.id);

  const wrongCountForSpecies = useMemo(
    () =>
      QUIZZES.filter(
        (q) =>
          q.speciesId === speciesId &&
          questionAttempts?.[q.id]?.correct === false,
      ).length,
    [speciesId, questionAttempts],
  );

  const baseSpeciesQuizzes = useMemo(() => {
    if (quizMode === 'cumulative') {
      return QUIZZES.filter((q) => q.speciesId === speciesId).sort((a, b) => {
        const lvlDiff = LEVEL_RANK[a.level] - LEVEL_RANK[b.level];
        if (lvlDiff !== 0) return lvlDiff;
        return (a.difficulty ?? 1) - (b.difficulty ?? 1);
      });
    }
    if (quizMode === 'review-wrong') {
      const idSet = new Set(wrongSnapshotIds);
      return QUIZZES.filter(
        (q) => q.speciesId === speciesId && idSet.has(q.id),
      ).sort((a, b) => {
        const lvlDiff = LEVEL_RANK[a.level] - LEVEL_RANK[b.level];
        if (lvlDiff !== 0) return lvlDiff;
        return (a.difficulty ?? 1) - (b.difficulty ?? 1);
      });
    }
    return QUIZZES.filter(
      (q) => q.speciesId === speciesId && q.level === learningLevel,
    ).sort((a, b) => (a.difficulty ?? 1) - (b.difficulty ?? 1));
  }, [speciesId, learningLevel, quizMode, wrongSnapshotIds]);

  const speciesQuizzes = useMemo(() => {
    if (systemFilter === 'all') return baseSpeciesQuizzes;
    return baseSpeciesQuizzes.filter((q) => {
      const sys = q.focusSystem ?? getStructureById(q.targetStructureId)?.system;
      return sys === systemFilter;
    });
  }, [baseSpeciesQuizzes, systemFilter]);

  const activeQuestion = speciesQuizzes[questionIdx];
  const activeLevel: LearningLevel = activeQuestion?.level ?? learningLevel;
  const adaptive = activeQuestion ? getAdaptiveQuiz(activeQuestion.id) : null;
  const targetMeta = activeQuestion
    ? getStructureById(activeQuestion.targetStructureId)
    : null;

  // Deterministic shuffled order for pairs preserving ALL keys
  const shuffledRightPairs = useMemo(() => {
    const keys = [...(activeQuestion?.pairKeys ?? [])];
    if (keys.length <= 1) return keys;
    return [...keys].reverse().map((_, i, arr) =>
      i % 2 === 0 && i + 1 < arr.length
        ? arr[i + 1]
        : i % 2 === 1
          ? arr[i - 1]
          : arr[i],
    );
  }, [activeQuestion?.id, activeQuestion?.pairKeys]);

  // Deterministic permutation for sequences preserving ALL elements (including 6+ step pathways)
  const shuffledSequenceKeys = useMemo(() => {
    const keys = [...(activeQuestion?.sequenceKeys ?? [])];
    if (keys.length <= 1) return keys;
    if (keys.length === 2) return [...keys].reverse();
    const odd = keys.filter((_, i) => i % 2 === 1);
    const even = keys.filter((_, i) => i % 2 === 0);
    const permuted = [...odd, ...even];
    return permuted.every((k, i) => k === keys[i])
      ? [...keys].reverse()
      : permuted;
  }, [activeQuestion?.id, activeQuestion?.sequenceKeys]);

  // Configure 3D layers so deep targets (e.g., heart, diaphragm, clavicle) are clearly visible
  const quizLayers: LayerState = useMemo(() => {
    const sys = activeQuestion?.focusSystem ?? targetMeta?.system;
    if (!sys) {
      return {
        skeleton: 'ghost',
        muscles: 'hidden',
        organs: 'visible',
        skin: 'hidden',
      };
    }
    return {
      skeleton: sys === 'skeleton' ? 'visible' : 'ghost',
      muscles: sys === 'muscles' ? 'visible' : 'hidden',
      organs: sys === 'organs' ? 'visible' : 'hidden',
      skin: sys === 'skin' ? 'visible' : 'hidden',
    };
  }, [activeQuestion?.focusSystem, targetMeta]);

  const resetQuestionState = () => {
    setAnswered(false);
    setIsCorrect(false);
    setChosenKey(null);
    setActiveLeftPair(null);
    setMatchedPairs({});
    setSelectedOrder([]);
    setShortAnswerInput('');
  };

  // Focus 3D camera automatically when configured for the question
  useEffect(() => {
    if (!activeQuestion) return;
    if (activeQuestion.autoFocus === 'on-load') {
      const id = window.setTimeout(() => {
        viewportRef.current?.focusStructure(activeQuestion.targetStructureId);
      }, 280);
      return () => window.clearTimeout(id);
    }
  }, [
    activeQuestion?.id,
    activeQuestion?.autoFocus,
    activeQuestion?.targetStructureId,
  ]);

  const finalizeAnswer = (correct: boolean, key: string | null) => {
    if (answered || !activeQuestion) return;
    setAnswered(true);
    setIsCorrect(correct);
    setChosenKey(key);
    if (correct) setScore((s) => s + 1);
    setSessionResults((prev) => [
      ...prev,
      {
        questionId: activeQuestion.id,
        topic: activeQuestion.topic ?? 'integration',
        level: activeQuestion.level,
        isCorrect: correct,
      },
    ]);
    onRecordAttempt?.(
      speciesId,
      activeQuestion.id,
      activeQuestion.level,
      correct,
      activeQuestion.topic,
    );
    window.setTimeout(() => {
      viewportRef.current?.focusStructure(activeQuestion.targetStructureId);
    }, 150);
  };

  const handleRightPairClick = (rightKey: string) => {
    if (answered || !activeLeftPair || !activeQuestion?.pairKeys) return;
    const next = { ...matchedPairs, [activeLeftPair]: rightKey };
    setMatchedPairs(next);
    setActiveLeftPair(null);
    if (Object.keys(next).length === activeQuestion.pairKeys.length) {
      const allCorrect = activeQuestion.pairKeys.every((k) => next[k] === k);
      finalizeAnswer(allCorrect, 'match-pairs');
    }
  };

  const handleSequencePick = (key: string) => {
    if (answered || selectedOrder.includes(key)) return;
    setSelectedOrder((prev) => [...prev, key]);
  };

  const handleSubmitSequence = () => {
    if (answered || !activeQuestion?.sequenceKeys) return;
    const allCorrect = activeQuestion.sequenceKeys.every(
      (k, idx) => selectedOrder[idx] === k,
    );
    finalizeAnswer(allCorrect, 'sequence-order');
  };

  const handleSubmitShortAnswer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (answered || !activeQuestion) return;
    const normInput = normalizeSearchText(shortAnswerInput);
    if (!normInput) return;
    const candidates = [
      ...(adaptive?.acceptedKeywords ?? []),
      ...(activeQuestion.acceptedAnswers ?? []),
    ]
      .map((kw) => normalizeSearchText(kw))
      .filter((kw) => kw.length > 0);
    const matched = candidates.some((kw) => normInput.includes(kw));
    finalizeAnswer(matched, 'short-answer');
  };

  const handleNext = () => {
    if (questionIdx + 1 >= speciesQuizzes.length) {
      setFinished(true);
      onRecordScore(
        speciesId,
        score,
        speciesQuizzes.length,
        quizMode === 'level' ? learningLevel : undefined,
      );
    } else {
      setQuestionIdx((i) => i + 1);
      resetQuestionState();
    }
  };

  const restartQuiz = (opts?: {
    speciesId?: string;
    level?: LearningLevel;
    mode?: QuizMode;
    system?: 'all' | AnatomicalSystemId;
  }) => {
    const nextSpecies = opts?.speciesId ?? speciesId;
    const nextMode = opts?.mode ?? quizMode;
    if (opts?.speciesId) setSpeciesId(opts.speciesId);
    if (opts?.level) onChangeLevel(opts.level);
    if (opts?.mode) setQuizMode(opts.mode);
    if (opts?.system) setSystemFilter(opts.system);
    if (nextMode === 'review-wrong') {
      setWrongSnapshotIds(computeWrongIds(nextSpecies));
    }
    setQuestionIdx(0);
    resetQuestionState();
    setScore(0);
    setFinished(false);
    setSessionResults([]);
  };

  const highlightId = answered
    ? activeQuestion?.targetStructureId ?? null
    : activeQuestion?.autoFocus === 'on-load'
      ? activeQuestion.targetStructureId
      : chosenKey;

  const feedbackText = useMemo(() => {
    if (!answered || !activeQuestion) return '';
    if (adaptive) {
      if (isCorrect) return adaptive.correctFeedback;
      if (chosenKey && adaptive.wrongFeedback?.[chosenKey]) {
        return adaptive.wrongFeedback[chosenKey];
      }
      return adaptive.genericWrongFeedback ?? t('quizzes.incorrect');
    }
    return isCorrect ? t('quizzes.correct') : t('quizzes.incorrect');
  }, [answered, activeQuestion, adaptive, isCorrect, chosenKey, t]);

  const accuracyPct =
    speciesQuizzes.length > 0
      ? Math.round((score / speciesQuizzes.length) * 100)
      : 0;

  // Session summary breakdown by topic
  const topicBreakdown = useMemo(() => {
    const map = new Map<
      AdaptiveTopicId,
      { topic: AdaptiveTopicId; correct: number; total: number }
    >();
    for (const r of sessionResults) {
      const entry = map.get(r.topic) ?? { topic: r.topic, correct: 0, total: 0 };
      entry.total += 1;
      if (r.isCorrect) entry.correct += 1;
      map.set(r.topic, entry);
    }
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        pct: Math.round((item.correct / item.total) * 100),
      }))
      .sort((a, b) => a.pct - b.pct);
  }, [sessionResults]);

  const strengths = useMemo(
    () => topicBreakdown.filter((b) => b.pct >= 80),
    [topicBreakdown],
  );
  const needsRevision = useMemo(
    () => topicBreakdown.filter((b) => b.pct < 80),
    [topicBreakdown],
  );

  const recommendedLessons = useMemo(() => {
    if (needsRevision.length === 0) return [];
    const weakTopics = new Set(needsRevision.map((b) => b.topic));
    return LESSONS.filter(
      (l) => l.speciesId === speciesId && l.topic && weakTopics.has(l.topic),
    )
      .sort((a, b) => {
        const aExact = a.level === learningLevel ? 0 : 1;
        const bExact = b.level === learningLevel ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        return (a.order ?? 0) - (b.order ?? 0);
      })
      .slice(0, 4);
  }, [needsRevision, speciesId, learningLevel]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
            {t('quizzes.title')}
          </h1>
          <p className="text-sm text-[#9EB0C3]">{t('quizzes.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          {/* Level Selector (active in level mode) */}
          {quizMode === 'level' && (
            <div className="inline-flex items-center gap-1 p-1 bg-[#17222F] rounded-lg">
              {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => restartQuiz({ level: lvl })}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      learningLevel === lvl
                        ? 'bg-[#1E2C3C] text-[#F1F5F9] shadow-sm'
                        : 'text-[#9EB0C3] hover:text-[#F1F5F9]'
                    }`}
                  >
                    {t(`levels.${lvl}`)}
                  </button>
                ),
              )}
            </div>
          )}

          {/* Species Selector */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#17222F] rounded-lg">
            {readySpecies.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => restartQuiz({ speciesId: c.id })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  speciesId === c.id
                    ? 'bg-[#1E2C3C] text-[#F1F5F9] shadow-sm'
                    : 'text-[#9EB0C3] hover:text-[#F1F5F9]'
                }`}
              >
                {getCreatureText(c.id).name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mode & System Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#17222F] rounded-lg">
          {(
            [
              { id: 'level', label: t('quizzes.modeLevel') },
              { id: 'cumulative', label: t('quizzes.modeCumulative') },
              {
                id: 'review-wrong',
                label: `${t('quizzes.modeReviewWrong')}${wrongCountForSpecies > 0 ? ` (${wrongCountForSpecies})` : ''}`,
              },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => restartQuiz({ mode: mode.id })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                quizMode === mode.id
                  ? 'bg-[#1E2C3C] text-[#2DD4BF] shadow-sm font-semibold'
                  : 'text-[#9EB0C3] hover:text-[#F1F5F9]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#17222F] rounded-lg">
          {SYSTEM_FILTER_OPTIONS.map((sys) => {
            const count =
              sys === 'all'
                ? baseSpeciesQuizzes.length
                : baseSpeciesQuizzes.filter((q) => {
                    const qSys =
                      q.focusSystem ?? getStructureById(q.targetStructureId)?.system;
                    return qSys === sys;
                  }).length;
            return (
              <button
                key={sys}
                type="button"
                onClick={() => restartQuiz({ system: sys })}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  systemFilter === sys
                    ? 'bg-[#1E2C3C] text-[#F1F5F9] shadow-sm'
                    : 'text-[#9EB0C3] hover:text-[#F1F5F9]'
                }`}
              >
                <span>
                  {sys === 'all' ? t('quizzes.allSystems') : t(`systems.${sys}`)}
                </span>
                <span className="font-mono-tabular text-[11px] text-[#6D8196]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {finished ? (
        <div className="bg-[#121B25] border border-[rgba(148,179,204,0.14)] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl font-bold text-[#F1F5F9]">
              {t('quizzes.finishedTitle')} ·{' '}
              {quizMode === 'level'
                ? t(`levels.${learningLevel}`)
                : quizMode === 'cumulative'
                  ? t('quizzes.modeCumulative')
                  : t('quizzes.modeReviewWrong')}
            </h2>
            <p className="text-3xl font-bold text-[#2DD4BF] font-mono-tabular">
              {score} / {speciesQuizzes.length} ({accuracyPct}%)
            </p>
            <p className="text-xs text-[#8496AA] max-w-md mx-auto">
              {t('progress.masteryNote')}
            </p>
          </div>

          {topicBreakdown.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-[rgba(148,179,204,0.1)]">
              {/* Per-topic accuracy bars */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#F1F5F9]">
                  {t('quizzes.topicBreakdown')}
                </h3>
                <div className="space-y-2.5">
                  {topicBreakdown.map((item) => (
                    <div key={item.topic} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#BCCAD8]">
                          {t(`quizzes.topics.${item.topic}`)}
                        </span>
                        <span
                          className={`font-mono-tabular font-semibold ${
                            item.pct >= 80 ? 'text-[#34D399]' : 'text-[#E2B86B]'
                          }`}
                        >
                          {item.correct}/{item.total} ({item.pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#17222F] rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            item.pct >= 80 ? 'bg-[#34D399]' : 'bg-[#E2B86B]'
                          }`}
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strengths, Needs Revision & Recommended Lessons */}
              <div className="space-y-4">
                {strengths.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold text-[#6EE7B7] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t('quizzes.strengthsLabel')}</span>
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {strengths.map((s) => (
                        <span
                          key={s.topic}
                          className="px-2.5 py-1 text-xs font-medium bg-[#102A22] border border-[#34D399]/35 text-[#A7F3D0] rounded-lg"
                        >
                          {t(`quizzes.topics.${s.topic}`)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {needsRevision.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold text-[#E2B86B] flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      <span>{t('quizzes.needsRevisionLabel')}</span>
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {needsRevision.map((r) => (
                        <span
                          key={r.topic}
                          className="px-2.5 py-1 text-xs font-medium bg-[#241E13] border border-[#E2B86B]/35 text-[#F5DEB0] rounded-lg"
                        >
                          {t(`quizzes.topics.${r.topic}`)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {recommendedLessons.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <h3 className="text-xs font-semibold text-[#DCE5EF] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#2DD4BF]" />
                      <span>{t('quizzes.recommendedLessons')}</span>
                    </h3>
                    <div className="space-y-1.5">
                      {recommendedLessons.map((lesson) => {
                        const title =
                          getAdaptiveLesson(lesson.id)?.title ?? lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => onGoToLearn?.(speciesId, lesson.level)}
                            className="w-full text-start px-3 py-2 text-xs bg-[#0E151E] hover:bg-[#0F2426] border border-[rgba(148,179,204,0.14)] hover:border-[#2DD4BF]/50 rounded-xl transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="font-medium text-[#DCE5EF]">
                              {title}
                            </span>
                            <span className="text-[11px] text-[#2DD4BF] shrink-0">
                              {t(`levels.${lesson.level}`)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => restartQuiz()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2DD4BF] hover:bg-[#5EEAD4] text-[#062825] text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t('actions.retry')}</span>
            </button>
            {quizMode !== 'review-wrong' && wrongCountForSpecies > 0 && (
              <button
                type="button"
                onClick={() => restartQuiz({ mode: 'review-wrong', system: 'all' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#17222F] border border-[rgba(148,179,204,0.22)] hover:bg-[#1E2C3C] text-[#DCE5EF] text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <span>
                  {t('quizzes.modeReviewWrong')} ({wrongCountForSpecies})
                </span>
              </button>
            )}
          </div>
        </div>
      ) : speciesQuizzes.length === 0 ? (
        <div className="bg-[#121B25] border border-[rgba(148,179,204,0.14)] rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#BCCAD8]">
            {quizMode === 'review-wrong'
              ? t('quizzes.noWrongQuestions')
              : t('library.empty')}
          </p>
          <button
            type="button"
            onClick={() => restartQuiz({ mode: 'level', system: 'all' })}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#2DD4BF] hover:bg-[#5EEAD4] text-[#062825] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <span>{t('quizzes.modeLevel')}</span>
          </button>
        </div>
      ) : activeQuestion ? (
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive 3D Quiz Viewport */}
          <div className="lg:col-span-7 bg-[#0E1620] border border-[rgba(148,179,204,0.14)] rounded-2xl overflow-hidden min-h-[380px] h-[440px]">
            <AnatomyViewport
              ref={viewportRef}
              speciesId={speciesId}
              layerState={quizLayers}
              selectedStructureId={highlightId}
              isolatedStructureId={null}
              hiddenStructureIds={[]}
              ghostedStructureIds={activeQuestion.ghostStructureIds ?? []}
              labelTargetIds={
                answered || activeQuestion.autoFocus === 'on-load'
                  ? [activeQuestion.targetStructureId]
                  : []
              }
              showSelectedBadge={
                answered ||
                (activeQuestion.type !== 'identify-3d' &&
                  activeQuestion.autoFocus === 'on-load')
              }
              thoracicWindow={true}
              explodeFactor={0}
              quality={quality}
              learningLevel={activeLevel}
              performanceProfile={performanceProfile}
              humanVariant={
                speciesId === 'human' &&
                getStructureById(activeQuestion.targetStructureId)?.sexVariant === 'female'
                  ? 'female'
                  : 'male'
              }
              onSelectStructure={(id) => {
                if (activeQuestion.type === 'identify-3d' && id && !answered) {
                  finalizeAnswer(id === activeQuestion.targetStructureId, id);
                }
              }}
            />
          </div>

          {/* Adaptive Question Panel */}
          <div className="lg:col-span-5 bg-[#121B25] border border-[rgba(148,179,204,0.14)] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8496AA]">
                <span className="tabular-nums font-medium">
                  {t('quizzes.questionProgress')} {questionIdx + 1} /{' '}
                  {speciesQuizzes.length} · {t(`levels.${activeLevel}`)}
                </span>
                <span className="font-mono-tabular font-semibold text-[#2DD4BF]">
                  {t('quizzes.score')}: {score}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-[#8496AA]">
                <span className="font-semibold text-[#BCCAD8]">
                  {t(`quizzes.types.${activeQuestion.type}`)}
                </span>
                {activeQuestion.difficulty && (
                  <span className="font-mono-tabular">
                    {t('quizzes.difficultyLabel')} {activeQuestion.difficulty}/3
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-lg font-semibold text-[#F1F5F9] leading-snug">
                {getQuizPrompt(activeQuestion.id)}
              </h2>

              {/* 1. IDENTIFY 3D */}
              {activeQuestion.type === 'identify-3d' && (
                <div className="space-y-2">
                  <p className="text-xs text-[#8496AA]">
                    {t('quizzes.clickTargetPrompt')}
                  </p>
                  {(activeQuestion.options ?? []).map((optId) => {
                    const stText = getStructureText(optId);
                    const isTarget = optId === activeQuestion.targetStructureId;
                    const isChosen = optId === chosenKey;
                    let btnStyle =
                      'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#DCE5EF] hover:bg-[#1E2C3C]';
                    if (answered) {
                      if (isTarget) {
                        btnStyle =
                          'bg-[#102A22] border-[#34D399] text-[#A7F3D0]';
                      } else if (isChosen) {
                        btnStyle = 'bg-[#2A161A] border-[#F07178] text-[#FECDD3]';
                      } else {
                        btnStyle = 'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#6D8196]';
                      }
                    }

                    return (
                      <button
                        key={optId}
                        type="button"
                        disabled={answered}
                        onClick={() => finalizeAnswer(isTarget, optId)}
                        className={`w-full px-4 py-2.5 text-sm font-medium text-start border rounded-xl transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                      >
                        <span>{stText?.name ?? optId}</span>
                        {answered && isTarget && (
                          <Check className="w-4 h-4 text-[#34D399] shrink-0" />
                        )}
                        {answered && isChosen && !isTarget && (
                          <X className="w-4 h-4 text-[#F07178] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 2. MULTIPLE CHOICE / RELATIONSHIP / SCENARIO / FILL TERM / SPECIES COMPARE */}
              {(activeQuestion.type === 'multiple-choice' ||
                activeQuestion.type === 'relationship' ||
                activeQuestion.type === 'scenario' ||
                activeQuestion.type === 'fill-term' ||
                activeQuestion.type === 'species-compare') && (
                <div className="space-y-2">
                  {(activeQuestion.optionKeys ?? []).map((key) => {
                    const label = adaptive?.options?.[key] ?? key;
                    const isTarget = key === activeQuestion.correctKey;
                    const isChosen = key === chosenKey;
                    let btnStyle =
                      'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#DCE5EF] hover:bg-[#1E2C3C]';
                    if (answered) {
                      if (isTarget) {
                        btnStyle =
                          'bg-[#102A22] border-[#34D399] text-[#A7F3D0]';
                      } else if (isChosen) {
                        btnStyle = 'bg-[#2A161A] border-[#F07178] text-[#FECDD3]';
                      } else {
                        btnStyle = 'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#6D8196]';
                      }
                    }
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={answered}
                        onClick={() => finalizeAnswer(isTarget, key)}
                        className={`w-full px-4 py-2.5 text-sm font-medium text-start border rounded-xl transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                      >
                        <span>{label}</span>
                        {answered && isTarget && (
                          <Check className="w-4 h-4 text-[#34D399] shrink-0" />
                        )}
                        {answered && isChosen && !isTarget && (
                          <X className="w-4 h-4 text-[#F07178] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 3. TRUE / FALSE */}
              {activeQuestion.type === 'true-false' && (
                <div className="grid grid-cols-2 gap-3">
                  {[true, false].map((val) => {
                    const key = val ? 'true' : 'false';
                    const isTarget = val === activeQuestion.correctBool;
                    const isChosen = key === chosenKey;
                    let btnStyle =
                      'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#DCE5EF] hover:bg-[#1E2C3C]';
                    if (answered) {
                      if (isTarget) {
                        btnStyle =
                          'bg-[#102A22] border-[#34D399] text-[#A7F3D0]';
                      } else if (isChosen) {
                        btnStyle = 'bg-[#2A161A] border-[#F07178] text-[#FECDD3]';
                      } else {
                        btnStyle = 'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#6D8196]';
                      }
                    }
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={answered}
                        onClick={() => finalizeAnswer(isTarget, key)}
                        className={`py-3 text-sm font-semibold border rounded-xl transition-colors cursor-pointer ${btnStyle}`}
                      >
                        {val ? t('quizzes.trueLabel') : t('quizzes.falseLabel')}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 4. MATCH PAIRS */}
              {activeQuestion.type === 'match-pairs' &&
                activeQuestion.pairKeys &&
                adaptive?.pairs && (
                  <div className="space-y-2">
                    <p className="text-xs text-[#8496AA]">
                      {t('quizzes.matchPrompt')}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        {activeQuestion.pairKeys.map((pk) => {
                          const isMatched = Boolean(matchedPairs[pk]);
                          const isSelectedLeft = activeLeftPair === pk;
                          const pairOk = answered && matchedPairs[pk] === pk;
                          return (
                            <button
                              key={pk}
                              type="button"
                              disabled={answered || isMatched}
                              onClick={() => setActiveLeftPair(pk)}
                              className={`w-full px-3 py-2 text-xs font-medium text-start border rounded-lg transition-colors cursor-pointer ${
                                answered
                                  ? pairOk
                                    ? 'bg-[#102A22] border-[#34D399] text-[#A7F3D0]'
                                    : 'bg-[#2A161A] border-[#F07178]/70 text-[#FECDD3]'
                                  : isMatched
                                    ? 'bg-[#0F2426] border-[#2DD4BF]/45 text-[#5EEAD4]'
                                    : isSelectedLeft
                                      ? 'bg-[#2DD4BF] border-[#2DD4BF] text-[#062825]'
                                      : 'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#DCE5EF] hover:bg-[#1E2C3C]'
                              }`}
                            >
                              {adaptive.pairs![pk]?.left ?? pk}
                            </button>
                          );
                        })}
                      </div>
                      <div className="space-y-2">
                        {shuffledRightPairs.map((rk) => {
                          const used = Object.values(matchedPairs).includes(rk);
                          return (
                            <button
                              key={rk}
                              type="button"
                              disabled={answered || !activeLeftPair || used}
                              onClick={() => handleRightPairClick(rk)}
                              className={`w-full px-3 py-2 text-xs text-start border rounded-lg transition-colors cursor-pointer ${
                                used
                                  ? 'bg-[#17222F] border-[rgba(148,179,204,0.14)] text-[#6D8196]'
                                  : activeLeftPair
                                    ? 'bg-[#121B25] border-[#2DD4BF]/45 text-[#DCE5EF] hover:bg-[#0F2426]'
                                    : 'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#9EB0C3]'
                              }`}
                            >
                              {adaptive.pairs![rk]?.right ?? rk}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

              {/* 5. SEQUENCE ORDER */}
              {activeQuestion.type === 'sequence-order' &&
                activeQuestion.sequenceKeys &&
                adaptive?.sequence && (
                  <div className="space-y-3">
                    <p className="text-xs text-[#8496AA]">
                      {t('quizzes.sequencePrompt')}
                    </p>
                    <div className="space-y-1.5">
                      {shuffledSequenceKeys.map((sk) => {
                        const pos = selectedOrder.indexOf(sk);
                        const chosen = pos !== -1;
                        return (
                          <button
                            key={sk}
                            type="button"
                            disabled={answered || chosen}
                            onClick={() => handleSequencePick(sk)}
                            className={`w-full px-3 py-2 text-xs font-medium text-start border rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              chosen
                                ? 'bg-[#0F2426] border-[#2DD4BF]/45 text-[#99F6E4]'
                                : 'bg-[#0E151E] border-[rgba(148,179,204,0.14)] text-[#DCE5EF] hover:bg-[#1E2C3C]'
                            }`}
                          >
                            <span>{adaptive.sequence![sk] ?? sk}</span>
                            {chosen && (
                              <span className="font-mono-tabular font-bold text-[#2DD4BF]">
                                {pos + 1}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {!answered && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder([])}
                          className="px-3 py-1.5 text-xs font-medium border border-[rgba(148,179,204,0.14)] text-[#9EB0C3] hover:bg-[#1E2C3C] rounded-lg cursor-pointer"
                        >
                          {t('quizzes.sequenceReset')}
                        </button>
                        <button
                          type="button"
                          disabled={
                            selectedOrder.length !==
                            activeQuestion.sequenceKeys.length
                          }
                          onClick={handleSubmitSequence}
                          className="flex-1 py-1.5 text-xs font-semibold bg-[#2DD4BF] disabled:bg-[#1E2C3C] disabled:text-[#8496AA] text-[#062825] rounded-lg cursor-pointer"
                        >
                          {t('quizzes.submitAnswer')}
                        </button>
                      </div>
                    )}
                  </div>
                )}

              {/* 6. SHORT ANSWER */}
              {activeQuestion.type === 'short-answer' && (
                <form onSubmit={handleSubmitShortAnswer} className="space-y-3">
                  <input
                    type="text"
                    value={shortAnswerInput}
                    disabled={answered}
                    onChange={(e) => setShortAnswerInput(e.target.value)}
                    placeholder={t('quizzes.shortAnswerPlaceholder')}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-xl focus:outline-none focus:border-[#2DD4BF] focus:bg-[#17222F] disabled:opacity-70"
                  />
                  {!answered && (
                    <button
                      type="submit"
                      disabled={!shortAnswerInput.trim()}
                      className="w-full py-2 text-xs font-semibold bg-[#2DD4BF] disabled:bg-[#1E2C3C] disabled:text-[#8496AA] hover:bg-[#5EEAD4] text-[#062825] rounded-lg transition-colors cursor-pointer"
                    >
                      {t('quizzes.submitAnswer')}
                    </button>
                  )}
                  {answered && adaptive?.sampleAnswer && (
                    <div className="text-xs bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-xl px-3 py-2 text-[#BCCAD8]">
                      <span className="font-semibold text-[#F1F5F9]">
                        {t('quizzes.sampleAnswerLabel')}:{' '}
                      </span>
                      <span>{adaptive.sampleAnswer}</span>
                    </div>
                  )}
                </form>
              )}

              {/* Rich Feedback */}
              {answered && (
                <div className="space-y-2">
                  <div
                    className={`p-3 rounded-xl text-xs leading-relaxed border ${
                      isCorrect
                        ? 'bg-[#102A22] border-[#34D399]/35 text-[#D1FAE5]'
                        : 'bg-[#2A161A] border-[#F07178]/35 text-[#FFE4E6]'
                    }`}
                  >
                    <p className="font-semibold mb-1">
                      {isCorrect ? t('quizzes.correct') : t('quizzes.incorrect')} (
                      {getStructureText(activeQuestion.targetStructureId)?.name})
                    </p>
                    <p>{feedbackText}</p>
                  </div>

                  {adaptive?.limitationNote && (
                    <p className="text-[11px] text-[#F5DEB0] bg-[#241E13] border border-[#E2B86B]/35 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#E2B86B]" />
                      <span>{adaptive.limitationNote}</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {answered && (
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-2.5 bg-[#2DD4BF] hover:bg-[#5EEAD4] text-[#062825] text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {questionIdx + 1 >= speciesQuizzes.length
                  ? t('actions.finish')
                  : t('actions.next')}
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
