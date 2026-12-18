import type { LessonModule, QuizQuestion } from '../types/anatomy';

/**
 * Complete progressive Domestic Dog (Canis lupus familiaris) learning path.
 * 30 ordered modules (10 Beginner / 10 Intermediate / 10 Advanced)
 * + 30 distinct multi-format adaptive questions (10/10/10 across all 10 formats).
 * Species strengths: separate thoracic great vessels (aorta, venae cavae,
 * pulmonary trunk, pulmonary veins), Cornell MRI brain atlas, os penis (baculum),
 * prostate, digitigrade paws & non-retractile claws.
 */
export const DOG_LEARNING_PATH: LessonModule[] = [
  // ================= BEGINNER (10) =================
  { id: 'dog-beg-discover', speciesId: 'dog', system: 'skin', level: 'beginner', topic: 'body', order: 1, focusStructureIds: ['dog-skin-torso'], estimatedMinutes: 4 },
  { id: 'dog-beg-skeleton', speciesId: 'dog', system: 'skeleton', level: 'beginner', topic: 'skeleton', order: 2, focusStructureIds: ['dog-skel-skull', 'dog-skel-spine', 'dog-skel-ribcage', 'dog-skel-pelvis', 'dog-skel-limbs'], estimatedMinutes: 5 },
  { id: 'dog-beg-skull-jaw', speciesId: 'dog', system: 'skeleton', level: 'beginner', topic: 'skeleton', order: 3, focusStructureIds: ['dog-skel-skull', 'dog-org-brain'], estimatedMinutes: 4 },
  { id: 'dog-beg-muscles', speciesId: 'dog', system: 'muscles', level: 'beginner', topic: 'muscles', order: 4, focusStructureIds: ['dog-musc-trunk-group', 'dog-musc-forelimb', 'dog-musc-hindlimb'], estimatedMinutes: 5 },
  { id: 'dog-beg-organs-overview', speciesId: 'dog', system: 'organs', level: 'beginner', topic: 'integration', order: 5, focusStructureIds: ['dog-org-heart', 'dog-org-lungs', 'dog-org-liver', 'dog-org-stomach', 'dog-org-intestines'], estimatedMinutes: 5 },
  { id: 'dog-beg-heart', speciesId: 'dog', system: 'organs', level: 'beginner', topic: 'heart', order: 6, focusStructureIds: ['dog-org-heart'], estimatedMinutes: 5 },
  { id: 'dog-beg-lungs', speciesId: 'dog', system: 'organs', level: 'beginner', topic: 'respiratory', order: 7, focusStructureIds: ['dog-org-lungs', 'dog-org-heart'], estimatedMinutes: 4 },
  { id: 'dog-beg-digestion', speciesId: 'dog', system: 'organs', level: 'beginner', topic: 'digestive', order: 8, focusStructureIds: ['dog-org-stomach', 'dog-org-liver', 'dog-org-intestines'], estimatedMinutes: 5 },
  { id: 'dog-beg-brain', speciesId: 'dog', system: 'organs', level: 'beginner', topic: 'sensory', order: 9, focusStructureIds: ['dog-org-brain', 'dog-skel-skull'], estimatedMinutes: 4 },
  { id: 'dog-beg-review', speciesId: 'dog', system: 'organs', level: 'beginner', topic: 'integration', order: 10, isChallenge: true, focusStructureIds: ['dog-org-heart', 'dog-org-lungs', 'dog-org-stomach', 'dog-org-brain', 'dog-skel-limbs'], estimatedMinutes: 6 },

  // ================= INTERMEDIATE (10) =================
  { id: 'dog-int-cranium-spine', speciesId: 'dog', system: 'skeleton', level: 'intermediate', topic: 'skeleton', order: 1, focusStructureIds: ['dog-skel-cranium', 'dog-skel-mandible', 'dog-skel-cervical', 'dog-skel-thoracolumbar', 'dog-skel-tail'], estimatedMinutes: 6 },
  { id: 'dog-int-thoracic-cage', speciesId: 'dog', system: 'skeleton', level: 'intermediate', topic: 'skeleton', order: 2, focusStructureIds: ['dog-skel-ribs', 'dog-skel-sternum-group', 'dog-skel-scapula'], estimatedMinutes: 5 },
  { id: 'dog-int-paws-limbs', speciesId: 'dog', system: 'skeleton', level: 'intermediate', topic: 'skeleton', order: 3, focusStructureIds: ['dog-skel-forelimb', 'dog-skel-forepaw', 'dog-skel-thigh', 'dog-skel-crus', 'dog-skel-hindpaw', 'dog-skin-claws'], estimatedMinutes: 6 },
  { id: 'dog-int-muscles-locomotion', speciesId: 'dog', system: 'muscles', level: 'intermediate', topic: 'muscles', order: 4, focusStructureIds: ['dog-musc-dorsal', 'dog-musc-shoulder', 'dog-musc-gluteal', 'dog-musc-quadriceps-group', 'dog-musc-hamstrings'], estimatedMinutes: 6 },
  { id: 'dog-int-heart-vessels', speciesId: 'dog', system: 'organs', level: 'intermediate', topic: 'heart', order: 5, focusStructureIds: ['dog-org-heart', 'dog-org-great-vessels'], estimatedMinutes: 6 },
  { id: 'dog-int-respiratory', speciesId: 'dog', system: 'organs', level: 'intermediate', topic: 'respiratory', order: 6, focusStructureIds: ['dog-org-trachea', 'dog-org-lungs'], estimatedMinutes: 5 },
  { id: 'dog-int-digestive-upper', speciesId: 'dog', system: 'organs', level: 'intermediate', topic: 'digestive', order: 7, focusStructureIds: ['dog-org-esophagus', 'dog-org-stomach', 'dog-org-liver', 'dog-org-pancreas'], estimatedMinutes: 6 },
  { id: 'dog-int-digestive-lower', speciesId: 'dog', system: 'organs', level: 'intermediate', topic: 'digestive', order: 8, focusStructureIds: ['dog-org-small-intestine', 'dog-org-large-intestine', 'dog-org-spleen'], estimatedMinutes: 5 },
  { id: 'dog-int-urinary-sensory', speciesId: 'dog', system: 'organs', level: 'intermediate', topic: 'urinary', order: 9, focusStructureIds: ['dog-org-kidneys', 'dog-org-urinary-bladder', 'dog-skin-eyes'], estimatedMinutes: 5 },
  { id: 'dog-int-integration', speciesId: 'dog', system: 'organs', level: 'intermediate', topic: 'integration', order: 10, isChallenge: true, focusStructureIds: ['dog-org-heart', 'dog-org-great-vessels', 'dog-org-trachea', 'dog-org-stomach', 'dog-skel-forepaw'], estimatedMinutes: 6 },

  // ================= ADVANCED (10) =================
  { id: 'dog-adv-axial-detail', speciesId: 'dog', system: 'skeleton', level: 'advanced', topic: 'skeleton', order: 1, focusStructureIds: ['dog-skel-atlas', 'dog-skel-axis', 'dog-skel-hyoid', 'dog-skel-vertebra-c7', 'dog-skel-vertebra-l1', 'dog-skel-sacrum'], estimatedMinutes: 7 },
  { id: 'dog-adv-appendicular-detail', speciesId: 'dog', system: 'skeleton', level: 'advanced', topic: 'skeleton', order: 2, focusStructureIds: ['dog-skel-humerus', 'dog-skel-radius', 'dog-skel-ulna', 'dog-skel-carpus', 'dog-skel-metacarpus', 'dog-skel-tarsus', 'dog-skel-fibula'], estimatedMinutes: 8 },
  { id: 'dog-adv-mastication-neck', speciesId: 'dog', system: 'muscles', level: 'advanced', topic: 'muscles', order: 3, focusStructureIds: ['dog-musc-masseter', 'dog-musc-temporalis', 'dog-musc-brachiocephalicus', 'dog-musc-sternocephalicus', 'dog-musc-serratus-ventralis'], estimatedMinutes: 7 },
  { id: 'dog-adv-pelvic-biomechanics', speciesId: 'dog', system: 'muscles', level: 'advanced', topic: 'muscles', order: 4, focusStructureIds: ['dog-musc-gluteus-medius', 'dog-musc-iliopsoas', 'dog-musc-quadriceps-femoris', 'dog-musc-biceps-femoris', 'dog-musc-gastrocnemius'], estimatedMinutes: 8 },
  { id: 'dog-adv-great-vessels', speciesId: 'dog', system: 'organs', level: 'advanced', topic: 'heart', order: 5, focusStructureIds: ['dog-org-heart', 'dog-org-aorta', 'dog-org-venae-cavae', 'dog-org-pulmonary-trunk', 'dog-org-pulmonary-veins'], estimatedMinutes: 8 },
  { id: 'dog-adv-ventilation-diaphragm', speciesId: 'dog', system: 'muscles', level: 'advanced', topic: 'respiratory', order: 6, focusStructureIds: ['dog-musc-diaphragm', 'dog-org-trachea', 'dog-org-lungs', 'dog-musc-obliquus-externus-abdominis'], estimatedMinutes: 7 },
  { id: 'dog-adv-digestive-gdv', speciesId: 'dog', system: 'organs', level: 'advanced', topic: 'digestive', order: 7, focusStructureIds: ['dog-org-esophagus', 'dog-org-stomach', 'dog-org-spleen', 'dog-org-pancreas', 'dog-org-small-intestine'], estimatedMinutes: 8 },
  { id: 'dog-adv-brain-mri', speciesId: 'dog', system: 'organs', level: 'advanced', topic: 'sensory', order: 8, focusStructureIds: ['dog-org-brain-cerebrum', 'dog-org-brain-cerebellum', 'dog-org-brain-brainstem', 'dog-org-thyroid'], estimatedMinutes: 7 },
  { id: 'dog-adv-urogenital-male', speciesId: 'dog', system: 'organs', level: 'advanced', topic: 'urinary', order: 9, focusStructureIds: ['dog-org-kidneys', 'dog-org-urinary-bladder', 'dog-org-prostate', 'dog-skel-os-penis'], estimatedMinutes: 6 },
  { id: 'dog-adv-comparative-synthesis', speciesId: 'dog', system: 'organs', level: 'advanced', topic: 'integration', order: 10, isChallenge: true, focusStructureIds: ['dog-org-aorta', 'dog-org-pulmonary-trunk', 'dog-org-brain-cerebrum', 'dog-skel-os-penis', 'dog-musc-diaphragm'], estimatedMinutes: 9 },
];

export const DOG_ADAPTIVE_QUIZZES: QuizQuestion[] = [
  // ================= BEGINNER (10) =================
  { id: 'dog-b-q1', speciesId: 'dog', level: 'beginner', type: 'identify-3d', topic: 'skeleton', difficulty: 1, targetStructureId: 'dog-skel-ribcage', focusSystem: 'skeleton', options: ['dog-skel-ribcage', 'dog-skel-pelvis', 'dog-skel-skull', 'dog-skel-limbs'], autoFocus: 'after-answer' },
  { id: 'dog-b-q2', speciesId: 'dog', level: 'beginner', type: 'identify-3d', topic: 'muscles', difficulty: 1, targetStructureId: 'dog-musc-hindlimb', focusSystem: 'muscles', options: ['dog-musc-hindlimb', 'dog-musc-forelimb', 'dog-musc-trunk-group', 'dog-skel-limbs'], autoFocus: 'after-answer' },
  { id: 'dog-b-q3', speciesId: 'dog', level: 'beginner', type: 'identify-3d', topic: 'heart', difficulty: 1, targetStructureId: 'dog-org-heart', focusSystem: 'organs', options: ['dog-org-heart', 'dog-org-lungs', 'dog-org-liver', 'dog-org-stomach'], autoFocus: 'after-answer' },
  { id: 'dog-b-q4', speciesId: 'dog', level: 'beginner', type: 'true-false', topic: 'heart', difficulty: 1, targetStructureId: 'dog-org-lungs', focusSystem: 'organs', correctBool: true, autoFocus: 'after-answer' },
  { id: 'dog-b-q5', speciesId: 'dog', level: 'beginner', type: 'multiple-choice', topic: 'body', difficulty: 2, targetStructureId: 'dog-skel-limbs', focusSystem: 'skeleton', optionKeys: ['digitigrade', 'unguligrade', 'plantigrade', 'aquatic'], correctKey: 'digitigrade', autoFocus: 'after-answer' },
  { id: 'dog-b-q6', speciesId: 'dog', level: 'beginner', type: 'match-pairs', topic: 'integration', difficulty: 2, targetStructureId: 'dog-org-heart', focusSystem: 'organs', pairKeys: ['heart', 'lungs', 'liver', 'brain'], autoFocus: 'on-load' },
  { id: 'dog-b-q7', speciesId: 'dog', level: 'beginner', type: 'sequence-order', topic: 'digestive', difficulty: 2, targetStructureId: 'dog-org-stomach', focusSystem: 'organs', sequenceKeys: ['mouth', 'stomach', 'intestines'], autoFocus: 'on-load' },
  { id: 'dog-b-q8', speciesId: 'dog', level: 'beginner', type: 'identify-3d', topic: 'sensory', difficulty: 2, targetStructureId: 'dog-org-brain', focusSystem: 'organs', options: ['dog-org-brain', 'dog-org-heart', 'dog-org-liver', 'dog-org-lungs'], autoFocus: 'after-answer' },
  { id: 'dog-b-q9', speciesId: 'dog', level: 'beginner', type: 'species-compare', topic: 'digestive', difficulty: 2, targetStructureId: 'dog-org-stomach', focusSystem: 'organs', optionKeys: ['singleSimple', 'fourChambers', 'noStomach', 'swimBladder'], correctKey: 'singleSimple', autoFocus: 'on-load' },
  { id: 'dog-b-q10', speciesId: 'dog', level: 'beginner', type: 'fill-term', topic: 'respiratory', difficulty: 2, targetStructureId: 'dog-org-lungs', focusSystem: 'organs', optionKeys: ['lungs', 'liver', 'stomach', 'pelvis'], correctKey: 'lungs', autoFocus: 'on-load' },

  // ================= INTERMEDIATE (10) =================
  { id: 'dog-i-q1', speciesId: 'dog', level: 'intermediate', type: 'identify-3d', topic: 'digestive', difficulty: 1, targetStructureId: 'dog-org-liver', focusSystem: 'organs', options: ['dog-org-liver', 'dog-org-stomach', 'dog-org-pancreas', 'dog-org-spleen'], autoFocus: 'after-answer' },
  { id: 'dog-i-q2', speciesId: 'dog', level: 'intermediate', type: 'identify-3d', topic: 'skeleton', difficulty: 1, targetStructureId: 'dog-skel-scapula', focusSystem: 'skeleton', options: ['dog-skel-scapula', 'dog-skel-pelvis', 'dog-skel-cervical', 'dog-skel-forelimb'], autoFocus: 'after-answer' },
  { id: 'dog-i-q3', speciesId: 'dog', level: 'intermediate', type: 'identify-3d', topic: 'muscles', difficulty: 2, targetStructureId: 'dog-musc-quadriceps-group', focusSystem: 'muscles', options: ['dog-musc-quadriceps-group', 'dog-musc-hamstrings', 'dog-musc-gluteal', 'dog-musc-crus'], autoFocus: 'after-answer' },
  { id: 'dog-i-q4', speciesId: 'dog', level: 'intermediate', type: 'multiple-choice', topic: 'digestive', difficulty: 2, targetStructureId: 'dog-org-pancreas', focusSystem: 'organs', optionKeys: ['enzymesInsulin', 'urineFilter', 'oxygenPump', 'bileStorageOnly'], correctKey: 'enzymesInsulin', autoFocus: 'on-load' },
  { id: 'dog-i-q5', speciesId: 'dog', level: 'intermediate', type: 'relationship', topic: 'heart', difficulty: 2, targetStructureId: 'dog-org-great-vessels', focusSystem: 'organs', optionKeys: ['heart', 'spleen', 'kidneys', 'tail'], correctKey: 'heart', autoFocus: 'on-load' },
  { id: 'dog-i-q6', speciesId: 'dog', level: 'intermediate', type: 'match-pairs', topic: 'digestive', difficulty: 2, targetStructureId: 'dog-org-small-intestine', focusSystem: 'organs', pairKeys: ['esophagus', 'stomach', 'smallIntestine', 'largeIntestine'], autoFocus: 'on-load' },
  { id: 'dog-i-q7', speciesId: 'dog', level: 'intermediate', type: 'fill-term', topic: 'respiratory', difficulty: 2, targetStructureId: 'dog-org-trachea', focusSystem: 'organs', optionKeys: ['trachea', 'esophagus', 'aorta', 'ulna'], correctKey: 'trachea', autoFocus: 'on-load' },
  { id: 'dog-i-q8', speciesId: 'dog', level: 'intermediate', type: 'species-compare', topic: 'body', difficulty: 2, targetStructureId: 'dog-skin-claws', focusSystem: 'skin', optionKeys: ['nonRetractile', 'fullyRetractile', 'singleHoof', 'splitHooves'], correctKey: 'nonRetractile', autoFocus: 'on-load' },
  { id: 'dog-i-q9', speciesId: 'dog', level: 'intermediate', type: 'scenario', topic: 'urinary', difficulty: 3, targetStructureId: 'dog-org-kidneys', focusSystem: 'organs', optionKeys: ['filtration', 'fermentation', 'hoofGrowth', 'buoyancy'], correctKey: 'filtration', autoFocus: 'on-load' },
  { id: 'dog-i-q10', speciesId: 'dog', level: 'intermediate', type: 'sequence-order', topic: 'respiratory', difficulty: 3, targetStructureId: 'dog-org-lungs', focusSystem: 'organs', sequenceKeys: ['nasal', 'trachea', 'bronchi', 'lungs'], autoFocus: 'on-load' },

  // ================= ADVANCED (10) =================
  { id: 'dog-a-q1', speciesId: 'dog', level: 'advanced', type: 'identify-3d', topic: 'skeleton', difficulty: 1, targetStructureId: 'dog-skel-atlas', focusSystem: 'skeleton', options: ['dog-skel-atlas', 'dog-skel-axis', 'dog-skel-hyoid', 'dog-skel-vertebra-c7'], autoFocus: 'after-answer' },
  { id: 'dog-a-q2', speciesId: 'dog', level: 'advanced', type: 'identify-3d', topic: 'respiratory', difficulty: 1, targetStructureId: 'dog-musc-diaphragm', focusSystem: 'muscles', options: ['dog-musc-diaphragm', 'dog-musc-latissimus-dorsi', 'dog-musc-rectus-abdominis', 'dog-musc-serratus-ventralis'], autoFocus: 'after-answer' },
  { id: 'dog-a-q3', speciesId: 'dog', level: 'advanced', type: 'identify-3d', topic: 'sensory', difficulty: 2, targetStructureId: 'dog-org-brain-cerebellum', focusSystem: 'organs', options: ['dog-org-brain-cerebellum', 'dog-org-brain-cerebrum', 'dog-org-brain-brainstem', 'dog-org-thyroid'], autoFocus: 'after-answer' },
  { id: 'dog-a-q4', speciesId: 'dog', level: 'advanced', type: 'identify-3d', topic: 'heart', difficulty: 2, targetStructureId: 'dog-org-aorta', focusSystem: 'organs', options: ['dog-org-aorta', 'dog-org-venae-cavae', 'dog-org-pulmonary-trunk', 'dog-org-pulmonary-veins'], autoFocus: 'after-answer' },
  { id: 'dog-a-q5', speciesId: 'dog', level: 'advanced', type: 'sequence-order', topic: 'heart', difficulty: 2, targetStructureId: 'dog-org-pulmonary-trunk', focusSystem: 'organs', sequenceKeys: ['venaeCavae', 'rightHeart', 'pulmonaryTrunk', 'lungs', 'pulmonaryVeins', 'aorta'], autoFocus: 'on-load' },
  { id: 'dog-a-q6', speciesId: 'dog', level: 'advanced', type: 'species-compare', topic: 'skeleton', difficulty: 2, targetStructureId: 'dog-skel-os-penis', focusSystem: 'skeleton', optionKeys: ['presentDog', 'presentHorse', 'presentCow', 'presentSalmon'], correctKey: 'presentDog', autoFocus: 'on-load' },
  { id: 'dog-a-q7', speciesId: 'dog', level: 'advanced', type: 'relationship', topic: 'urinary', difficulty: 2, targetStructureId: 'dog-org-prostate', focusSystem: 'organs', optionKeys: ['urethra', 'esophagus', 'trachea', 'scapulohumeral'], correctKey: 'urethra', autoFocus: 'on-load' },
  { id: 'dog-a-q8', speciesId: 'dog', level: 'advanced', type: 'scenario', topic: 'digestive', difficulty: 3, targetStructureId: 'dog-org-stomach', focusSystem: 'organs', optionKeys: ['gdv', 'lda', 'colicImpaction', 'gillHypoxia'], correctKey: 'gdv', autoFocus: 'on-load' },
  { id: 'dog-a-q9', speciesId: 'dog', level: 'advanced', type: 'short-answer', topic: 'heart', difficulty: 3, targetStructureId: 'dog-org-aorta', focusSystem: 'organs', acceptedAnswers: ['aort', 'أبهر', 'ابهر'], autoFocus: 'on-load' },
  { id: 'dog-a-q10', speciesId: 'dog', level: 'advanced', type: 'short-answer', topic: 'muscles', difficulty: 3, targetStructureId: 'dog-musc-diaphragm', focusSystem: 'muscles', acceptedAnswers: ['diaphragm', 'حجاب'], autoFocus: 'on-load' },
];
