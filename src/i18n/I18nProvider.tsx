import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { LanguageCode, LearningLevel } from '../types/anatomy';

// Only tiny English shell dictionaries are loaded synchronously for instant Frame-0 paint.
// French & Arabic UI, anatomy descriptions, Human 1,796-structure dictionaries, and
// all 21 per-species learning JSON packs are lazy-loaded on demand into O(1) Map caches.
import enCommon from './locales/en/common.json';
import enEducation from './locales/en/education.json';

export type LearningSpeciesKey =
  | 'dog'
  | 'salmon'
  | 'cat'
  | 'cow'
  | 'horse'
  | 'frog'
  | 'human';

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

interface AnatomyBundleShape {
  creatures: Record<string, CreatureTranslation>;
  structures: Record<string, StructureTranslation>;
}

interface LearningPackShape {
  lessons: Record<string, AdaptiveLessonTranslation>;
  quizzes: Record<string, AdaptiveQuizTranslation>;
}

interface LanguageCache {
  common: Record<string, unknown> | null;
  education: Record<string, unknown> | null;
  creatures: Record<string, CreatureTranslation>;
  structures: Record<string, StructureTranslation>;
  humanLoaded: boolean;
  anatomyLoaded: boolean;
  learningLoaded: Set<LearningSpeciesKey>;
  lessonsMap: Map<string, AdaptiveLessonTranslation>;
  quizzesMap: Map<string, AdaptiveQuizTranslation>;
}

const CREATURE_FALLBACKS: Record<LanguageCode, Record<string, CreatureTranslation>> = {
  en: {
    dog: { name: 'Domestic Dog', description: '' },
    cat: { name: 'Domestic Cat', description: '' },
    cow: { name: 'Domestic Cow', description: '' },
    horse: { name: 'Domestic Horse', description: '' },
    salmon: { name: 'Atlantic Salmon', description: '' },
    frog: { name: 'Common Frog', description: '' },
    human: { name: 'Human', description: '' },
  },
  fr: {
    dog: { name: 'Chien domestique', description: '' },
    cat: { name: 'Chat domestique', description: '' },
    cow: { name: 'Vache domestique', description: '' },
    horse: { name: 'Cheval domestique', description: '' },
    salmon: { name: 'Saumon atlantique', description: '' },
    frog: { name: 'Grenouille rousse', description: '' },
    human: { name: 'Être humain', description: '' },
  },
  ar: {
    dog: { name: 'الكلب المنزلي', description: '' },
    cat: { name: 'القط المنزلي', description: '' },
    cow: { name: 'البقرة الأهلية', description: '' },
    horse: { name: 'الحصان', description: '' },
    salmon: { name: 'السلمون الأطلسي', description: '' },
    frog: { name: 'الضفدع الشائع', description: '' },
    human: { name: 'الإنسان', description: '' },
  },
};

const LANG_CACHE: Record<LanguageCode, LanguageCache> = {
  en: {
    common: enCommon as Record<string, unknown>,
    education: enEducation as Record<string, unknown>,
    creatures: { ...CREATURE_FALLBACKS.en },
    structures: {},
    humanLoaded: false,
    anatomyLoaded: false,
    learningLoaded: new Set(),
    lessonsMap: new Map(),
    quizzesMap: new Map(),
  },
  fr: {
    common: null,
    education: null,
    creatures: { ...CREATURE_FALLBACKS.fr },
    structures: {},
    humanLoaded: false,
    anatomyLoaded: false,
    learningLoaded: new Set(),
    lessonsMap: new Map(),
    quizzesMap: new Map(),
  },
  ar: {
    common: null,
    education: null,
    creatures: { ...CREATURE_FALLBACKS.ar },
    structures: {},
    humanLoaded: false,
    anatomyLoaded: false,
    learningLoaded: new Set(),
    lessonsMap: new Map(),
    quizzesMap: new Map(),
  },
};

const IN_FLIGHT = new Map<string, Promise<void>>();
const WARNED_MISSING = new Set<string>();

function warnMissing(lang: LanguageCode, kind: string, key: string): void {
  if (!import.meta.env.DEV) return;
  const sig = `${lang}:${kind}:${key}`;
  if (WARNED_MISSING.has(sig)) return;
  WARNED_MISSING.add(sig);
  console.warn(`[i18n] Missing ${lang.toUpperCase()} ${kind} key: "${key}"`);
}

function dedup(key: string, factory: () => Promise<void>): Promise<void> {
  const existing = IN_FLIGHT.get(key);
  if (existing) return existing;
  const p = factory().finally(() => IN_FLIGHT.delete(key));
  IN_FLIGHT.set(key, p);
  return p;
}

const LEARNING_IMPORTERS: Record<
  LanguageCode,
  Record<LearningSpeciesKey, () => Promise<{ default: unknown }>>
> = {
  en: {
    dog: () => import('./locales/en/dog_learning.json'),
    salmon: () => import('./locales/en/salmon_learning.json'),
    cat: () => import('./locales/en/cat_learning.json'),
    cow: () => import('./locales/en/cow_learning.json'),
    horse: () => import('./locales/en/horse_learning.json'),
    frog: () => import('./locales/en/frog_learning.json'),
    human: () => import('./locales/en/human_learning.json'),
  },
  fr: {
    dog: () => import('./locales/fr/dog_learning.json'),
    salmon: () => import('./locales/fr/salmon_learning.json'),
    cat: () => import('./locales/fr/cat_learning.json'),
    cow: () => import('./locales/fr/cow_learning.json'),
    horse: () => import('./locales/fr/horse_learning.json'),
    frog: () => import('./locales/fr/frog_learning.json'),
    human: () => import('./locales/fr/human_learning.json'),
  },
  ar: {
    dog: () => import('./locales/ar/dog_learning.json'),
    salmon: () => import('./locales/ar/salmon_learning.json'),
    cat: () => import('./locales/ar/cat_learning.json'),
    cow: () => import('./locales/ar/cow_learning.json'),
    horse: () => import('./locales/ar/horse_learning.json'),
    frog: () => import('./locales/ar/frog_learning.json'),
    human: () => import('./locales/ar/human_learning.json'),
  },
};

export async function loadLanguageCore(lang: LanguageCode): Promise<boolean> {
  const cache = LANG_CACHE[lang];
  if (cache.common && cache.education) return false;
  let loaded = false;
  await dedup(`core:${lang}`, async () => {
    if (lang === 'fr') {
      const [commonMod, eduMod] = await Promise.all([
        import('./locales/fr/common.json'),
        import('./locales/fr/education.json'),
      ]);
      cache.common = commonMod.default as Record<string, unknown>;
      cache.education = eduMod.default as Record<string, unknown>;
      loaded = true;
    } else if (lang === 'ar') {
      const [commonMod, eduMod] = await Promise.all([
        import('./locales/ar/common.json'),
        import('./locales/ar/education.json'),
      ]);
      cache.common = commonMod.default as Record<string, unknown>;
      cache.education = eduMod.default as Record<string, unknown>;
      loaded = true;
    }
  });
  return loaded;
}

export async function loadAnatomyBundle(lang: LanguageCode): Promise<boolean> {
  const cache = LANG_CACHE[lang];
  if (cache.anatomyLoaded) return false;
  let loaded = false;
  await dedup(`anatomy:${lang}`, async () => {
    if (cache.anatomyLoaded) return;
    const mod =
      lang === 'en'
        ? await import('./locales/en/anatomy.json')
        : lang === 'fr'
          ? await import('./locales/fr/anatomy.json')
          : await import('./locales/ar/anatomy.json');
    const data = mod.default as AnatomyBundleShape;
    Object.assign(cache.creatures, data.creatures);
    Object.assign(cache.structures, data.structures);
    cache.anatomyLoaded = true;
    loaded = true;
  });
  return loaded;
}

export async function loadHumanAnatomyBundle(lang: LanguageCode): Promise<boolean> {
  const cache = LANG_CACHE[lang];
  if (cache.humanLoaded) return false;
  let loaded = false;
  await dedup(`human:${lang}`, async () => {
    if (cache.humanLoaded) return;
    const mod =
      lang === 'en'
        ? await import('./locales/en/human_anatomy.json')
        : lang === 'fr'
          ? await import('./locales/fr/human_anatomy.json')
          : await import('./locales/ar/human_anatomy.json');
    Object.assign(cache.structures, mod.default as Record<string, StructureTranslation>);
    cache.humanLoaded = true;
    loaded = true;
  });
  return loaded;
}

export async function loadLearningPack(lang: LanguageCode, speciesId: string): Promise<boolean> {
  const key = speciesId as LearningSpeciesKey;
  const importer = LEARNING_IMPORTERS[lang][key];
  if (!importer) return false;
  const cache = LANG_CACHE[lang];
  if (cache.learningLoaded.has(key)) return false;
  let loaded = false;
  await dedup(`learning:${lang}:${key}`, async () => {
    if (cache.learningLoaded.has(key)) return;
    const mod = await importer();
    const pack = mod.default as LearningPackShape;
    for (const [id, lesson] of Object.entries(pack.lessons)) {
      cache.lessonsMap.set(id, lesson);
    }
    for (const [id, quiz] of Object.entries(pack.quizzes)) {
      cache.quizzesMap.set(id, quiz);
    }
    cache.learningLoaded.add(key);
    loaded = true;
  });
  return loaded;
}

export async function loadAllLearningPacks(lang: LanguageCode): Promise<boolean> {
  const species: LearningSpeciesKey[] = ['dog', 'salmon', 'cat', 'cow', 'horse', 'frog', 'human'];
  const results = await Promise.all(species.map((sp) => loadLearningPack(lang, sp)));
  return results.some(Boolean);
}

export async function loadValidationLocaleSnapshot(): Promise<
  Record<
    LanguageCode,
    {
      creatures: Record<string, CreatureTranslation>;
      structures: Record<string, StructureTranslation>;
    }
  >
> {
  await Promise.all([
    loadAnatomyBundle('en'),
    loadAnatomyBundle('fr'),
    loadAnatomyBundle('ar'),
    loadHumanAnatomyBundle('en'),
    loadHumanAnatomyBundle('fr'),
    loadHumanAnatomyBundle('ar'),
  ]);
  return {
    en: {
      creatures: LANG_CACHE.en.creatures,
      structures: LANG_CACHE.en.structures,
    },
    fr: {
      creatures: LANG_CACHE.fr.creatures,
      structures: LANG_CACHE.fr.structures,
    },
    ar: {
      creatures: LANG_CACHE.ar.creatures,
      structures: LANG_CACHE.ar.structures,
    },
  };
}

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

const PATH_CACHE = new Map<string, string[]>();
function resolvePath(obj: unknown, path: string): unknown {
  if (!obj) return undefined;
  let parts = PATH_CACHE.get(path);
  if (!parts) {
    parts = path.split('.');
    PATH_CACHE.set(path, parts);
  }
  let acc: unknown = obj;
  for (let i = 0; i < parts.length; i++) {
    const key = parts[i];
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      acc = (acc as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return acc;
}

interface I18nContextValue {
  language: LanguageCode;
  dir: 'ltr' | 'rtl';
  bundleVersion: number;
  isSwitchingLanguage: boolean;
  setLanguage: (lang: LanguageCode) => void;
  ensureSpeciesAnatomy: (speciesId: string, lang?: LanguageCode) => Promise<void>;
  ensureLearningPack: (speciesId: string, lang?: LanguageCode) => Promise<void>;
  ensureAllLearningPacks: (lang?: LanguageCode) => Promise<void>;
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
      if (saved === 'en' || saved === 'fr' || saved === 'ar') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });
  const [bundleVersion, setBundleVersion] = useState(0);
  const [isSwitchingLanguage, setIsSwitchingLanguage] = useState(false);
  const mountedRef = useRef(true);
  const switchSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const bump = useCallback(() => {
    if (mountedRef.current) setBundleVersion((v) => v + 1);
  }, []);

  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }

    let cancelled = false;
    void Promise.all([loadLanguageCore(language), loadAnatomyBundle(language)])
      .then((results) => {
        if (!cancelled && results.some(Boolean)) bump();
      })
      .catch((err) => {
        console.warn(`Failed to load language bundle for "${language}":`, err);
      });
    return () => {
      cancelled = true;
    };
  }, [language, dir, bump]);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      const targetCache = LANG_CACHE[lang];
      const alreadyLoaded = Boolean(
        targetCache.common && targetCache.education && targetCache.anatomyLoaded,
      );
      if (alreadyLoaded) {
        switchSeqRef.current += 1;
        setLanguageState(lang);
        setIsSwitchingLanguage(false);
        return;
      }

      const seq = ++switchSeqRef.current;
      setIsSwitchingLanguage(true);
      void Promise.all([loadLanguageCore(lang), loadAnatomyBundle(lang)])
        .then(() => {
          if (!mountedRef.current || seq !== switchSeqRef.current) return;
          setLanguageState(lang);
          bump();
        })
        .catch((err) => {
          console.warn(`Failed to switch language bundle for "${lang}":`, err);
          if (!mountedRef.current || seq !== switchSeqRef.current) return;
          setLanguageState(lang);
        })
        .finally(() => {
          if (mountedRef.current && seq === switchSeqRef.current) {
            setIsSwitchingLanguage(false);
          }
        });
    },
    [bump],
  );

  const ensureSpeciesAnatomy = useCallback(
    async (speciesId: string, lang: LanguageCode = language) => {
      try {
        const loadedBase = await loadAnatomyBundle(lang);
        const loadedHuman =
          speciesId === 'human' ? await loadHumanAnatomyBundle(lang) : false;
        if (loadedBase || loadedHuman) bump();
      } catch (err) {
        console.warn(`Failed to load anatomy bundle for "${speciesId}" (${lang}):`, err);
      }
    },
    [language, bump],
  );

  const ensureLearningPack = useCallback(
    async (speciesId: string, lang: LanguageCode = language) => {
      try {
        const loaded = await loadLearningPack(lang, speciesId);
        if (loaded) bump();
      } catch (err) {
        console.warn(`Failed to load learning pack for "${speciesId}" (${lang}):`, err);
      }
    },
    [language, bump],
  );

  const ensureAllLearningPacks = useCallback(
    async (lang: LanguageCode = language) => {
      try {
        const loaded = await loadAllLearningPacks(lang);
        if (loaded) bump();
      } catch (err) {
        console.warn(`Failed to load all learning packs (${lang}):`, err);
      }
    },
    [language, bump],
  );

  const cache = LANG_CACHE[language];
  const enCache = LANG_CACHE.en;

  const t = useCallback(
    (key: string): string => {
      const value = resolvePath(cache.common, key);
      if (typeof value === 'string' && value.length > 0) return value;
      if (cache.common) warnMissing(language, 'ui', key);
      if (language !== 'en') {
        const fallback = resolvePath(enCache.common, key);
        if (typeof fallback === 'string' && fallback.length > 0) return fallback;
      }
      return '';
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  const getCreatureText = useCallback(
    (speciesId: string): CreatureTranslation => {
      const found = cache.creatures[speciesId];
      if (found) return found;
      if (cache.anatomyLoaded) warnMissing(language, 'creature', speciesId);
      return (
        enCache.creatures[speciesId] || {
          name: speciesId,
          description: '',
        }
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  const getStructureText = useCallback(
    (structureId: string): StructureTranslation | null => {
      const found = cache.structures[structureId];
      if (found) return found;
      if (cache.anatomyLoaded && cache.humanLoaded) {
        warnMissing(language, 'structure', structureId);
      }
      return enCache.structures[structureId] || null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  const getGuidedStageText = useCallback(
    (speciesId: string, stage: number) => {
      const edu = (cache.education ?? enCache.education) as {
        guided?: Record<string, Record<string, { title: string; summary: string; hint: string }>>;
      } | null;
      const found = edu?.guided?.[speciesId]?.[String(stage)];
      if (found) return found;
      if (cache.education) warnMissing(language, 'guided', `${speciesId}.${stage}`);
      const enEdu = enCache.education as {
        guided?: Record<string, Record<string, { title: string; summary: string; hint: string }>>;
      } | null;
      return enEdu?.guided?.[speciesId]?.[String(stage)] ?? null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  const getLessonText = useCallback(
    (lessonId: string) => {
      const edu = (cache.education ?? enCache.education) as {
        lessons?: Record<
          string,
          { title: string; summary: string; content: Record<LearningLevel, string> }
        >;
      } | null;
      const found = edu?.lessons?.[lessonId];
      if (found) return found;
      if (cache.education) warnMissing(language, 'lesson', lessonId);
      const enEdu = enCache.education as {
        lessons?: Record<
          string,
          { title: string; summary: string; content: Record<LearningLevel, string> }
        >;
      } | null;
      return enEdu?.lessons?.[lessonId] ?? null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  const getAdaptiveLesson = useCallback(
    (lessonId: string): AdaptiveLessonTranslation | null => {
      const found = cache.lessonsMap.get(lessonId);
      if (found) return found;
      if (language !== 'en') return enCache.lessonsMap.get(lessonId) ?? null;
      return null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  const getAdaptiveQuiz = useCallback(
    (quizId: string): AdaptiveQuizTranslation | null => {
      const found = cache.quizzesMap.get(quizId);
      if (found) return found;
      if (language !== 'en') return enCache.quizzesMap.get(quizId) ?? null;
      return null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  const getQuizPrompt = useCallback(
    (quizId: string) => {
      const adaptive = cache.quizzesMap.get(quizId) ?? (language !== 'en' ? enCache.quizzesMap.get(quizId) : undefined);
      if (adaptive?.prompt) return adaptive.prompt;
      const edu = (cache.education ?? enCache.education) as {
        quizzes?: Record<string, { prompt: string }>;
      } | null;
      const prompt = edu?.quizzes?.[quizId]?.prompt;
      if (prompt) return prompt;
      if (cache.education) warnMissing(language, 'quiz', quizId);
      const enEdu = enCache.education as {
        quizzes?: Record<string, { prompt: string }>;
      } | null;
      return enEdu?.quizzes?.[quizId]?.prompt ?? '';
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  const getAchievementText = useCallback(
    (achievementId: string) => {
      const edu = (cache.education ?? enCache.education) as {
        achievements?: Record<string, { title: string; description: string }>;
      } | null;
      const found = edu?.achievements?.[achievementId];
      if (found) return found;
      if (cache.education) warnMissing(language, 'achievement', achievementId);
      const enEdu = enCache.education as {
        achievements?: Record<string, { title: string; description: string }>;
      } | null;
      return enEdu?.achievements?.[achievementId] ?? { title: '', description: '' };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, enCache, language, bundleVersion],
  );

  return (
    <I18nContext.Provider
      value={{
        language,
        dir,
        bundleVersion,
        isSwitchingLanguage,
        setLanguage,
        ensureSpeciesAnatomy,
        ensureLearningPack,
        ensureAllLearningPacks,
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
