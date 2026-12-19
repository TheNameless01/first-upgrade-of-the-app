import type {
  AchievementDef,
  GuidedTourStep,
  LayerState,
  LessonModule,
  QuizQuestion,
} from '../types/anatomy';
import { CAT_ADAPTIVE_QUIZZES, CAT_LEARNING_PATH } from './catLearningPath';
import { COW_ADAPTIVE_QUIZZES, COW_LEARNING_PATH } from './cowLearningPath';
import { DOG_ADAPTIVE_QUIZZES, DOG_LEARNING_PATH } from './dogLearningPath';
import { FROG_ADAPTIVE_QUIZZES, FROG_LEARNING_PATH } from './frogLearningPath';
import { HORSE_ADAPTIVE_QUIZZES, HORSE_LEARNING_PATH } from './horseLearningPath';
import { HUMAN_ADAPTIVE_QUIZZES, HUMAN_LEARNING_PATH } from './humanLearningPath';
import { SALMON_ADAPTIVE_QUIZZES, SALMON_LEARNING_PATH } from './salmonLearningPath';

export const GUIDED_STAGES: Record<number, { layers: LayerState; highlightSystem: 'skeleton' | 'muscles' | 'organs' | 'skin' }> = {
  1: {
    highlightSystem: 'skeleton',
    layers: {
      skeleton: 'visible',
      muscles: 'hidden',
      organs: 'hidden',
      skin: 'hidden',
    },
  },
  2: {
    highlightSystem: 'muscles',
    layers: {
      skeleton: 'ghost',
      muscles: 'visible',
      organs: 'hidden',
      skin: 'hidden',
    },
  },
  3: {
    highlightSystem: 'organs',
    layers: {
      skeleton: 'ghost',
      muscles: 'hidden',
      organs: 'visible',
      skin: 'hidden',
    },
  },
  4: {
    highlightSystem: 'skin',
    layers: {
      skeleton: 'ghost',
      muscles: 'ghost',
      organs: 'ghost',
      skin: 'visible',
    },
  },
};

// Leaf/canonical tour targets resolved dynamically by active learningLevel in ExplorerView
export const GUIDED_TOURS: Record<string, GuidedTourStep[]> = {
  dog: [
    { structureId: 'dog-skel-cranium', system: 'skeleton', preset: 'left', durationMs: 3200 },
    { structureId: 'dog-skel-ribs', system: 'skeleton', preset: 'iso', durationMs: 3200 },
    { structureId: 'dog-musc-quadriceps-femoris', system: 'muscles', preset: 'right', durationMs: 3200 },
    { structureId: 'dog-org-heart', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'dog-org-liver', system: 'organs', preset: 'iso', durationMs: 3200 },
    { structureId: 'dog-skin-torso', system: 'skin', preset: 'iso', durationMs: 3200 },
  ],
  cat: [
    { structureId: 'cat-skel-cranium', system: 'skeleton', preset: 'left', durationMs: 3200 },
    { structureId: 'cat-skel-clavicle', system: 'skeleton', preset: 'front', durationMs: 3200 },
    { structureId: 'cat-musc-caudofemoralis', system: 'muscles', preset: 'right', durationMs: 3200 },
    { structureId: 'cat-org-heart', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'cat-org-liver', system: 'organs', preset: 'iso', durationMs: 3200 },
    { structureId: 'cat-skin-torso', system: 'skin', preset: 'iso', durationMs: 3200 },
  ],
  cow: [
    { structureId: 'cow-skel-cranium', system: 'skeleton', preset: 'left', durationMs: 3200 },
    { structureId: 'cow-skel-metacarpus', system: 'skeleton', preset: 'front', durationMs: 3200 },
    { structureId: 'cow-musc-gluteus-medius', system: 'muscles', preset: 'right', durationMs: 3200 },
    { structureId: 'cow-org-heart', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'cow-org-rumen', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'cow-org-abomasum', system: 'organs', preset: 'right', durationMs: 3200 },
    { structureId: 'cow-skin-udder', system: 'skin', preset: 'iso', durationMs: 3200 },
  ],
  horse: [
    { structureId: 'horse-skel-cranium', system: 'skeleton', preset: 'left', durationMs: 3200 },
    { structureId: 'horse-skel-metacarpus', system: 'skeleton', preset: 'front', durationMs: 3200 },
    { structureId: 'horse-musc-interosseus-medius', system: 'muscles', preset: 'right', durationMs: 3200 },
    { structureId: 'horse-org-heart', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'horse-org-cecum', system: 'organs', preset: 'right', durationMs: 3200 },
    { structureId: 'horse-org-large-colon', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'horse-skin-hooves', system: 'skin', preset: 'iso', durationMs: 3200 },
  ],
  salmon: [
    { structureId: 'fish-skel-neurocranium', system: 'skeleton', preset: 'left', durationMs: 3200 },
    { structureId: 'fish-skel-spine-trunk', system: 'skeleton', preset: 'iso', durationMs: 3200 },
    { structureId: 'fish-musc-epaxial', system: 'muscles', preset: 'left', durationMs: 3200 },
    { structureId: 'fish-org-gills', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'fish-org-swim-bladder', system: 'organs', preset: 'iso', durationMs: 3200 },
    { structureId: 'fish-skin-body', system: 'skin', preset: 'iso', durationMs: 3200 },
  ],
  frog: [
    { structureId: 'frog-skel-skull', system: 'skeleton', preset: 'front', durationMs: 3200 },
    { structureId: 'frog-skel-urostyle', system: 'skeleton', preset: 'top', durationMs: 3200 },
    { structureId: 'frog-musc-gastrocnemius', system: 'muscles', preset: 'right', durationMs: 3200 },
    { structureId: 'frog-org-heart-ventricle', system: 'organs', preset: 'front', durationMs: 3200 },
    { structureId: 'frog-org-lungs', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'frog-org-liver', system: 'organs', preset: 'iso', durationMs: 3200 },
    { structureId: 'frog-skin-webbed-feet', system: 'skin', preset: 'iso', durationMs: 3200 },
  ],
  human: [
    { structureId: 'human-skel-cranium', system: 'skeleton', preset: 'front', durationMs: 3200 },
    { structureId: 'human-skel-femur', system: 'skeleton', preset: 'iso', durationMs: 3200 },
    { structureId: 'human-joint-knee', system: 'skeleton', preset: 'right', durationMs: 3200 },
    { structureId: 'human-musc-quadriceps', system: 'muscles', preset: 'front', durationMs: 3200 },
    { structureId: 'human-cv-left-ventricle', system: 'organs', preset: 'front', durationMs: 3200 },
    { structureId: 'human-resp-right-lung', system: 'organs', preset: 'iso', durationMs: 3200 },
    { structureId: 'human-nerv-frontal-lobe', system: 'organs', preset: 'left', durationMs: 3200 },
    { structureId: 'human-skin-body', system: 'skin', preset: 'iso', durationMs: 3200 },
  ],
};

export const LESSONS: LessonModule[] = [
  ...DOG_LEARNING_PATH,
  ...SALMON_LEARNING_PATH,
  ...CAT_LEARNING_PATH,
  ...COW_LEARNING_PATH,
  ...HORSE_LEARNING_PATH,
  ...FROG_LEARNING_PATH,
  ...HUMAN_LEARNING_PATH,
];

export const QUIZZES: QuizQuestion[] = [
  ...DOG_ADAPTIVE_QUIZZES,
  ...SALMON_ADAPTIVE_QUIZZES,
  ...CAT_ADAPTIVE_QUIZZES,
  ...COW_ADAPTIVE_QUIZZES,
  ...HORSE_ADAPTIVE_QUIZZES,
  ...FROG_ADAPTIVE_QUIZZES,
  ...HUMAN_ADAPTIVE_QUIZZES,
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-discovery', conditionType: 'structures_explored', threshold: 5 },
  { id: 'anatomist-15', conditionType: 'structures_explored', threshold: 15 },
  { id: 'master-builder', conditionType: 'stages_completed', threshold: 4 },
  { id: 'quiz-champion', conditionType: 'quizzes_passed', threshold: 1 },
  { id: 'comparative-explorer', conditionType: 'species_explored', threshold: 2 },
  { id: 'topic-mastery', conditionType: 'topics_mastered', threshold: 3 },
];
