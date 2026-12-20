import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Layers,
  Sparkles,
} from 'lucide-react';
import { LivingObservatoryCanvas } from '../ambient/LivingObservatoryCanvas';
import { getStructureCountForLevel } from '../anatomy/structureCounts';
import { CREATURES, getCreatureById } from '../creatures/registry';
import { GUIDED_JOURNEYS, getDailyDiscovery } from '../education/journeys';
import { useI18n } from '../i18n/I18nProvider';
import type { PerformanceProfile } from '../services/performanceProfile';
import { computeProgressionSummary } from '../services/progressService';
import type { LearningLevel, UserProgress } from '../types/anatomy';
import type { AppSection } from './TopBar';

interface HomeViewProps {
  learningLevel: LearningLevel;
  progress: UserProgress;
  performanceProfile?: PerformanceProfile;
  ambientEnabled?: boolean;
  isJourneyOpen?: boolean;
  onChangeLevel: (level: LearningLevel) => void;
  onOpenExplorer: (
    speciesId: string,
    mode?: 'guided' | 'layers' | 'dissection',
    structureId?: string | null,
  ) => void;
  onStartJourney: (journeyId: string, stepIndex?: number) => void;
  onNavigate: (section: AppSection) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  learningLevel,
  progress,
  performanceProfile = 'balanced',
  ambientEnabled = true,
  isJourneyOpen = false,
  onChangeLevel,
  onOpenExplorer,
  onStartJourney,
  onNavigate,
}) => {
  const { t, language, dir, getCreatureText } = useI18n();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const readyCreatures = useMemo(
    () => CREATURES.filter((c) => c.availability === 'available'),
    [],
  );

  const summary = useMemo(() => computeProgressionSummary(progress), [progress]);
  const hasProgress =
    summary.totalStructures > 0 ||
    summary.totalLessons > 0 ||
    summary.totalJourneys > 0 ||
    summary.totalCorrectAnswers > 0;

  const continueSpeciesId = progress.lastActive?.speciesId ?? 'human';
  const heroCreature = getCreatureById(continueSpeciesId) ?? getCreatureById('human');
  const heroText = heroCreature ? getCreatureText(heroCreature.id) : { name: 'Human', description: '' };

  const daily = useMemo(() => getDailyDiscovery(), []);
  const featuredJourneys = useMemo(
    () => GUIDED_JOURNEYS.filter((j) => j.featured).slice(0, 2),
    [],
  );
  const completedJourneys = progress.completedJourneys ?? [];

  return (
    <>
      <LivingObservatoryCanvas
        enabled={ambientEnabled}
        performanceProfile={performanceProfile}
        paused={isJourneyOpen}
      />
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-14 sm:space-y-16">
      {/* 1. Hero — Invitation to Explore */}
      <section className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-7 atlas-surface p-7 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[#2DD4BF]">
              {hasProgress ? t('home.continueKicker') : t('home.kicker')}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F1F5F9] leading-[1.12] [text-wrap:balance]">
              {t('home.title')}
            </h1>
            <p className="text-sm sm:text-base text-[#BCCAD8] leading-relaxed max-w-xl">
              {t('home.description')}
            </p>
          </div>

          <div className="space-y-5">
            {/* Level Selector */}
            <div className="space-y-2">
              <div className="atlas-segmented">
                {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    data-active={learningLevel === lvl}
                    onClick={() => onChangeLevel(lvl)}
                    className="atlas-segmented-item"
                  >
                    {t(`levels.${lvl}`)}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#8496AA]">{t(`levels.${learningLevel}Desc`)}</p>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  onOpenExplorer(
                    continueSpeciesId,
                    hasProgress ? 'dissection' : 'guided',
                    progress.lastActive?.structureId ?? null,
                  )
                }
                className="atlas-btn-primary px-5 py-2.5 text-sm"
              >
                <Compass className="w-4 h-4" />
                <span>
                  {hasProgress ? t('actions.continueExploring') : t('actions.explore3d')}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onStartJourney('human-inside-body')}
                className="atlas-btn-secondary px-4 py-2.5 text-sm"
              >
                <BookOpen className="w-4 h-4 text-[#E2B86B]" />
                <span>{t('actions.startJourney')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero Specimen Showcase Plate */}
        <div className="lg:col-span-5 atlas-surface overflow-hidden flex flex-col">
          <div className="relative flex-1 min-h-[260px] bg-[#0E1620]">
            {heroCreature?.plateImage && (
              <img
                src={heroCreature.plateImage}
                alt={heroText.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-90"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B1117] via-[#0B1117]/35 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-[#F1F5F9]">
                  {heroText.name}
                </h2>
                <p className="text-xs italic text-[#BCCAD8]" dir="ltr">
                  {heroCreature?.scientificName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenExplorer(continueSpeciesId, 'guided')}
                className="atlas-btn-secondary px-3.5 py-2 text-xs shrink-0"
              >
                {t('modes.guided')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Daily Discovery & Learning Snapshot */}
      <section className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* Daily Discovery */}
        <div className="lg:col-span-7 atlas-surface p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E2B86B]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('home.dailyTitle')}</span>
              <span className="text-[#8496AA]" aria-hidden="true">·</span>
              <span className="text-[#8496AA] font-medium">
                {getCreatureText(daily.journey.speciesId).name}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9] [text-wrap:balance]">
              {daily.step.hook[language]}
            </h2>
            <p className="text-sm text-[#BCCAD8] leading-relaxed line-clamp-3">
              {daily.step.narrative[language]}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                const idx = daily.journey.steps.findIndex((s) => s.id === daily.step.id);
                onStartJourney(daily.journey.id, Math.max(0, idx));
              }}
              className="atlas-btn-secondary px-4 py-2 text-xs"
            >
              <span>{t('home.dailyAction')}</span>
              <ArrowIcon className="w-3.5 h-3.5 text-[#E2B86B]" />
            </button>
          </div>
        </div>

        {/* Ethical Progress Snapshot */}
        <div className="lg:col-span-5 atlas-surface p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#2DD4BF]">
                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t('home.milestonesTitle')}</span>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#E2B86B]">
                {summary.totalXp} {t('progression.xpUnit')}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <p className="font-display text-xl font-bold text-[#F1F5F9]">
                {t(`progression.ranks.${summary.rank}`)}
              </p>
              <span className="text-xs text-[#8496AA] tabular-nums">
                {summary.rankProgressPct}%
              </span>
            </div>

            <div className="atlas-progress-track">
              <div
                className="atlas-progress-fill-gold"
                style={{ width: `${summary.rankProgressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#F1F5F9]">
                  {summary.totalStructures}
                </p>
                <p className="text-[#8496AA] truncate">{t('progress.structuresExplored')}</p>
              </div>
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#F1F5F9]">
                  {summary.totalJourneys}
                </p>
                <p className="text-[#8496AA] truncate">{t('progression.journeysCompleted')}</p>
              </div>
              <div>
                <p className="font-mono-tabular text-lg font-semibold text-[#F1F5F9]">
                  {summary.totalLessons}
                </p>
                <p className="text-[#8496AA] truncate">{t('progression.lessonsCompleted')}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs font-medium text-[#2DD4BF] hover:text-[#5EEAD4] inline-flex items-center gap-1.5 self-start transition-colors cursor-pointer"
          >
            <span>{t('home.viewProgress')}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 3. Featured Guided Journeys */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-[#F1F5F9]">
              {t('home.journeysTitle')}
            </h2>
            <p className="text-sm text-[#8496AA]">{t('home.journeysSubtitle')}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-xs font-medium text-[#2DD4BF] hover:text-[#5EEAD4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>{t('nav.learn')}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {featuredJourneys.map((journey) => {
            const done = completedJourneys.includes(journey.id);
            const species = getCreatureById(journey.speciesId);
            return (
              <article
                key={journey.id}
                className="atlas-card-interactive overflow-hidden grid sm:grid-cols-5 items-stretch"
              >
                <div className="sm:col-span-2 relative min-h-[170px] bg-[#0E1620]">
                  {species?.plateImage && (
                    <img
                      src={species.plateImage}
                      alt={getCreatureText(journey.speciesId).name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#121B25] via-transparent to-transparent sm:bg-gradient-to-e"
                  />
                </div>
                <div className="sm:col-span-3 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8496AA]">
                      <span className="text-[#E2B86B] font-medium">
                        {getCreatureText(journey.speciesId).name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {journey.steps.length} {t('journeys.stepsLabel')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {journey.estimatedMinutes} {t('journeys.minutesLabel')}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#F1F5F9]">
                      {journey.title[language]}
                    </h3>
                    <p className="text-sm text-[#BCCAD8] leading-relaxed line-clamp-2">
                      {journey.subtitle[language]}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onStartJourney(journey.id)}
                      className="atlas-btn-primary px-4 py-2 text-xs"
                    >
                      <span>{done ? t('actions.replayJourney') : t('actions.startJourney')}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </button>
                    {done && (
                      <span className="text-xs font-medium text-[#34D399]">
                        {t('learn.completed')}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Species Worlds Showcase */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#F1F5F9]">
            {t('home.featuredTitle')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="text-xs font-medium text-[#2DD4BF] hover:text-[#5EEAD4] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t('nav.library')}</span>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {readyCreatures.map((creature) => {
            const text = getCreatureText(creature.id);
            const structCount = getStructureCountForLevel(creature.id, learningLevel);
            const explored = progress.exploredStructures[creature.id]?.length ?? 0;
            const totalAdv = getStructureCountForLevel(creature.id, 'advanced');
            const pct = totalAdv > 0 ? Math.min(100, Math.round((explored / totalAdv) * 100)) : 0;

            return (
              <article
                key={creature.id}
                className="atlas-card-interactive overflow-hidden flex flex-col justify-between"
              >
                <div className="relative h-40 bg-[#0E1620]">
                  {creature.plateImage && (
                    <img
                      src={creature.plateImage}
                      alt={text.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#121B25] via-[#121B25]/25 to-transparent"
                  />
                  <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#F1F5F9]">
                      {text.name}
                    </h3>
                    <span className="text-[11px] font-mono-tabular text-[#BCCAD8]">
                      {structCount}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div className="space-y-2">
                    <p className="text-xs italic text-[#8496AA]" dir="ltr">
                      {creature.scientificName}
                    </p>
                    <p className="text-xs text-[#BCCAD8] leading-relaxed line-clamp-2">
                      {text.description}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-[rgba(148,179,204,0.1)]">
                    <div className="atlas-progress-track h-1">
                      <div className="atlas-progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono-tabular text-[#8496AA]">
                        {pct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenExplorer(creature.id, 'guided')}
                        className="text-xs font-semibold text-[#2DD4BF] hover:text-[#5EEAD4] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{t('home.exploreFree')}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      </div>
    </>
  );
};
