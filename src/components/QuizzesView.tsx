import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Info, RotateCcw, X } from 'lucide-react';
import { getStructureById } from '../anatomy/structures';
import { CREATURES } from '../creatures/registry';
import { QUIZZES } from '../education/curriculum';
import { useI18n } from '../i18n/I18nProvider';
import type {
  AdaptiveTopicId,
  LayerState,
  LearningLevel,
  QualityLevel,
} from '../types/anatomy';
import { AnatomyViewport, type AnatomyViewportHandle } from './AnatomyViewport';

interface QuizzesViewProps {
  learningLevel: LearningLevel;
  quality: QualityLevel;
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
}

export const QuizzesView: React.FC<QuizzesViewProps> = ({
  learningLevel,
  quality,
  onChangeLevel,
  onRecordAttempt,
  onRecordScore,
}) => {
  const {
    t,
    getCreatureText,
    getQuizPrompt,
    getAdaptiveQuiz,
    getStructureText,
  } = useI18n();
  const viewportRef = useRef<AnatomyViewportHandle | null>(null);

  const readySpecies = useMemo(
    () => CREATURES.filter((c) => c.availability === 'available'),
    [],
  );

  const [speciesId, setSpeciesId] = useState<string>('cat');
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [chosenKey, setChosenKey] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Interactive state for match-pairs
  const [activeLeftPair, setActiveLeftPair] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});

  // Interactive state for sequence-order
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);

  const speciesQuizzes = useMemo(() => {
    const list = QUIZZES.filter(
      (q) => q.speciesId === speciesId && q.level === learningLevel,
    );
    return [...list].sort((a, b) => (a.difficulty ?? 1) - (b.difficulty ?? 1));
  }, [speciesId, learningLevel]);

  const activeQuestion = speciesQuizzes[questionIdx];
  const adaptive = activeQuestion ? getAdaptiveQuiz(activeQuestion.id) : null;
  const targetMeta = activeQuestion
    ? getStructureById(activeQuestion.targetStructureId)
    : null;

  // Deterministic shuffled order for pairs/sequences per question ID
  const shuffledRightPairs = useMemo(() => {
    const keys = [...(activeQuestion?.pairKeys ?? [])];
    if (keys.length <= 1) return keys;
    return [...keys].reverse().map((_, i, arr) =>
      i % 2 === 0 && i + 1 < arr.length ? arr[i + 1] : i % 2 === 1 ? arr[i - 1] : arr[i],
    );
  }, [activeQuestion?.id, activeQuestion?.pairKeys]);

  const shuffledSequenceKeys = useMemo(() => {
    const keys = [...(activeQuestion?.sequenceKeys ?? [])];
    if (keys.length <= 2) return keys.reverse();
    // Deterministic reorder so learners must arrange the real pathway
    return [keys[2], keys[0], keys[4], keys[1], keys[3]].filter(Boolean);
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
  }, [activeQuestion?.id, activeQuestion?.autoFocus, activeQuestion?.targetStructureId]);

  const finalizeAnswer = (correct: boolean, key: string | null) => {
    if (answered || !activeQuestion) return;
    setAnswered(true);
    setIsCorrect(correct);
    setChosenKey(key);
    if (correct) setScore((s) => s + 1);
    onRecordAttempt?.(
      speciesId,
      activeQuestion.id,
      learningLevel,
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

  const handleNext = () => {
    if (questionIdx + 1 >= speciesQuizzes.length) {
      setFinished(true);
      onRecordScore(speciesId, score, speciesQuizzes.length, learningLevel);
    } else {
      setQuestionIdx((i) => i + 1);
      resetQuestionState();
    }
  };

  const restartQuiz = (newSpeciesId?: string, newLevel?: LearningLevel) => {
    if (newSpeciesId) setSpeciesId(newSpeciesId);
    if (newLevel) onChangeLevel(newLevel);
    setQuestionIdx(0);
    resetQuestionState();
    setScore(0);
    setFinished(false);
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

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('quizzes.title')}
          </h1>
          <p className="text-sm text-slate-600">{t('quizzes.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          {/* Level Selector */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map(
              (lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => restartQuiz(undefined, lvl)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    learningLevel === lvl
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t(`levels.${lvl}`)}
                </button>
              ),
            )}
          </div>

          {/* Species Selector */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {readySpecies.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => restartQuiz(c.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  speciesId === c.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {getCreatureText(c.id).name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {finished ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <h2 className="text-xl font-bold text-slate-900">
            {t('quizzes.finishedTitle')} · {t(`levels.${learningLevel}`)}
          </h2>
          <p className="text-3xl font-bold text-teal-700 font-mono-tabular">
            {score} / {speciesQuizzes.length} ({accuracyPct}%)
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {t('progress.masteryNote')}
          </p>
          <button
            type="button"
            onClick={() => restartQuiz()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('actions.retry')}</span>
          </button>
        </div>
      ) : activeQuestion ? (
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive 3D Quiz Viewport */}
          <div className="lg:col-span-7 bg-[#F1F5F9] border border-slate-200 rounded-2xl overflow-hidden min-h-[380px] h-[440px]">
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
              thoracicWindow={true}
              explodeFactor={0}
              quality={quality}
              learningLevel={learningLevel}
              onSelectStructure={(id) => {
                if (activeQuestion.type === 'identify-3d' && id && !answered) {
                  finalizeAnswer(id === activeQuestion.targetStructureId, id);
                }
              }}
            />
          </div>

          {/* Adaptive Question Panel */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="tabular-nums font-medium">
                  {t('quizzes.questionProgress')} {questionIdx + 1} /{' '}
                  {speciesQuizzes.length} · {t(`levels.${learningLevel}`)}
                </span>
                <span className="font-mono-tabular font-semibold text-teal-700">
                  {t('quizzes.score')}: {score}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="font-semibold text-slate-700">
                  {t(`quizzes.types.${activeQuestion.type}`)}
                </span>
                {activeQuestion.difficulty && (
                  <span className="font-mono-tabular">
                    {t('quizzes.difficultyLabel')} {activeQuestion.difficulty}/3
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                {getQuizPrompt(activeQuestion.id)}
              </h2>

              {/* 1. IDENTIFY 3D */}
              {activeQuestion.type === 'identify-3d' && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">
                    {t('quizzes.clickTargetPrompt')}
                  </p>
                  {(activeQuestion.options ?? []).map((optId) => {
                    const stText = getStructureText(optId);
                    const isTarget = optId === activeQuestion.targetStructureId;
                    const isChosen = optId === chosenKey;
                    let btnStyle =
                      'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                    if (answered) {
                      if (isTarget) {
                        btnStyle =
                          'bg-emerald-50 border-emerald-500 text-emerald-900';
                      } else if (isChosen) {
                        btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                      } else {
                        btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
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
                          <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                        )}
                        {answered && isChosen && !isTarget && (
                          <X className="w-4 h-4 text-rose-700 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 2. MULTIPLE CHOICE / RELATIONSHIP / SCENARIO / FILL TERM */}
              {(activeQuestion.type === 'multiple-choice' ||
                activeQuestion.type === 'relationship' ||
                activeQuestion.type === 'scenario' ||
                activeQuestion.type === 'fill-term') && (
                <div className="space-y-2">
                  {(activeQuestion.optionKeys ?? []).map((key) => {
                    const label = adaptive?.options?.[key] ?? key;
                    const isTarget = key === activeQuestion.correctKey;
                    const isChosen = key === chosenKey;
                    let btnStyle =
                      'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                    if (answered) {
                      if (isTarget) {
                        btnStyle =
                          'bg-emerald-50 border-emerald-500 text-emerald-900';
                      } else if (isChosen) {
                        btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                      } else {
                        btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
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
                          <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                        )}
                        {answered && isChosen && !isTarget && (
                          <X className="w-4 h-4 text-rose-700 shrink-0" />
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
                      'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                    if (answered) {
                      if (isTarget) {
                        btnStyle =
                          'bg-emerald-50 border-emerald-500 text-emerald-900';
                      } else if (isChosen) {
                        btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                      } else {
                        btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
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
                    <p className="text-xs text-slate-500">
                      {t('quizzes.matchPrompt')}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        {activeQuestion.pairKeys.map((pk) => {
                          const isMatched = Boolean(matchedPairs[pk]);
                          const isSelectedLeft = activeLeftPair === pk;
                          const pairOk =
                            answered && matchedPairs[pk] === pk;
                          return (
                            <button
                              key={pk}
                              type="button"
                              disabled={answered || isMatched}
                              onClick={() => setActiveLeftPair(pk)}
                              className={`w-full px-3 py-2 text-xs font-medium text-start border rounded-lg transition-colors cursor-pointer ${
                                answered
                                  ? pairOk
                                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                                    : 'bg-rose-50 border-rose-300 text-rose-900'
                                  : isMatched
                                    ? 'bg-teal-50 border-teal-300 text-teal-800'
                                    : isSelectedLeft
                                      ? 'bg-teal-700 border-teal-700 text-white'
                                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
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
                                  ? 'bg-slate-100 border-slate-200 text-slate-400'
                                  : activeLeftPair
                                    ? 'bg-white border-teal-300 text-slate-800 hover:bg-teal-50'
                                    : 'bg-slate-50 border-slate-200 text-slate-600'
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
                    <p className="text-xs text-slate-500">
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
                                ? 'bg-teal-50 border-teal-300 text-teal-900'
                                : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            <span>{adaptive.sequence![sk] ?? sk}</span>
                            {chosen && (
                              <span className="font-mono-tabular font-bold text-teal-700">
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
                          className="px-3 py-1.5 text-xs font-medium border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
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
                          className="flex-1 py-1.5 text-xs font-semibold bg-teal-700 disabled:bg-slate-300 text-white rounded-lg cursor-pointer"
                        >
                          {t('quizzes.submitAnswer')}
                        </button>
                      </div>
                    )}
                  </div>
                )}

              {/* Rich Feedback */}
              {answered && (
                <div className="space-y-2">
                  <div
                    className={`p-3 rounded-xl text-xs leading-relaxed border ${
                      isCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                    }`}
                  >
                    <p className="font-semibold mb-1">
                      {isCorrect ? t('quizzes.correct') : t('quizzes.incorrect')} (
                      {getStructureText(activeQuestion.targetStructureId)?.name})
                    </p>
                    <p>{feedbackText}</p>
                  </div>

                  {adaptive?.limitationNote && (
                    <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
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
                className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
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
