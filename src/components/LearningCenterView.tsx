import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Info,
  Lightbulb,
  MousePointerClick,
  Sparkles,
  Target,
} from 'lucide-react';
import { CREATURES } from '../creatures/registry';
import { LESSONS } from '../education/curriculum';
import { useI18n } from '../i18n/I18nProvider';
import type { AnatomicalSystemId, LearningLevel } from '../types/anatomy';

interface LearningCenterViewProps {
  learningLevel: LearningLevel;
  completedLessons: string[];
  initialSpeciesId?: string;
  onChangeLevel: (level: LearningLevel) => void;
  onToggleLesson: (lessonId: string) => void;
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
  initialSpeciesId,
  onChangeLevel,
  onToggleLesson,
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
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('learn.title')}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {t('learn.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          {/* Level Selector */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map(
              (lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChangeLevel(lvl)}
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
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {readySpecies.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSpeciesFilter(c.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  speciesFilter === c.id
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

      {/* System Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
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
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  systemFilter === sys
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>
                  {sys === 'all' ? t('learn.allSystems') : t(`systems.${sys}`)}
                </span>
                <span className="font-mono-tabular text-[11px] text-slate-400">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Level Summary & Path Progress */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-800">
              {t(`levels.${learningLevel}`)} · {t('learn.pathProgress')}
            </span>
            <span className="font-mono-tabular font-semibold text-teal-700">
              {completedInPath} / {visibleLessons.length} ({pct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-700 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            {t(`levels.${learningLevel}Desc`)}
          </p>
        </div>

        {onStartQuiz && (
          <button
            type="button"
            onClick={() => onStartQuiz(learningLevel)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <span>{t('learn.takeLevelQuiz')}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </button>
        )}
      </div>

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
              className={`bg-white border rounded-2xl p-6 space-y-4 ${
                lesson.isChallenge ? 'border-teal-300' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    {lesson.order !== undefined && (
                      <span className="font-mono-tabular font-semibold text-slate-700">
                        {lesson.order}.
                      </span>
                    )}
                    <span className="font-semibold text-teal-700">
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
                        <span className="font-semibold text-amber-700">
                          {t('learn.challengeBadge')}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-teal-700 shrink-0" />
                    <span>{adaptive ? adaptive.title : legacy!.title}</span>
                  </h2>
                  {!adaptive && legacy && (
                    <p className="text-sm text-slate-600">{legacy.summary}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleLesson(lesson.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompleted
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
                    <div className="bg-teal-50/70 border border-teal-100 rounded-xl p-3 space-y-1">
                      <p className="font-semibold text-teal-900 flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('learn.objectiveLabel')}</span>
                      </p>
                      <p className="text-teal-950/90 leading-relaxed">
                        {adaptive.objective}
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 space-y-1">
                      <p className="font-semibold text-slate-700">
                        {t('learn.prerequisiteLabel')}
                      </p>
                      <p className="text-slate-600 leading-relaxed">
                        {adaptive.prerequisite}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-4">
                    {adaptive.explanation}
                  </p>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {adaptive.terminology.length > 0 && (
                      <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                        <p className="text-xs font-semibold text-slate-800">
                          {t('learn.terminologyLabel')}
                        </p>
                        <dl className="space-y-1.5 text-xs">
                          {adaptive.terminology.map((item) => (
                            <div key={item.term}>
                              <dt className="font-semibold text-slate-900 inline">
                                {item.term}:{' '}
                              </dt>
                              <dd className="text-slate-600 inline">
                                {item.definition}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                      <p className="text-xs font-semibold text-slate-800">
                        {t('learn.exampleLabel')}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {adaptive.example}
                      </p>
                      {adaptive.limitationNote && (
                        <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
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
                        <div className="bg-cyan-50/70 border border-cyan-200/80 rounded-xl p-3.5 space-y-1">
                          <p className="font-semibold text-cyan-900 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 shrink-0 text-cyan-700" />
                            <span>{t('learn.speciesFactLabel')}</span>
                          </p>
                          <p className="text-cyan-950/90 leading-relaxed">
                            {adaptive.speciesFact}
                          </p>
                        </div>
                      )}

                      {adaptive.misconception && (
                        <div className="bg-rose-50/60 border border-rose-200/80 rounded-xl p-3.5 space-y-1">
                          <p className="font-semibold text-rose-900 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-700" />
                            <span>{t('learn.misconceptionLabel')}</span>
                          </p>
                          <p className="text-rose-950/90 leading-relaxed">
                            {adaptive.misconception}
                          </p>
                        </div>
                      )}

                      {adaptive.activityPrompt && (
                        <div className="bg-teal-50/60 border border-teal-200/80 rounded-xl p-3.5 space-y-1">
                          <p className="font-semibold text-teal-900 flex items-center gap-1.5">
                            <MousePointerClick className="w-3.5 h-3.5 shrink-0 text-teal-700" />
                            <span>{t('learn.activityLabel')}</span>
                          </p>
                          <p className="text-teal-950/90 leading-relaxed">
                            {adaptive.activityPrompt}
                          </p>
                        </div>
                      )}

                      {adaptive.summary && (
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
                          <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                            <span>{t('learn.summaryLabel')}</span>
                          </p>
                          <p className="text-slate-700 leading-relaxed">
                            {adaptive.summary}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {adaptive.references && adaptive.references.length > 0 && (
                    <div className="text-[11px] text-slate-500 pt-1">
                      <span className="font-semibold text-slate-600">
                        {t('learn.referencesLabel')}:{' '}
                      </span>
                      <span>{adaptive.references.join(' · ')}</span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-4">
                  {legacy!.content[learningLevel]}
                </p>
              )}

              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500">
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:border-teal-600 hover:text-teal-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-teal-700" />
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
