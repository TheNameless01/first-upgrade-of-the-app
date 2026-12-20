export type LanguageCode = 'en' | 'fr' | 'ar';

export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';

export type AnatomicalSystemId = 'skeleton' | 'muscles' | 'organs' | 'skin';

export type HumanSubSystemId =
  | 'skeletal'
  | 'joints'
  | 'muscular'
  | 'cardiovascular'
  | 'lymphatic'
  | 'nervous'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'reproductive'
  | 'endocrine'
  | 'sensory'
  | 'integumentary';

export type HumanVariant = 'male' | 'female';

export type ClippingAxis = 'none' | 'sagittal' | 'coronal' | 'axial';

export type HumanGlbModuleKey =
  | 'skeletal'
  | 'joints'
  | 'muscular'
  | 'cardiovascular'
  | 'lymphatic'
  | 'nervous'
  | 'visceral';

export type ExplorationMode = 'guided' | 'layers' | 'dissection';

export type QualityLevel = 'low' | 'medium' | 'high';

export type CameraPreset = 'iso' | 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom';

export type AnimalCategory =
  | 'mammals'
  | 'fish'
  | 'birds'
  | 'reptiles'
  | 'amphibians'
  | 'humans';

export type AnatomicalAccuracyStatus =
  | 'ct-reconstructed'
  | 'veterinary-verified'
  | 'educational-schematic'
  | 'unverified'
  | 'missing';

export interface AssetManifestEntry {
  assetId: string;
  species: string;
  system: AnatomicalSystemId | 'all';
  format: 'glb' | 'gltf' | 'procedural-ts' | 'missing';
  source: string;
  author: string;
  license: string;
  licenseUrl: string;
  attribution: string;
  commercialUse: 'yes' | 'no' | 'conditional' | 'unknown';
  modificationAllowed: 'yes' | 'no' | 'conditional' | 'unknown';
  redistributionAllowed: 'yes' | 'no' | 'conditional' | 'unknown';
  anatomicalAccuracy: AnatomicalAccuracyStatus;
  optimizationStatus: 'optimized' | 'procedural-lod' | 'pending' | 'missing';
  localPath?: string;
  notes?: string;
}

export interface SourceReference {
  id: string;
  title: string;
  institution: string;
  url: string;
  license: string;
}

export type AnatomicalRegionId =
  | 'head-neck'
  | 'trunk-axial'
  | 'forelimb'
  | 'hindlimb'
  | 'tail-pelvic'
  | 'cardiorespiratory'
  | 'digestive'
  | 'urogenital'
  | 'nervous-sensory'
  | 'integument'
  | 'fins-propulsion';

export interface AnatomicalStructureMeta {
  id: string;
  speciesId: string;
  scientificName: string;
  parentId?: string;
  system: AnatomicalSystemId;
  subSystem?: HumanSubSystemId;
  sexVariant?: HumanVariant;
  region: AnatomicalRegionId;
  /** Levels in which this structure is exposed as an individually selectable node. */
  visibleInLevels: LearningLevel[];
  /** Minimum level required for this structure's 3D meshes to appear (hidden below this level). */
  minMeshLevel?: LearningLevel;
  /** Simplified color applied when acting as a Beginner grouped anatomical unit. */
  beginnerGroupColor?: string;
  meshIdentifiers: string[];
  relatedIds: string[];
  sourceRefIds: string[];
  accuracyStatus: AnatomicalAccuracyStatus;
  explodeVector: [number, number, number];
  cameraFocusOffset: [number, number, number];
}

export interface ProjectedAnnotation {
  structureId: string;
  x: number;
  y: number;
  anchorX?: number;
  anchorY?: number;
  isSelected: boolean;
  isRelated: boolean;
  offscreen?: boolean;
  isClipped?: boolean;
}

export type TissueKind = 'bone' | 'muscle' | 'organ' | 'skin';

export interface CreatureMetadata {
  id: string;
  scientificName: string;
  category: AnimalCategory;
  availability: 'available' | 'awaiting-assets';
  plateImage?: string;
  availableSystems: AnatomicalSystemId[];
  supportedLevels: LearningLevel[];
  assetIds: string[];
  glbUrl?: string;
  systemGlbUrls?: Partial<Record<AnatomicalSystemId, string>>;
  humanSubGlbUrls?: Partial<Record<HumanGlbModuleKey, string>>;
  rotateY180?: boolean;
  facing?: '-z' | '-x';
  defaultCameraTarget: [number, number, number];
  defaultCameraDistance: number;
  missingAssetsNoteKey?: string;
}

export type LayerVisibilityMode = 'visible' | 'ghost' | 'hidden';

export interface LayerState {
  skeleton: LayerVisibilityMode;
  muscles: LayerVisibilityMode;
  organs: LayerVisibilityMode;
  skin: LayerVisibilityMode;
}

export interface GuidedTourStep {
  structureId: string;
  system: AnatomicalSystemId;
  preset?: CameraPreset;
  durationMs: number;
}

export type QuizQuestionType =
  | 'identify-3d'
  | 'multiple-choice'
  | 'true-false'
  | 'match-pairs'
  | 'sequence-order'
  | 'fill-term'
  | 'relationship'
  | 'scenario'
  | 'species-compare'
  | 'short-answer';

export type AdaptiveTopicId =
  | 'body'
  | 'heart'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'sensory'
  | 'skeleton'
  | 'muscles'
  | 'endocrine'
  | 'lymphatic'
  | 'reproductive'
  | 'integration';

export interface QuizQuestion {
  id: string;
  speciesId: string;
  level: LearningLevel;
  targetStructureId: string;
  type: QuizQuestionType;
  difficulty?: 1 | 2 | 3;
  topic?: AdaptiveTopicId;
  /** Structure IDs to show in 3D options for identify-3d questions. */
  options?: string[];
  /** Text option keys inside *_learning.json (for MCQ, relationship, scenario, fill-term, species-compare). */
  optionKeys?: string[];
  correctKey?: string;
  correctBool?: boolean;
  /** Ordered pair IDs for match-pairs questions. */
  pairKeys?: string[];
  /** Ordered step IDs in the TRUE biological sequence for sequence-order questions. */
  sequenceKeys?: string[];
  /** Optional accepted bilingual keyword roots for short-answer questions (supplements locale acceptedKeywords). */
  acceptedAnswers?: string[];
  /** Structure IDs to ghost automatically so deep targets like the heart are clearly visible. */
  ghostStructureIds?: string[];
  /** Optional anatomical system override for 3D framing. */
  focusSystem?: AnatomicalSystemId;
  /** Whether to auto-focus camera on targetStructureId once the question loads or after answering. */
  autoFocus?: 'on-load' | 'after-answer';
}

export interface LessonModule {
  id: string;
  speciesId: string;
  system: AnatomicalSystemId;
  level: LearningLevel;
  focusStructureIds: string[];
  estimatedMinutes: number;
  topic?: AdaptiveTopicId;
  order?: number;
  isChallenge?: boolean;
  ghostStructureIds?: string[];
}

export interface AchievementDef {
  id: string;
  conditionType:
    | 'structures_explored'
    | 'stages_completed'
    | 'quizzes_passed'
    | 'species_explored'
    | 'topics_mastered';
  threshold: number;
}

export interface QuestionAttemptRecord {
  correct: boolean;
  attempts: number;
  level: LearningLevel;
  topic?: AdaptiveTopicId;
  lastAt: string;
}

export interface LevelProgressStats {
  answered: number;
  correct: number;
  challengesCompleted: number;
}

export interface RecentStructureEntry {
  speciesId: string;
  structureId: string;
  at: string;
}

export interface UserProgress {
  exploredStructures: Record<string, string[]>; // speciesId -> structureId[]
  completedGuidedStages: Record<string, number[]>; // speciesId -> stage numbers (1..4)
  quizScores: Record<string, { score: number; total: number; completedAt: string }>;
  completedLessons: string[];
  unlockedAchievements: string[];
  questionAttempts?: Record<string, QuestionAttemptRecord>;
  levelStats?: Record<string, Partial<Record<LearningLevel, LevelProgressStats>>>;
  masteredTopics?: Record<string, string[]>; // speciesId -> ["beginner:heart", ...]
  completedJourneys?: string[]; // journey IDs completed
  recentStructures?: RecentStructureEntry[]; // capped recent exploration history
  lastActive?: { speciesId: string; structureId?: string; at: string };
}

export interface ValidationIssue {
  severity: 'error' | 'warning' | 'info';
  code: string;
  message: string;
  targetId?: string;
}

export interface ValidationReport {
  passed: boolean;
  checkedAt: string;
  summary: {
    creatures: number;
    structures: number;
    assets: number;
    errors: number;
    warnings: number;
  };
  issues: ValidationIssue[];
}
