import type { LessonModule, QuizQuestion } from '../types/anatomy';

/**
 * Complete progressive Atlantic Salmon (Salmo salar) learning path.
 * 30 ordered modules (10 Beginner / 10 Intermediate / 10 Advanced)
 * + 30 distinct multi-format adaptive questions (10/10/10 across all 10 formats).
 * Strictly fish-specific: W-myomeres, aerobic red lateral muscle, gills &
 * countercurrent gas exchange, 2-chambered heart, swim bladder, pyloric caeca,
 * lateral line neuromasts, otoliths, adipose fin, and countershading.
 */
export const SALMON_LEARNING_PATH: LessonModule[] = [
  // ================= BEGINNER (10) =================
  { id: 'salmon-beg-discover', speciesId: 'salmon', system: 'skin', level: 'beginner', topic: 'body', order: 1, focusStructureIds: ['fish-skin-body'], estimatedMinutes: 4 },
  { id: 'salmon-beg-fins', speciesId: 'salmon', system: 'skeleton', level: 'beginner', topic: 'skeleton', order: 2, focusStructureIds: ['fish-skel-fins', 'fish-skin-body'], estimatedMinutes: 4 },
  { id: 'salmon-beg-skeleton', speciesId: 'salmon', system: 'skeleton', level: 'beginner', topic: 'skeleton', order: 3, focusStructureIds: ['fish-skel-cranium', 'fish-skel-spine', 'fish-skel-fins'], estimatedMinutes: 5 },
  { id: 'salmon-beg-swimming-muscles', speciesId: 'salmon', system: 'muscles', level: 'beginner', topic: 'muscles', order: 4, focusStructureIds: ['fish-musc-body'], estimatedMinutes: 5 },
  { id: 'salmon-beg-gills', speciesId: 'salmon', system: 'organs', level: 'beginner', topic: 'respiratory', order: 5, focusStructureIds: ['fish-org-gills'], estimatedMinutes: 5 },
  { id: 'salmon-beg-heart', speciesId: 'salmon', system: 'organs', level: 'beginner', topic: 'heart', order: 6, focusStructureIds: ['fish-org-heart', 'fish-org-gills'], estimatedMinutes: 4 },
  { id: 'salmon-beg-swim-bladder', speciesId: 'salmon', system: 'organs', level: 'beginner', topic: 'integration', order: 7, focusStructureIds: ['fish-org-swim-bladder'], estimatedMinutes: 5 },
  { id: 'salmon-beg-digestion', speciesId: 'salmon', system: 'organs', level: 'beginner', topic: 'digestive', order: 8, focusStructureIds: ['fish-org-digestive'], estimatedMinutes: 4 },
  { id: 'salmon-beg-brain', speciesId: 'salmon', system: 'organs', level: 'beginner', topic: 'sensory', order: 9, focusStructureIds: ['fish-org-brain', 'fish-skel-cranium'], estimatedMinutes: 4 },
  { id: 'salmon-beg-review', speciesId: 'salmon', system: 'organs', level: 'beginner', topic: 'integration', order: 10, isChallenge: true, focusStructureIds: ['fish-org-gills', 'fish-org-heart', 'fish-org-swim-bladder', 'fish-musc-body'], estimatedMinutes: 6 },

  // ================= INTERMEDIATE (10) =================
  { id: 'salmon-int-neurocranium-jaws', speciesId: 'salmon', system: 'skeleton', level: 'intermediate', topic: 'skeleton', order: 1, focusStructureIds: ['fish-skel-neurocranium', 'fish-skel-jaws'], estimatedMinutes: 5 },
  { id: 'salmon-int-gill-arches', speciesId: 'salmon', system: 'skeleton', level: 'intermediate', topic: 'respiratory', order: 2, focusStructureIds: ['fish-skel-gill-arch', 'fish-org-gills'], estimatedMinutes: 6 },
  { id: 'salmon-int-spine-ribs', speciesId: 'salmon', system: 'skeleton', level: 'intermediate', topic: 'skeleton', order: 3, focusStructureIds: ['fish-skel-spine-group', 'fish-skel-ribs', 'fish-skel-pectoral'], estimatedMinutes: 6 },
  { id: 'salmon-int-epaxial-hypaxial', speciesId: 'salmon', system: 'muscles', level: 'intermediate', topic: 'muscles', order: 4, focusStructureIds: ['fish-musc-epaxial', 'fish-musc-hypaxial', 'fish-musc-caudal'], estimatedMinutes: 6 },
  { id: 'salmon-int-head-muscles', speciesId: 'salmon', system: 'muscles', level: 'intermediate', topic: 'muscles', order: 5, focusStructureIds: ['fish-musc-head', 'fish-skel-jaws'], estimatedMinutes: 5 },
  { id: 'salmon-int-single-circulation', speciesId: 'salmon', system: 'organs', level: 'intermediate', topic: 'heart', order: 6, focusStructureIds: ['fish-org-heart', 'fish-org-gills'], estimatedMinutes: 6 },
  { id: 'salmon-int-buoyancy-physostome', speciesId: 'salmon', system: 'organs', level: 'intermediate', topic: 'integration', order: 7, focusStructureIds: ['fish-org-swim-bladder', 'fish-org-stomach'], estimatedMinutes: 6 },
  { id: 'salmon-int-digestive-organs', speciesId: 'salmon', system: 'organs', level: 'intermediate', topic: 'digestive', order: 8, focusStructureIds: ['fish-org-liver', 'fish-org-stomach', 'fish-org-intestine'], estimatedMinutes: 6 },
  { id: 'salmon-int-kidney-osmoreg', speciesId: 'salmon', system: 'organs', level: 'intermediate', topic: 'urinary', order: 9, focusStructureIds: ['fish-org-kidney', 'fish-org-gills'], estimatedMinutes: 6 },
  { id: 'salmon-int-integration', speciesId: 'salmon', system: 'skin', level: 'intermediate', topic: 'integration', order: 10, isChallenge: true, focusStructureIds: ['fish-skin-fins-group', 'fish-skin-head', 'fish-org-gills', 'fish-musc-epaxial'], estimatedMinutes: 6 },

  // ================= ADVANCED (10) =================
  { id: 'salmon-adv-axial-caudal', speciesId: 'salmon', system: 'skeleton', level: 'advanced', topic: 'skeleton', order: 1, focusStructureIds: ['fish-skel-spine-trunk', 'fish-skel-spine-caudal', 'fish-skel-pterygiophores'], estimatedMinutes: 7 },
  { id: 'salmon-adv-girdles-fins', speciesId: 'salmon', system: 'skeleton', level: 'advanced', topic: 'skeleton', order: 2, focusStructureIds: ['fish-skel-pectoral', 'fish-skel-pelvic', 'fish-skin-fins-median', 'fish-skin-fins-paired'], estimatedMinutes: 7 },
  { id: 'salmon-adv-red-white-muscle', speciesId: 'salmon', system: 'muscles', level: 'advanced', topic: 'muscles', order: 3, focusStructureIds: ['fish-musc-red-lateral', 'fish-musc-epaxial', 'fish-musc-hypaxial'], estimatedMinutes: 7 },
  { id: 'salmon-adv-countercurrent-gills', speciesId: 'salmon', system: 'organs', level: 'advanced', topic: 'respiratory', order: 4, focusStructureIds: ['fish-org-gills', 'fish-skel-gill-arch', 'fish-org-heart'], estimatedMinutes: 8 },
  { id: 'salmon-adv-lateral-line', speciesId: 'salmon', system: 'skin', level: 'advanced', topic: 'sensory', order: 5, focusStructureIds: ['fish-skin-lateral-line', 'fish-skin-eyes', 'fish-org-brain'], estimatedMinutes: 7 },
  { id: 'salmon-adv-otoliths-neuro', speciesId: 'salmon', system: 'organs', level: 'advanced', topic: 'sensory', order: 6, focusStructureIds: ['fish-org-otoliths', 'fish-org-brain', 'fish-org-spinal-cord'], estimatedMinutes: 7 },
  { id: 'salmon-adv-spleen-immunity', speciesId: 'salmon', system: 'organs', level: 'advanced', topic: 'digestive', order: 7, focusStructureIds: ['fish-org-spleen', 'fish-org-liver', 'fish-org-stomach'], estimatedMinutes: 6 },
  { id: 'salmon-adv-reproduction-anadromous', speciesId: 'salmon', system: 'organs', level: 'advanced', topic: 'urinary', order: 8, focusStructureIds: ['fish-org-gonads', 'fish-org-kidney'], estimatedMinutes: 7 },
  { id: 'salmon-adv-countershading', speciesId: 'salmon', system: 'skin', level: 'advanced', topic: 'body', order: 9, focusStructureIds: ['fish-skin-body', 'fish-skin-fins-median', 'fish-skin-eyes'], estimatedMinutes: 6 },
  { id: 'salmon-adv-fish-vs-mammal', speciesId: 'salmon', system: 'organs', level: 'advanced', topic: 'integration', order: 10, isChallenge: true, focusStructureIds: ['fish-org-heart', 'fish-org-gills', 'fish-org-swim-bladder', 'fish-org-otoliths', 'fish-musc-red-lateral'], estimatedMinutes: 9 },
];

export const SALMON_ADAPTIVE_QUIZZES: QuizQuestion[] = [
  // ================= BEGINNER (10) =================
  { id: 'salmon-b-q1', speciesId: 'salmon', level: 'beginner', type: 'identify-3d', topic: 'integration', difficulty: 1, targetStructureId: 'fish-org-swim-bladder', focusSystem: 'organs', options: ['fish-org-swim-bladder', 'fish-org-gills', 'fish-org-heart', 'fish-org-digestive'], autoFocus: 'after-answer' },
  { id: 'salmon-b-q2', speciesId: 'salmon', level: 'beginner', type: 'identify-3d', topic: 'muscles', difficulty: 1, targetStructureId: 'fish-musc-body', focusSystem: 'muscles', options: ['fish-musc-body', 'fish-skel-spine', 'fish-skin-body', 'fish-skel-fins'], autoFocus: 'after-answer' },
  { id: 'salmon-b-q3', speciesId: 'salmon', level: 'beginner', type: 'identify-3d', topic: 'respiratory', difficulty: 1, targetStructureId: 'fish-org-gills', focusSystem: 'organs', options: ['fish-org-gills', 'fish-org-brain', 'fish-org-heart', 'fish-skel-cranium'], autoFocus: 'after-answer' },
  { id: 'salmon-b-q4', speciesId: 'salmon', level: 'beginner', type: 'true-false', topic: 'respiratory', difficulty: 1, targetStructureId: 'fish-org-gills', focusSystem: 'organs', correctBool: true, autoFocus: 'after-answer' },
  { id: 'salmon-b-q5', speciesId: 'salmon', level: 'beginner', type: 'multiple-choice', topic: 'integration', difficulty: 2, targetStructureId: 'fish-org-swim-bladder', focusSystem: 'organs', optionKeys: ['buoyancy', 'digestion', 'hearing', 'bloodPump'], correctKey: 'buoyancy', autoFocus: 'on-load' },
  { id: 'salmon-b-q6', speciesId: 'salmon', level: 'beginner', type: 'match-pairs', topic: 'integration', difficulty: 2, targetStructureId: 'fish-org-heart', focusSystem: 'organs', pairKeys: ['gills', 'swimBladder', 'myomeres', 'fins'], autoFocus: 'on-load' },
  { id: 'salmon-b-q7', speciesId: 'salmon', level: 'beginner', type: 'sequence-order', topic: 'respiratory', difficulty: 2, targetStructureId: 'fish-org-gills', focusSystem: 'organs', sequenceKeys: ['mouth', 'gills', 'operculum'], autoFocus: 'on-load' },
  { id: 'salmon-b-q8', speciesId: 'salmon', level: 'beginner', type: 'species-compare', topic: 'respiratory', difficulty: 2, targetStructureId: 'fish-org-gills', focusSystem: 'organs', optionKeys: ['gillsWater', 'lungsAir', 'rumenGas', 'hoofPump'], correctKey: 'gillsWater', autoFocus: 'on-load' },
  { id: 'salmon-b-q9', speciesId: 'salmon', level: 'beginner', type: 'fill-term', topic: 'heart', difficulty: 2, targetStructureId: 'fish-org-heart', focusSystem: 'organs', optionKeys: ['twoChambers', 'fourChambers', 'sixChambers', 'noHeart'], correctKey: 'twoChambers', autoFocus: 'on-load' },
  { id: 'salmon-b-q10', speciesId: 'salmon', level: 'beginner', type: 'identify-3d', topic: 'sensory', difficulty: 2, targetStructureId: 'fish-org-brain', focusSystem: 'organs', options: ['fish-org-brain', 'fish-org-heart', 'fish-org-gills', 'fish-org-digestive'], autoFocus: 'after-answer' },

  // ================= INTERMEDIATE (10) =================
  { id: 'salmon-i-q1', speciesId: 'salmon', level: 'intermediate', type: 'identify-3d', topic: 'skeleton', difficulty: 1, targetStructureId: 'fish-skel-gill-arch', focusSystem: 'skeleton', options: ['fish-skel-gill-arch', 'fish-skel-neurocranium', 'fish-skel-jaws', 'fish-skel-pectoral'], autoFocus: 'after-answer' },
  { id: 'salmon-i-q2', speciesId: 'salmon', level: 'intermediate', type: 'identify-3d', topic: 'muscles', difficulty: 1, targetStructureId: 'fish-musc-epaxial', focusSystem: 'muscles', options: ['fish-musc-epaxial', 'fish-musc-hypaxial', 'fish-musc-caudal', 'fish-musc-head'], autoFocus: 'after-answer' },
  { id: 'salmon-i-q3', speciesId: 'salmon', level: 'intermediate', type: 'identify-3d', topic: 'urinary', difficulty: 2, targetStructureId: 'fish-org-kidney', focusSystem: 'organs', options: ['fish-org-kidney', 'fish-org-liver', 'fish-org-stomach', 'fish-org-swim-bladder'], autoFocus: 'after-answer' },
  { id: 'salmon-i-q4', speciesId: 'salmon', level: 'intermediate', type: 'multiple-choice', topic: 'heart', difficulty: 2, targetStructureId: 'fish-org-heart', focusSystem: 'organs', optionKeys: ['singleLoop', 'doubleLoop', 'noCapillaries', 'threeLoops'], correctKey: 'singleLoop', autoFocus: 'on-load' },
  { id: 'salmon-i-q5', speciesId: 'salmon', level: 'intermediate', type: 'relationship', topic: 'muscles', difficulty: 2, targetStructureId: 'fish-musc-hypaxial', focusSystem: 'muscles', optionKeys: ['epaxial', 'gills', 'otoliths', 'jaws'], correctKey: 'epaxial', autoFocus: 'on-load' },
  { id: 'salmon-i-q6', speciesId: 'salmon', level: 'intermediate', type: 'match-pairs', topic: 'digestive', difficulty: 2, targetStructureId: 'fish-org-liver', focusSystem: 'organs', pairKeys: ['stomach', 'liver', 'intestine', 'kidney'], autoFocus: 'on-load' },
  { id: 'salmon-i-q7', speciesId: 'salmon', level: 'intermediate', type: 'fill-term', topic: 'integration', difficulty: 2, targetStructureId: 'fish-org-swim-bladder', focusSystem: 'organs', optionKeys: ['physostome', 'ruminant', 'digitigrade', 'endothermic'], correctKey: 'physostome', autoFocus: 'on-load' },
  { id: 'salmon-i-q8', speciesId: 'salmon', level: 'intermediate', type: 'species-compare', topic: 'urinary', difficulty: 2, targetStructureId: 'fish-org-kidney', focusSystem: 'organs', optionKeys: ['osmoregulation', 'milkProduction', 'hoofSupport', 'rumination'], correctKey: 'osmoregulation', autoFocus: 'on-load' },
  { id: 'salmon-i-q9', speciesId: 'salmon', level: 'intermediate', type: 'scenario', topic: 'respiratory', difficulty: 3, targetStructureId: 'fish-org-gills', focusSystem: 'organs', optionKeys: ['warmLowO2', 'excessHoof', 'rumenBloat', 'clawInjury'], correctKey: 'warmLowO2', autoFocus: 'on-load' },
  { id: 'salmon-i-q10', speciesId: 'salmon', level: 'intermediate', type: 'sequence-order', topic: 'heart', difficulty: 3, targetStructureId: 'fish-org-heart', focusSystem: 'organs', sequenceKeys: ['heart', 'gills', 'body', 'veins'], autoFocus: 'on-load' },

  // ================= ADVANCED (10) =================
  { id: 'salmon-a-q1', speciesId: 'salmon', level: 'advanced', type: 'identify-3d', topic: 'sensory', difficulty: 1, targetStructureId: 'fish-org-otoliths', focusSystem: 'organs', options: ['fish-org-otoliths', 'fish-org-brain', 'fish-org-spinal-cord', 'fish-skin-eyes'], autoFocus: 'after-answer' },
  { id: 'salmon-a-q2', speciesId: 'salmon', level: 'advanced', type: 'identify-3d', topic: 'muscles', difficulty: 1, targetStructureId: 'fish-musc-red-lateral', focusSystem: 'muscles', options: ['fish-musc-red-lateral', 'fish-musc-epaxial', 'fish-musc-hypaxial', 'fish-skin-lateral-line'], autoFocus: 'after-answer' },
  { id: 'salmon-a-q3', speciesId: 'salmon', level: 'advanced', type: 'identify-3d', topic: 'skeleton', difficulty: 2, targetStructureId: 'fish-skel-pterygiophores', focusSystem: 'skeleton', options: ['fish-skel-pterygiophores', 'fish-skel-fins', 'fish-skel-pelvic', 'fish-skel-ribs'], autoFocus: 'after-answer' },
  { id: 'salmon-a-q4', speciesId: 'salmon', level: 'advanced', type: 'identify-3d', topic: 'sensory', difficulty: 2, targetStructureId: 'fish-skin-lateral-line', focusSystem: 'skin', options: ['fish-skin-lateral-line', 'fish-skin-eyes', 'fish-skin-fins-median', 'fish-skin-fins-paired'], autoFocus: 'after-answer' },
  { id: 'salmon-a-q5', speciesId: 'salmon', level: 'advanced', type: 'multiple-choice', topic: 'respiratory', difficulty: 2, targetStructureId: 'fish-org-gills', focusSystem: 'organs', optionKeys: ['countercurrent', 'concurrent', 'tidalLungs', 'cutaneousOnly'], correctKey: 'countercurrent', autoFocus: 'on-load' },
  { id: 'salmon-a-q6', speciesId: 'salmon', level: 'advanced', type: 'species-compare', topic: 'heart', difficulty: 2, targetStructureId: 'fish-org-heart', focusSystem: 'organs', optionKeys: ['salmon2mammal4', 'both4', 'salmon4mammal2', 'bothSingleLoop'], correctKey: 'salmon2mammal4', autoFocus: 'on-load' },
  { id: 'salmon-a-q7', speciesId: 'salmon', level: 'advanced', type: 'relationship', topic: 'body', difficulty: 2, targetStructureId: 'fish-skin-fins-median', focusSystem: 'skin', optionKeys: ['adiposeSalmonid', 'hoofKeratin', 'udderGland', 'baculumBone'], correctKey: 'adiposeSalmonid', autoFocus: 'on-load' },
  { id: 'salmon-a-q8', speciesId: 'salmon', level: 'advanced', type: 'scenario', topic: 'sensory', difficulty: 3, targetStructureId: 'fish-org-otoliths', focusSystem: 'organs', optionKeys: ['ageRings', 'lungVolume', 'toothWear', 'hoofAngle'], correctKey: 'ageRings', autoFocus: 'on-load' },
  { id: 'salmon-a-q9', speciesId: 'salmon', level: 'advanced', type: 'short-answer', topic: 'sensory', difficulty: 3, targetStructureId: 'fish-skin-lateral-line', focusSystem: 'skin', acceptedAnswers: ['lateral', 'خط جانبي', 'جانبي', 'neuromast'], autoFocus: 'on-load' },
  { id: 'salmon-a-q10', speciesId: 'salmon', level: 'advanced', type: 'short-answer', topic: 'muscles', difficulty: 3, targetStructureId: 'fish-musc-red-lateral', focusSystem: 'muscles', acceptedAnswers: ['rouge', 'red', 'myoglobin', 'حمراء', 'ميومير'], autoFocus: 'on-load' },
];
