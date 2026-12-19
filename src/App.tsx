import React, { Suspense, useState, useCallback, lazy } from 'react';
import { HomeView } from './components/HomeView';
import { TopBar, type AppSection } from './components/TopBar';
import { I18nProvider, useI18n } from './i18n/I18nProvider';
import {
  loadPerformanceProfile,
  savePerformanceProfile,
  type PerformanceProfile,
} from './services/performanceProfile';
import {
  loadProgress,
  recordGuidedStage,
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
// out of the initial Home bundle for significantly faster first paint.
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

function RouteFallback() {
  const { t } = useI18n();
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 flex items-center justify-center">
      <div className="px-5 py-3 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-600 shadow-sm">
        {t('explorer.loading')}
      </div>
    </div>
  );
}

function AppShell() {
  const [section, setSection] = useState<AppSection>('home');
  const [activeSpeciesId, setActiveSpeciesId] = useState<string>('dog');
  const [explorerMode, setExplorerMode] = useState<ExplorationMode>('guided');
  const [learningLevel, setLearningLevel] = useState<LearningLevel>('beginner');
  const [quality, setQuality] = useState<QualityLevel>('medium');
  const [performanceProfile, setPerformanceProfile] = useState<PerformanceProfile>(() =>
    loadPerformanceProfile(),
  );
  const [jumpStructureId, setJumpStructureId] = useState<string | null>(null);
  const [learnSpeciesId, setLearnSpeciesId] = useState<string | undefined>(undefined);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  const handleChangePerformanceProfile = useCallback((next: PerformanceProfile) => {
    setPerformanceProfile(next);
    savePerformanceProfile(next);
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

  const handleExploreStructure = useCallback((speciesId: string, structureId: string) => {
    setProgress((prev) => recordStructureExplored(prev, speciesId, structureId));
  }, []);

  const handleCompleteGuidedStage = useCallback((speciesId: string, stage: number) => {
    setProgress((prev) => recordGuidedStage(prev, speciesId, stage));
  }, []);

  const handleRecordQuizScore = useCallback(
    (speciesId: string, score: number, total: number, level?: LearningLevel) => {
      setProgress((prev) => recordQuizScore(prev, speciesId, score, total, level));
    },
    [],
  );

  const handleRecordQuestionAttempt = useCallback(
    (
      speciesId: string,
      questionId: string,
      level: LearningLevel,
      isCorrect: boolean,
      topic?: AdaptiveTopicId,
    ) => {
      setProgress((prev) =>
        recordQuestionAttempt(prev, speciesId, questionId, level, isCorrect, topic),
      );
    },
    [],
  );

  const handleToggleLesson = useCallback((lessonId: string) => {
    setProgress((prev) => toggleLessonCompleted(prev, lessonId));
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(resetAllProgress());
  }, []);

  const handleGoToLearn = useCallback((speciesId: string, level: LearningLevel) => {
    setLearnSpeciesId(speciesId);
    setLearningLevel(level);
    setSection('learn');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      <TopBar activeSection={section} onNavigate={setSection} />

      <main className="flex-1">
        {section === 'home' && (
          <HomeView
            learningLevel={learningLevel}
            onChangeLevel={setLearningLevel}
            onOpenExplorer={(sid, mode) => handleOpenExplorer(sid, mode ?? 'guided', null)}
            onNavigate={setSection}
          />
        )}

        <Suspense fallback={<RouteFallback />}>
          {section === 'library' && (
            <LibraryView
              onSelectDetail={handleSelectDetail}
              onOpenExplorer={(sid) => handleOpenExplorer(sid, 'guided', null)}
            />
          )}

          {section === 'detail' && (
            <CreatureDetailView
              speciesId={activeSpeciesId}
              onBack={() => setSection('library')}
              onOpenExplorer={(sid, mode) => handleOpenExplorer(sid, mode, null)}
            />
          )}

          {section === 'explorer' && (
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
            />
          )}

          {section === 'learn' && (
            <LearningCenterView
              learningLevel={learningLevel}
              completedLessons={progress.completedLessons}
              initialSpeciesId={learnSpeciesId}
              onChangeLevel={setLearningLevel}
              onToggleLesson={handleToggleLesson}
              onStartQuiz={(lvl) => {
                setLearningLevel(lvl);
                setSection('quizzes');
              }}
              onViewStructureIn3D={(sid, stId, lessonLvl) =>
                handleOpenExplorer(sid, 'dissection', stId, lessonLvl)
              }
            />
          )}

          {section === 'quizzes' && (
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
          )}

          {section === 'progress' && (
            <ProgressView progress={progress} onResetProgress={handleResetProgress} />
          )}

          {section === 'settings' && (
            <SettingsView
              learningLevel={learningLevel}
              quality={quality}
              performanceProfile={performanceProfile}
              onChangeLevel={setLearningLevel}
              onChangeQuality={setQuality}
              onChangePerformanceProfile={handleChangePerformanceProfile}
            />
          )}
        </Suspense>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}
