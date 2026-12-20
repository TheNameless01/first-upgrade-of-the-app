import React, { Suspense, useState, useCallback, useEffect, lazy, useRef } from 'react';
import { MusicProvider, useMusicActions } from './audio/MusicProvider';
import { HomeView } from './components/HomeView';
import { ProgressionToast, type ToastNotice } from './components/ProgressionToast';
import { TopBar, type AppSection } from './components/TopBar';
import { getJourneyById } from './education/journeys';
import { I18nProvider, useI18n } from './i18n/I18nProvider';
import {
  loadAmbientPreferences,
  saveAmbientPreferences,
} from './services/ambientPreferences';
import {
  loadPerformanceProfile,
  savePerformanceProfile,
  type PerformanceProfile,
} from './services/performanceProfile';
import {
  loadProgress,
  recordGuidedStage,
  recordJourneyCompleted,
  recordQuestionAttempt,
  recordQuizScore,
  recordStructureExplored,
  resetAllProgress,
  toggleLessonCompleted,
} from './services/progressService';
import type {
  AdaptiveTopicId,
  ExplorationMode,
  LearningLevel,
  QualityLevel,
  UserProgress,
} from './types/anatomy';

// Route-level code splitting keeps Three.js, procedural 3D builders, and secondary views
// out of the initial Home bundle for fast Frame-0 paint.
const LibraryView = lazy(() =>
  import('./components/LibraryView').then((m) => ({ default: m.LibraryView })),
);
const CreatureDetailView = lazy(() =>
  import('./components/CreatureDetailView').then((m) => ({ default: m.CreatureDetailView })),
);
const ExplorerView = lazy(() =>
  import('./components/ExplorerView').then((m) => ({ default: m.ExplorerView })),
);
const LearningCenterView = lazy(() =>
  import('./components/LearningCenterView').then((m) => ({ default: m.LearningCenterView })),
);
const QuizzesView = lazy(() =>
  import('./components/QuizzesView').then((m) => ({ default: m.QuizzesView })),
);
const ProgressView = lazy(() =>
  import('./components/ProgressView').then((m) => ({ default: m.ProgressView })),
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView })),
);
const JourneyPlayer = lazy(() =>
  import('./components/JourneyPlayer').then((m) => ({ default: m.JourneyPlayer })),
);

function RouteFallback() {
  const { t } = useI18n();
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20 flex items-center justify-center">
      <div className="px-5 py-3 rounded-xl bg-[#121B25] border border-[rgba(148,179,204,0.16)] text-sm font-medium text-[#BCCAD8]">
        {t('explorer.loading')}
      </div>
    </div>
  );
}

function MusicContextSync({
  section,
  isJourneyOpen,
}: {
  section: AppSection;
  isJourneyOpen: boolean;
}) {
  const { syncContext } = useMusicActions();
  useEffect(() => {
    syncContext({ section, isJourneyOpen });
  }, [section, isJourneyOpen, syncContext]);
  return null;
}

function AppShell() {
  const { language, getAchievementText, t } = useI18n();
  const [section, setSection] = useState<AppSection>('home');
  const [activeSpeciesId, setActiveSpeciesId] = useState<string>('human');
  const [explorerMode, setExplorerMode] = useState<ExplorationMode>('guided');
  const [learningLevel, setLearningLevel] = useState<LearningLevel>('beginner');
  const [quality, setQuality] = useState<QualityLevel>('medium');
  const [performanceProfile, setPerformanceProfile] = useState<PerformanceProfile>(() =>
    loadPerformanceProfile(),
  );
  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(
    () => loadAmbientPreferences().enabled,
  );
  const [jumpStructureId, setJumpStructureId] = useState<string | null>(null);
  const [learnSpeciesId, setLearnSpeciesId] = useState<string | undefined>(undefined);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeJourneyState, setActiveJourneyState] = useState<{
    id: string;
    stepIndex: number;
  } | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const prevAchRef = useRef<Set<string>>(new Set(progress.unlockedAchievements));

  const notifyNewAchievements = useCallback(
    (next: UserProgress) => {
      for (const id of next.unlockedAchievements) {
        if (!prevAchRef.current.has(id)) {
          prevAchRef.current.add(id);
          const text = getAchievementText(id);
          setToast({
            id: `ach-${id}-${Date.now()}`,
            kind: 'achievement',
            title: text.title,
            subtitle: text.description,
          });
          break;
        }
      }
    },
    [getAchievementText],
  );

  const handleChangePerformanceProfile = useCallback((next: PerformanceProfile) => {
    setPerformanceProfile(next);
    savePerformanceProfile(next);
  }, []);

  const handleChangeAmbientEnabled = useCallback((enabled: boolean) => {
    setAmbientEnabled(enabled);
    saveAmbientPreferences({ enabled });
  }, []);

  const handleOpenExplorer = useCallback(
    (
      speciesId: string,
      mode: ExplorationMode = 'guided',
      structureId: string | null = null,
      targetLevel?: LearningLevel,
    ) => {
      if (targetLevel) setLearningLevel(targetLevel);
      setActiveSpeciesId(speciesId);
      setExplorerMode(mode);
      setJumpStructureId(structureId);
      setSection('explorer');
    },
    [],
  );

  const handleSelectDetail = useCallback((speciesId: string) => {
    setActiveSpeciesId(speciesId);
    setSection('detail');
  }, []);

  const handleStartJourney = useCallback((journeyId: string, stepIndex = 0) => {
    setActiveJourneyState({ id: journeyId, stepIndex });
  }, []);

  const handleCompleteJourney = useCallback(
    (journeyId: string, speciesId: string) => {
      const journey = getJourneyById(journeyId);
      setProgress((prev) => {
        const wasDone = prev.completedJourneys?.includes(journeyId) ?? false;
        const next = recordJourneyCompleted(prev, journeyId, speciesId);
        if (!wasDone && journey) {
          setToast({
            id: `journey-${journeyId}-${Date.now()}`,
            kind: 'journey',
            title: journey.title[language],
            subtitle: t('journeys.xpEarned'),
          });
        }
        notifyNewAchievements(next);
        return next;
      });
    },
    [language, t, notifyNewAchievements],
  );

  const handleExploreStructure = useCallback(
    (speciesId: string, structureId: string) => {
      setProgress((prev) => {
        const next = recordStructureExplored(prev, speciesId, structureId);
        notifyNewAchievements(next);
        return next;
      });
    },
    [notifyNewAchievements],
  );

  const handleCompleteGuidedStage = useCallback(
    (speciesId: string, stage: number) => {
      setProgress((prev) => {
        const next = recordGuidedStage(prev, speciesId, stage);
        notifyNewAchievements(next);
        return next;
      });
    },
    [notifyNewAchievements],
  );

  const handleRecordQuizScore = useCallback(
    (speciesId: string, score: number, total: number, level?: LearningLevel) => {
      setProgress((prev) => {
        const next = recordQuizScore(prev, speciesId, score, total, level);
        notifyNewAchievements(next);
        return next;
      });
    },
    [notifyNewAchievements],
  );

  const handleRecordQuestionAttempt = useCallback(
    (
      speciesId: string,
      questionId: string,
      level: LearningLevel,
      isCorrect: boolean,
      topic?: AdaptiveTopicId,
    ) => {
      setProgress((prev) => {
        const next = recordQuestionAttempt(prev, speciesId, questionId, level, isCorrect, topic);
        notifyNewAchievements(next);
        return next;
      });
    },
    [notifyNewAchievements],
  );

  const handleToggleLesson = useCallback((lessonId: string) => {
    setProgress((prev) => toggleLessonCompleted(prev, lessonId));
  }, []);

  const handleResetProgress = useCallback(() => {
    prevAchRef.current = new Set();
    setProgress(resetAllProgress());
  }, []);

  const handleGoToLearn = useCallback((speciesId: string, level: LearningLevel) => {
    setLearnSpeciesId(speciesId);
    setLearningLevel(level);
    setSection('learn');
  }, []);

  const activeJourney = activeJourneyState ? getJourneyById(activeJourneyState.id) : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1117] text-[#F1F5F9]">
      <MusicContextSync section={section} isJourneyOpen={Boolean(activeJourneyState)} />
      <TopBar activeSection={section} onNavigate={setSection} />

      <main className="flex-1">
        {section === 'home' && (
          <div key="home" className="atlas-view-enter">
            <HomeView
              learningLevel={learningLevel}
              progress={progress}
              performanceProfile={performanceProfile}
              ambientEnabled={ambientEnabled}
              isJourneyOpen={Boolean(activeJourneyState)}
              onChangeLevel={setLearningLevel}
              onOpenExplorer={(sid, mode, stId) =>
                handleOpenExplorer(sid, mode ?? 'guided', stId ?? null)
              }
              onStartJourney={handleStartJourney}
              onNavigate={setSection}
            />
          </div>
        )}

        <Suspense fallback={<RouteFallback />}>
          {section === 'library' && (
            <div key="library" className="atlas-view-enter">
              <LibraryView
                progress={progress}
                onSelectDetail={handleSelectDetail}
                onOpenExplorer={(sid) => handleOpenExplorer(sid, 'guided', null)}
                onStartJourney={handleStartJourney}
              />
            </div>
          )}

          {section === 'detail' && (
            <div key={`detail-${activeSpeciesId}`} className="atlas-view-enter">
              <CreatureDetailView
                speciesId={activeSpeciesId}
                completedJourneys={progress.completedJourneys ?? []}
                onBack={() => setSection('library')}
                onOpenExplorer={(sid, mode) => handleOpenExplorer(sid, mode, null)}
                onStartJourney={handleStartJourney}
              />
            </div>
          )}

          {section === 'explorer' && (
            <div key="explorer" className="atlas-view-enter">
              <ExplorerView
                speciesId={activeSpeciesId}
                mode={explorerMode}
                learningLevel={learningLevel}
                quality={quality}
                performanceProfile={performanceProfile}
                initialStructureId={jumpStructureId}
                onChangeSpecies={(sid) => {
                  setJumpStructureId(null);
                  setActiveSpeciesId(sid);
                }}
                onChangeMode={setExplorerMode}
                onChangeLevel={setLearningLevel}
                onChangeQuality={setQuality}
                onExploreStructure={handleExploreStructure}
                onCompleteGuidedStage={handleCompleteGuidedStage}
                onStartJourney={handleStartJourney}
              />
            </div>
          )}

          {section === 'learn' && (
            <div key="learn" className="atlas-view-enter">
              <LearningCenterView
                learningLevel={learningLevel}
                completedLessons={progress.completedLessons}
                completedJourneys={progress.completedJourneys ?? []}
                initialSpeciesId={learnSpeciesId}
                onChangeLevel={setLearningLevel}
                onToggleLesson={handleToggleLesson}
                onStartJourney={handleStartJourney}
                onStartQuiz={(lvl) => {
                  setLearningLevel(lvl);
                  setSection('quizzes');
                }}
                onViewStructureIn3D={(sid, stId, lessonLvl) =>
                  handleOpenExplorer(sid, 'dissection', stId, lessonLvl)
                }
              />
            </div>
          )}

          {section === 'quizzes' && (
            <div key="quizzes" className="atlas-view-enter">
              <QuizzesView
                learningLevel={learningLevel}
                quality={quality}
                performanceProfile={performanceProfile}
                questionAttempts={progress.questionAttempts}
                onChangeLevel={setLearningLevel}
                onRecordAttempt={handleRecordQuestionAttempt}
                onRecordScore={handleRecordQuizScore}
                onGoToLearn={handleGoToLearn}
              />
            </div>
          )}

          {section === 'progress' && (
            <div key="progress" className="atlas-view-enter">
              <ProgressView
                progress={progress}
                onResetProgress={handleResetProgress}
                onOpenStructure={(sid, stId) =>
                  handleOpenExplorer(sid, 'dissection', stId)
                }
                onStartJourney={handleStartJourney}
              />
            </div>
          )}

          {section === 'settings' && (
            <div key="settings" className="atlas-view-enter">
              <SettingsView
                learningLevel={learningLevel}
                quality={quality}
                performanceProfile={performanceProfile}
                ambientEnabled={ambientEnabled}
                onChangeLevel={setLearningLevel}
                onChangeQuality={setQuality}
                onChangePerformanceProfile={handleChangePerformanceProfile}
                onChangeAmbientEnabled={handleChangeAmbientEnabled}
              />
            </div>
          )}

          {activeJourney && (
            <JourneyPlayer
              journey={activeJourney}
              isAlreadyCompleted={
                progress.completedJourneys?.includes(activeJourney.id) ?? false
              }
              initialStepIndex={activeJourneyState?.stepIndex ?? 0}
              onClose={() => setActiveJourneyState(null)}
              onInspectStructure={(sid, stId, lvl) =>
                handleOpenExplorer(sid, 'dissection', stId, lvl)
              }
              onComplete={handleCompleteJourney}
            />
          )}
        </Suspense>
      </main>

      <ProgressionToast notice={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <MusicProvider>
        <AppShell />
      </MusicProvider>
    </I18nProvider>
  );
}
