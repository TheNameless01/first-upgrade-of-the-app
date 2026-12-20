import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Info,
  Lightbulb,
  Map as MapIcon,
  MousePointerClick,
  Sparkles,
  Target,
} from 'lucide-react';
import { CREATURES } from '../creatures/registry';
import { LESSONS } from '../education/curriculum';
import { getJourneysForSpecies } from '../education/journeys';
import { useI18n } from '../i18n/I18nProvider';
import type { AnatomicalSystemId, LearningLevel } from '../types/anatomy';

interface LearningCenterViewProps {
  learningLevel: LearningLevel;
  completedLessons: string[];
  completedJourneys?: string[];
  initialSpeciesId?: string;
  onChangeLevel: (level: LearningLevel) => void;
  onToggleLesson: (lessonId: string) => void;
  onStartJourney?: (journeyId: string) => void;
  onStartQuiz?: (level: LearningLevel) => void;
  onViewStructureIn3D: (
    speciesId: string,
    structureId: string,
    level?: LearningLevel,
  ) => void;
}

const SYSTEM_FILTER_OPTIONS: ('all' | AnatomicalSystemId)[] = [
  'all',
  'skeleton',
  'muscles',
  'organs',
  'skin',
];

export const LearningCenterView: React.FC<LearningCenterViewProps> = ({
  learningLevel,
  completedLessons,
  completedJourneys = [],
  initialSpeciesId,
  onChangeLevel,
  onToggleLesson,
  onStartJourney,
  onStartQuiz,
  onViewStructureIn3D,
}) => {
  const {
    t,
    language,
    ensureSpeciesAnatomy,
    ensureLearningPack,
    getCreatureText,
    getLessonText,
    getAdaptiveLesson,
    getStructureText,
  } = useI18n();

  const readySpecies = useMemo(
    () => CREATURES.filter((c) => c.availability === 'available'),
    [],
  );
  const [speciesFilter, setSpeciesFilter] = useState<string>(
    initialSpeciesId ?? 'cat',
  );
  const [systemFilter, setSystemFilter] = useState<'all' | AnatomicalSystemId>(
    'all',
  );

  useEffect(() => {
    if (initialSpeciesId) {
      setSpeciesFilter(initialSpeciesId);
      setSystemFilter('all');
    }
  }, [initialSpeciesId]);

  useEffect(() => {
    void ensureSpeciesAnatomy(speciesFilter, language);
    void ensureLearningPack(speciesFilter, language);
  }, [speciesFilter, language, ensureSpeciesAnatomy, ensureLearningPack]);

  const speciesJourneys = useMemo(
    () => getJourneysForSpecies(speciesFilter),
    [speciesFilter],
  );

  const levelLessons = useMemo(() => {
    const forSpecies = LESSONS.filter((l) => l.speciesId === speciesFilter);
    const levelSpecific = forSpecies.filter((l) => l.order !== undefined);
    if (levelSpecific.length > 0) {
      return forSpecies
        .filter((l) => l.level === learningLevel)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
    return forSpecies;
  }, [speciesFilter, learningLevel]);

  const visibleLessons = useMemo(() => {
    if (systemFilter === 'all') return levelLessons;
    return levelLessons.filter((l) => l.system === systemFilter);
  }, [levelLessons, systemFilter]);

  const completedInPath = visibleLessons.filter((l) =>
    completedLessons.includes(l.id),
  ).length;
  const pct =
    visibleLessons.length > 0
      ? Math.round((completedInPath / visibleLessons.length) * 100)
      : 0;

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2DD4BF]">
            {getCreatureText(speciesFilter).name}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
            {t('learn.title')}
          </h1>
          <p className="text-sm text-[#BCCAD8] max-w-2xl">
            {t('learn.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          {/* Level Selector */}
          <div className="atlas-segmented">
            {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map(
              (lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChangeLevel(lvl)}
                  className={`atlas-segmented-item whitespace-nowrap shrink-0 cursor-pointer ${
                    learningLevel === lvl ? 'is-active' : ''
                  }`}
                >
                  {t(`levels.${lvl}`)}
                </button>
              ),
            )}
          </div>

          {/* Species Selector */}
          <div className="atlas-segmented flex-wrap">
            {readySpecies.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSpeciesFilter(c.id)}
                className={`atlas-segmented-item whitespace-nowrap shrink-0 cursor-pointer ${
                  speciesFilter === c.id ? 'is-active' : ''
                }`}
              >
                {getCreatureText(c.id).name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* System Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="atlas-segmented flex-wrap">
          {SYSTEM_FILTER_OPTIONS.map((sys) => {
            const count =
              sys === 'all'
                ? levelLessons.length
                : levelLessons.filter((l) => l.system === sys).length;
            return (
              <button
                key={sys}
                type="button"
                onClick={() => setSystemFilter(sys)}
                className={`atlas-segmented-item whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  systemFilter === sys ? 'is-active' : ''
                }`}
              >
                <span>
                  {sys === 'all' ? t('learn.allSystems') : t(`systems.${sys}`)}
                </span>
                <span className="font-mono-tabular text-[11px] text-[#8496AA]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Level Summary & Path Progress */}
      <div className="atlas-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#F1F5F9]">
              {t(`levels.${learningLevel}`)} · {t('learn.pathProgress')}
            </span>
            <span className="font-mono-tabular font-semibold text-[#2DD4BF]">
              {completedInPath} / {visibleLessons.length} ({pct}%)
            </span>
          </div>
          <div className="atlas-progress-track">
            <div className="atlas-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-[#8496AA]">
            {t(`levels.${learningLevel}Desc`)}
          </p>
        </div>

        {onStartQuiz && (
          <button
            type="button"
            onClick={() => onStartQuiz(learningLevel)}
            className="atlas-btn-primary text-xs px-4 py-2.5 shrink-0 cursor-pointer"
          >
            <span>{t('learn.takeLevelQuiz')}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </button>
        )}
      </div>

      {/* Guided Journeys Shelf for the Active Species */}
      {onStartJourney && speciesJourneys.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MapIcon className="w-4 h-4 text-[#E2B86B]" />
              <h2 className="text-base font-semibold text-[#F1F5F9]">
                {t('home.journeysTitle')} · {getCreatureText(speciesFilter).name}
              </h2>
            </div>
            <span className="text-xs text-[#8496AA]">
              {speciesJourneys.length} {t('journeys.stepsUnit')}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {speciesJourneys.map((journey) => {
              const isDone = completedJourneys.includes(journey.id);
              return (
                <button
                  key={journey.id}
                  type="button"
                  onClick={() => onStartJourney(journey.id)}
                  className="atlas-card-interactive p-4 text-start flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#8496AA]">
                      <span className="text-[#E2B86B] font-semibold">
                        {t(`levels.${journey.recommendedLevel}`)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {journey.estimatedMinutes} {t('learn.minutes')}
                      </span>
                      {isDone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#34D399] font-medium inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            {t('journeys.completedBadge')}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-[#F1F5F9]">
                      {journey.title[language]}
                    </h3>
                    <p className="text-xs text-[#BCCAD8] line-clamp-2">
                      {journey.subtitle[language]}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-1 rtl:rotate-180" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Lesson Cards */}
      <div className="space-y-5">
        {visibleLessons.map((lesson) => {
          const adaptive = getAdaptiveLesson(lesson.id);
          const legacy = getLessonText(lesson.id);
          const creature = getCreatureText(lesson.speciesId);
          const isCompleted = completedLessons.includes(lesson.id);
          if (!adaptive && !legacy) return null;

          return (
            <article
              key={lesson.id}
              className={`bg-[#121B25] border rounded-2xl p-6 space-y-4 transition-colors ${
                lesson.isChallenge
                  ? 'border-[#E2B86B]/45'
                  : isCompleted
                    ? 'border-[#2DD4BF]/30'
                    : 'border-[rgba(148,179,204,0.14)]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs text-[#8496AA] flex flex-wrap items-center gap-2">
                    {lesson.order !== undefined && (
                      <span className="font-mono-tabular font-semibold text-[#BCCAD8]">
                        {lesson.order}.
                      </span>
                    )}
                    <span className="font-semibold text-[#2DD4BF]">
                      {creature.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t(`systems.${lesson.system}`)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {lesson.estimatedMinutes} {t('learn.minutes')}
                    </span>
                    {lesson.isChallenge && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#E2B86B]">
                          {t('learn.challengeBadge')}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-[#F1F5F9] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                    <span>{adaptive ? adaptive.title : legacy!.title}</span>
                  </h2>
                  {!adaptive && legacy && (
                    <p className="text-sm text-[#BCCAD8]">{legacy.summary}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleLesson(lesson.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isCompleted
                      ? 'bg-[#2DD4BF] text-[#062825] border-[#2DD4BF]'
                      : 'bg-[#17222F] text-[#BCCAD8] border-[rgba(148,179,204,0.2)] hover:text-[#F1F5F9] hover:border-[#2DD4BF]/50'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {isCompleted ? t('learn.completed') : t('learn.markComplete')}
                  </span>
                </button>
              </div>

              {adaptive ? (
                <div className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#0F2426] border border-[#2DD4BF]/25 rounded-xl p-3.5 space-y-1">
                      <p className="font-semibold text-[#5EEAD4] flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('learn.objectiveLabel')}</span>
                      </p>
                      <p className="text-[#D8F3EE] leading-relaxed">
                        {adaptive.objective}
                      </p>
                    </div>
                    <div className="bg-[#17222F] border border-[rgba(148,179,204,0.14)] rounded-xl p-3.5 space-y-1">
                      <p className="font-semibold text-[#BCCAD8]">
                        {t('learn.prerequisiteLabel')}
                      </p>
                      <p className="text-[#8496AA] leading-relaxed">
                        {adaptive.prerequisite}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#DCE5EF] leading-relaxed bg-[#0E151E] border border-[rgba(148,179,204,0.12)] rounded-xl p-4">
                    {adaptive.explanation}
                  </p>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {adaptive.terminology.length > 0 && (
                      <div className="bg-[#17222F]/70 border border-[rgba(148,179,204,0.14)] rounded-xl p-3.5 space-y-2">
                        <p className="text-xs font-semibold text-[#F1F5F9]">
                          {t('learn.terminologyLabel')}
                        </p>
                        <dl className="space-y-1.5 text-xs">
                          {adaptive.terminology.map((item) => (
                            <div key={item.term}>
                              <dt className="font-semibold text-[#2DD4BF] inline">
                                {item.term}:{' '}
                              </dt>
                              <dd className="text-[#BCCAD8] inline">
                                {item.definition}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    <div className="bg-[#17222F]/70 border border-[rgba(148,179,204,0.14)] rounded-xl p-3.5 space-y-2">
                      <p className="text-xs font-semibold text-[#F1F5F9]">
                        {t('learn.exampleLabel')}
                      </p>
                      <p className="text-xs text-[#BCCAD8] leading-relaxed">
                        {adaptive.example}
                      </p>
                      {adaptive.limitationNote && (
                        <p className="text-[11px] text-[#F5DEB0] bg-[#241E13] border border-[#E2B86B]/30 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#E2B86B]" />
                          <span>
                            <strong className="font-semibold">
                              {t('learn.limitationLabel')}:{' '}
                            </strong>
                            {adaptive.limitationNote}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  {(adaptive.speciesFact ||
                    adaptive.misconception ||
                    adaptive.activityPrompt ||
                    adaptive.summary) && (
                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      {adaptive.speciesFact && (
                        <div className="bg-[#10222A] border border-[#38BDF8]/25 rounded-xl p-3.5 space-y-1">
                          <p className="font-semibold text-[#7DD3FC] flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 shrink-0" />
                            <span>{t('learn.speciesFactLabel')}</span>
                          </p>
                          <p className="text-[#D4EAF7] leading-relaxed">
                            {adaptive.speciesFact}
                          </p>
                        </div>
                      )}

                      {adaptive.misconception && (
                        <div className="bg-[#24161A] border border-[#F07178]/30 rounded-xl p-3.5 space-y-1">
                          <p className="font-semibold text-[#F89CA1] flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>{t('learn.misconceptionLabel')}</span>
                          </p>
                          <p className="text-[#F5D6D8] leading-relaxed">
                            {adaptive.misconception}
                          </p>
                        </div>
                      )}

                      {adaptive.activityPrompt && (
                        <div className="bg-[#0F2426] border border-[#2DD4BF]/25 rounded-xl p-3.5 space-y-1">
                          <p className="font-semibold text-[#5EEAD4] flex items-center gap-1.5">
                            <MousePointerClick className="w-3.5 h-3.5 shrink-0" />
                            <span>{t('learn.activityLabel')}</span>
                          </p>
                          <p className="text-[#D8F3EE] leading-relaxed">
                            {adaptive.activityPrompt}
                          </p>
                        </div>
                      )}

                      {adaptive.summary && (
                        <div className="bg-[#17222F] border border-[rgba(148,179,204,0.16)] rounded-xl p-3.5 space-y-1">
                          <p className="font-semibold text-[#F1F5F9] flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5 shrink-0 text-[#E2B86B]" />
                            <span>{t('learn.summaryLabel')}</span>
                          </p>
                          <p className="text-[#BCCAD8] leading-relaxed">
                            {adaptive.summary}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {adaptive.references && adaptive.references.length > 0 && (
                    <div className="text-[11px] text-[#8496AA] pt-1">
                      <span className="font-semibold text-[#BCCAD8]">
                        {t('learn.referencesLabel')}:{' '}
                      </span>
                      <span>{adaptive.references.join(' · ')}</span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-[#DCE5EF] leading-relaxed bg-[#0E151E] border border-[rgba(148,179,204,0.12)] rounded-xl p-4">
                  {legacy!.content[learningLevel]}
                </p>
              )}

              <div className="space-y-2 pt-1">
                <p className="text-xs font-medium text-[#8496AA]">
                  {t('learn.structuresCovered')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {lesson.focusStructureIds.map((sid) => {
                    const stText = getStructureText(sid);
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() =>
                          onViewStructureIn3D(
                            lesson.speciesId,
                            sid,
                            learningLevel,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#17222F] text-[#F1F5F9] border border-[rgba(148,179,204,0.2)] hover:border-[#2DD4BF] hover:text-[#2DD4BF] rounded-lg transition-colors cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#2DD4BF]" />
                        <span>{stText?.name ?? sid}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
