import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { LanguageCode, LearningLevel } from '../types/anatomy';

import frCommon from './locales/fr/common.json';
import arCommon from './locales/ar/common.json';
import frAnatomy from './locales/fr/anatomy.json';
import arAnatomy from './locales/ar/anatomy.json';
import frEducation from './locales/fr/education.json';
import arEducation from './locales/ar/education.json';
import frCatLearning from './locales/fr/cat_learning.json';
import arCatLearning from './locales/ar/cat_learning.json';
import frCowLearning from './locales/fr/cow_learning.json';
import arCowLearning from './locales/ar/cow_learning.json';
import frDogLearning from './locales/fr/dog_learning.json';
import arDogLearning from './locales/ar/dog_learning.json';
import frFrogLearning from './locales/fr/frog_learning.json';
import arFrogLearning from './locales/ar/frog_learning.json';
import frHorseLearning from './locales/fr/horse_learning.json';
import arHorseLearning from './locales/ar/horse_learning.json';
import frHumanAnatomy from './locales/fr/human_anatomy.json';
import arHumanAnatomy from './locales/ar/human_anatomy.json';
import frHumanLearning from './locales/fr/human_learning.json';
import arHumanLearning from './locales/ar/human_learning.json';
import frSalmonLearning from './locales/fr/salmon_learning.json';
import arSalmonLearning from './locales/ar/salmon_learning.json';

export const LOCALE_BUNDLES = {
  fr: {
    common: frCommon,
    anatomy: {
      ...frAnatomy,
      structures: {
        ...frAnatomy.structures,
        ...frHumanAnatomy,
      },
    },
    education: frEducation,
    dogLearning: frDogLearning,
    salmonLearning: frSalmonLearning,
    catLearning: frCatLearning,
    cowLearning: frCowLearning,
    horseLearning: frHorseLearning,
    frogLearning: frFrogLearning,
    humanLearning: frHumanLearning,
  },
  ar: {
    common: arCommon,
    anatomy: {
      ...arAnatomy,
      structures: {
        ...arAnatomy.structures,
        ...arHumanAnatomy,
      },
    },
    education: arEducation,
    dogLearning: arDogLearning,
    salmonLearning: arSalmonLearning,
    catLearning: arCatLearning,
    cowLearning: arCowLearning,
    horseLearning: arHorseLearning,
    frogLearning: arFrogLearning,
    humanLearning: arHumanLearning,
  },
} as const;

export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // French accents
    .replace(/[\u064B-\u065F\u0670]/g, '') // Arabic tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

function resolvePath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

export interface StructureTranslation {
  name: string;
  location: string;
  function: string;
  importance: string;
  origin?: string;
  insertion?: string;
  innervation?: string;
  clinicalNote?: string;
  levels: Record<LearningLevel, string>;
}

export interface CreatureTranslation {
  name: string;
  description: string;
  missingNote?: string;
}

export interface AdaptiveLessonTranslation {
  title: string;
  objective: string;
  prerequisite: string;
  explanation: string;
  terminology: { term: string; definition: string }[];
  example: string;
  limitationNote?: string;
  speciesFact?: string;
  misconception?: string;
  activityPrompt?: string;
  summary?: string;
  references?: string[];
}

export interface AdaptiveQuizTranslation {
  prompt: string;
  options?: Record<string, string>;
  pairs?: Record<string, { left: string; right: string }>;
  sequence?: Record<string, string>;
  acceptedKeywords?: string[];
  sampleAnswer?: string;
  correctFeedback: string;
  wrongFeedback?: Record<string, string>;
  genericWrongFeedback?: string;
  limitationNote?: string;
}

interface I18nContextValue {
  language: LanguageCode;
  dir: 'ltr' | 'rtl';
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  getCreatureText: (speciesId: string) => CreatureTranslation;
  getStructureText: (structureId: string) => StructureTranslation | null;
  getGuidedStageText: (
    speciesId: string,
    stage: number,
  ) => { title: string; summary: string; hint: string } | null;
  getLessonText: (lessonId: string) => {
    title: string;
    summary: string;
    content: Record<LearningLevel, string>;
  } | null;
  getAdaptiveLesson: (lessonId: string) => AdaptiveLessonTranslation | null;
  getAdaptiveQuiz: (quizId: string) => AdaptiveQuizTranslation | null;
  getQuizPrompt: (quizId: string) => string;
  getAchievementText: (achievementId: string) => { title: string; description: string };
}

const I18nContext = createContext<I18nContextValue | null>(null);

const LANG_STORAGE_KEY = 'anatomia_language';

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ar' || saved === 'fr') return saved;
    } catch {
      // ignore storage errors
    }
    return 'fr';
  });

  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language, dir]);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
  }, []);

  const bundle = LOCALE_BUNDLES[language];

  const t = useCallback(
    (key: string): string => {
      const value = resolvePath(bundle.common, key);
      if (typeof value === 'string') return value;
      const fallback = resolvePath(LOCALE_BUNDLES.fr.common, key);
      return typeof fallback === 'string' ? fallback : key;
    },
    [bundle],
  );

  const getCreatureText = useCallback(
    (speciesId: string): CreatureTranslation => {
      const creatures = bundle.anatomy.creatures as Record<string, CreatureTranslation>;
      return (
        creatures[speciesId] ||
        (LOCALE_BUNDLES.fr.anatomy.creatures as Record<string, CreatureTranslation>)[speciesId] || {
          name: speciesId,
          description: '',
        }
      );
    },
    [bundle],
  );

  const getStructureText = useCallback(
    (structureId: string): StructureTranslation | null => {
      const structures = bundle.anatomy.structures as Record<string, StructureTranslation>;
      return (
        structures[structureId] ||
        (LOCALE_BUNDLES.fr.anatomy.structures as Record<string, StructureTranslation>)[
          structureId
        ] ||
        null
      );
    },
    [bundle],
  );

  const getGuidedStageText = useCallback(
    (speciesId: string, stage: number) => {
      const guided = bundle.education.guided as Record<
        string,
        Record<string, { title: string; summary: string; hint: string }>
      >;
      return guided[speciesId]?.[String(stage)] ?? null;
    },
    [bundle],
  );

  const getLessonText = useCallback(
    (lessonId: string) => {
      const lessons = bundle.education.lessons as Record<
        string,
        { title: string; summary: string; content: Record<LearningLevel, string> }
      >;
      return lessons[lessonId] ?? null;
    },
    [bundle],
  );

  const getAdaptiveLesson = useCallback(
    (lessonId: string): AdaptiveLessonTranslation | null => {
      const pools = [
        bundle.dogLearning.lessons,
        bundle.salmonLearning.lessons,
        bundle.catLearning.lessons,
        bundle.cowLearning.lessons,
        bundle.horseLearning.lessons,
        bundle.frogLearning.lessons,
        bundle.humanLearning.lessons,
      ] as Record<string, AdaptiveLessonTranslation>[];
      for (const pool of pools) {
        if (pool[lessonId]) return pool[lessonId];
      }
      return null;
    },
    [bundle],
  );

  const getAdaptiveQuiz = useCallback(
    (quizId: string): AdaptiveQuizTranslation | null => {
      const pools = [
        bundle.dogLearning.quizzes,
        bundle.salmonLearning.quizzes,
        bundle.catLearning.quizzes,
        bundle.cowLearning.quizzes,
        bundle.horseLearning.quizzes,
        bundle.frogLearning.quizzes,
        bundle.humanLearning.quizzes,
      ] as Record<string, AdaptiveQuizTranslation>[];
      for (const pool of pools) {
        if (pool[quizId]) return pool[quizId];
      }
      return null;
    },
    [bundle],
  );

  const getQuizPrompt = useCallback(
    (quizId: string) => {
      const pools = [
        bundle.dogLearning.quizzes,
        bundle.salmonLearning.quizzes,
        bundle.catLearning.quizzes,
        bundle.cowLearning.quizzes,
        bundle.horseLearning.quizzes,
        bundle.frogLearning.quizzes,
        bundle.humanLearning.quizzes,
      ] as Record<string, AdaptiveQuizTranslation>[];
      for (const pool of pools) {
        if (pool[quizId]?.prompt) return pool[quizId].prompt;
      }
      const quizzes = bundle.education.quizzes as Record<string, { prompt: string }>;
      return quizzes[quizId]?.prompt ?? quizId;
    },
    [bundle],
  );

  const getAchievementText = useCallback(
    (achievementId: string) => {
      const achievements = bundle.education.achievements as Record<
        string,
        { title: string; description: string }
      >;
      return achievements[achievementId] ?? { title: achievementId, description: '' };
    },
    [bundle],
  );

  return (
    <I18nContext.Provider
      value={{
        language,
        dir,
        setLanguage,
        t,
        getCreatureText,
        getStructureText,
        getGuidedStageText,
        getLessonText,
        getAdaptiveLesson,
        getAdaptiveQuiz,
        getQuizPrompt,
        getAchievementText,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
