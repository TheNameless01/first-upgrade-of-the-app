import React, { useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Download,
  Trash2,
} from 'lucide-react';
import { getStructuresBySpecies } from '../anatomy/structures';
import { CREATURES } from '../creatures/registry';
import { ACHIEVEMENTS } from '../education/curriculum';
import { GUIDED_JOURNEYS } from '../education/journeys';
import { useI18n } from '../i18n/I18nProvider';
import { computeProgressionSummary } from '../services/progressService';
import type { UserProgress } from '../types/anatomy';

interface ProgressViewProps {
  progress: UserProgress;
  onResetProgress: () => void;
  onOpenStructure?: (speciesId: string, structureId: string) => void;
  onStartJourney?: (journeyId: string) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onResetProgress,
  onOpenStructure,
  onStartJourney,
}) => {
  const {
    t,
    dir,
    language,
    ensureAllLearningPacks,
    getCreatureText,
    getAchievementText,
    getStructureText,
  } = useI18n();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    void ensureAllLearningPacks(language);
  }, [language, ensureAllLearningPacks]);

  const summary = useMemo(() => computeProgressionSummary(progress), [progress]);
  const recent = progress.recentStructures ?? [];
  const completedJourneys = progress.completedJourneys ?? [];

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'anatomia-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F5F9]">
            {t('progress.title')}
          </h1>
          <p className="text-sm text-[#BCCAD8] max-w-2xl">{t('progress.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={exportJson}
            className="atlas-btn-secondary px-3.5 py-2 text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('actions.exportProgress')}</span>
          </button>
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[rgba(240,113,120,0.12)] hover:bg-[rgba(240,113,120,0.2)] border border-[rgba(240,113,120,0.3)] text-[#F07178] rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('actions.resetProgress')}</span>
          </button>
        </div>
      </div>

      {/* Mastery Rank & Ethical XP Hero */}
      <section className="atlas-surface p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#E2B86B]">
              {t('progression.rankLabel')}
            </p>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F5F9]">
                {t(`progression.ranks.${summary.rank}`)}
              </h2>
              <span className="font-mono-tabular text-sm font-semibold text-[#2DD4BF]">
                {summary.totalXp} {t('progression.xpUnit')}
              </span>
            </div>
            <p className="text-xs text-[#8496AA] max-w-xl leading-relaxed">
              {t('progression.ethicalNote')}
            </p>
          </div>

          <div className="w-full md:w-72 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8496AA]">
                {summary.nextRank
                  ? `${t('progression.nextRankLabel')}: ${t(`progression.ranks.${summary.nextRank}`)}`
                  : t('progression.maxRankLabel')}
              </span>
              <span className="font-mono-tabular text-[#E2B86B] font-semibold">
                {summary.rankProgressPct}%
              </span>
            </div>
            <div className="atlas-progress-track h-2">
              <div
                className="atlas-progress-fill-gold"
                style={{ width: `${summary.rankProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[rgba(148,179,204,0.12)]">
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#F1F5F9]">
              {summary.totalStructures}
            </p>
            <p className="text-xs text-[#8496AA]">{t('progress.structuresExplored')}</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#F1F5F9]">
              {summary.totalJourneys} / {GUIDED_JOURNEYS.length}
            </p>
            <p className="text-xs text-[#8496AA]">{t('progression.journeysCompleted')}</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#F1F5F9]">
              {summary.totalLessons}
            </p>
            <p className="text-xs text-[#8496AA]">{t('progression.lessonsCompleted')}</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#F1F5F9]">
              {summary.totalCorrectAnswers}
            </p>
            <p className="text-xs text-[#8496AA]">{t('progression.correctAnswers')}</p>
          </div>
        </div>
      </section>

      {/* Recent Discoveries + Guided Journeys */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 atlas-surface p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F5F9]">
            <Clock className="w-4 h-4 text-[#2DD4BF]" />
            <h2>{t('progression.recentTitle')}</h2>
          </div>
          {recent.length === 0 ? (
            <p className="text-xs text-[#8496AA] leading-relaxed">
              {t('progression.recentEmpty')}
            </p>
          ) : (
            <div className="divide-y divide-[rgba(148,179,204,0.08)]">
              {recent.slice(0, 6).map((item) => {
                const stText = getStructureText(item.structureId);
                return (
                  <button
                    key={`${item.speciesId}-${item.structureId}`}
                    type="button"
                    onClick={() => onOpenStructure?.(item.speciesId, item.structureId)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-start hover:bg-[#17222F] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F1F5F9] truncate">
                        {stText?.name ?? item.structureId}
                      </p>
                      <p className="text-[11px] text-[#8496AA]">
                        {getCreatureText(item.speciesId).name}
                      </p>
                    </div>
                    <ArrowIcon className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 atlas-surface p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F5F9]">
            <BookOpen className="w-4 h-4 text-[#E2B86B]" />
            <h2>{t('journeys.title')}</h2>
          </div>
          <div className="divide-y divide-[rgba(148,179,204,0.08)]">
            {GUIDED_JOURNEYS.slice(0, 5).map((j) => {
              const done = completedJourneys.includes(j.id);
              return (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => onStartJourney?.(j.id)}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-start hover:bg-[#17222F] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F1F5F9] truncate">
                      {j.title[language]}
                    </p>
                    <p className="text-[11px] text-[#8496AA]">
                      {getCreatureText(j.speciesId).name} · {j.steps.length}{' '}
                      {t('journeys.stepsLabel')}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      done ? 'text-[#34D399]' : 'text-[#2DD4BF]'
                    }`}
                  >
                    {done ? t('learn.completed') : t('actions.startJourney')}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Per-Creature Breakdown */}
      <section className="space-y-4">
        <div className="grid md:grid-cols-2 gap-5">
          {CREATURES.filter((c) => c.availability === 'available').map((creature) => {
            const explored = progress.exploredStructures[creature.id]?.length ?? 0;
            const total = getStructuresBySpecies(creature.id).length;
            const pct = total > 0 ? Math.round((explored / total) * 100) : 0;
            const stages = progress.completedGuidedStages[creature.id] ?? [];
            const quiz = progress.quizScores[creature.id];
            const spLevelStats = progress.levelStats?.[creature.id] ?? {};
            const spMastered = progress.masteredTopics?.[creature.id] ?? [];

            return (
              <div key={creature.id} className="atlas-surface p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-base font-semibold text-[#F1F5F9]">
                    {getCreatureText(creature.id).name}
                  </h2>
                  <span className="text-xs font-mono-tabular text-[#2DD4BF] font-semibold">
                    {explored} / {total} ({pct}%)
                  </span>
                </div>
                <div className="atlas-progress-track">
                  <div className="atlas-progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="text-xs text-[#8496AA] flex flex-wrap items-center gap-2.5">
                  <span className="tabular-nums">
                    {t('progress.stagesCompleted')}: {stages.length} / 4
                  </span>
                  {quiz && (
                    <span className="tabular-nums">
                      · {t('quizzes.score')}: {quiz.score}/{quiz.total}
                    </span>
                  )}
                  {spMastered.length > 0 && (
                    <span className="tabular-nums text-[#E2B86B] font-medium">
                      · {t('progress.masteredTopics')}: {spMastered.length}
                    </span>
                  )}
                </div>

                <div className="pt-3 border-t border-[rgba(148,179,204,0.1)] space-y-2">
                  <p className="text-[11px] font-medium text-[#8496AA]">
                    {t('progress.masteryTitle')}
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => {
                      const st = spLevelStats[lvl];
                      const acc =
                        st && st.answered > 0
                          ? Math.round((st.correct / st.answered) * 100)
                          : null;
                      return (
                        <div
                          key={lvl}
                          className="bg-[#0E151E] border border-[rgba(148,179,204,0.1)] rounded-lg p-2.5 space-y-0.5"
                        >
                          <p className="font-medium text-[#BCCAD8] truncate">
                            {t(`levels.${lvl}`)}
                          </p>
                          <p className="font-mono-tabular text-sm font-semibold text-[#F1F5F9]">
                            {acc !== null ? `${acc}%` : '—'}
                          </p>
                          <p className="text-[10px] text-[#8496AA] tabular-nums">
                            {st?.answered ?? 0} q · {st?.challengesCompleted ?? 0} ✓
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-[#8496AA]">{t('progress.masteryNote')}</p>
      </section>

      {/* Achievements */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">
          {t('progress.achievements')}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.unlockedAchievements.includes(ach.id);
            const text = getAchievementText(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 flex items-start gap-3 transition-colors ${
                  unlocked
                    ? 'bg-[#17222F] border-[rgba(226,184,107,0.36)]'
                    : 'bg-[#121B25] border-[rgba(148,179,204,0.1)] opacity-65'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    unlocked ? 'bg-[rgba(226,184,107,0.14)]' : 'bg-[#0E151E]'
                  }`}
                >
                  <Award
                    className={`w-4 h-4 ${
                      unlocked ? 'text-[#E2B86B]' : 'text-[#556578]'
                    }`}
                  />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                    <span className="text-[#F1F5F9]">{text.title}</span>
                    <span className={unlocked ? 'text-[#E2B86B]' : 'text-[#8496AA]'}>
                      · {unlocked ? t('progress.unlocked') : t('progress.locked')}
                    </span>
                  </div>
                  <p className="text-xs text-[#BCCAD8] leading-relaxed">{text.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
