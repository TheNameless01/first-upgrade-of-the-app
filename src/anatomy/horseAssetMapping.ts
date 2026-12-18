import type { AnatomicalSystemId, TissueKind } from '../types/anatomy';

export interface ResolvedHorseMeshInfo {
  structureId: string;
  system: AnatomicalSystemId;
  tissueKind: TissueKind;
  colorHex: string;
  vetAtlasPartId: string;
}

const SKELETAL_COLOR = '#F0E6D2';
const SKIN_COLOR = '#8A5A3C';
const HOOVES_COLOR = '#35312E';
const EYES_COLOR = '#2C241E';

const VISCERAL_COLOR_MAP: Record<string, string> = {
  brain_cerebrum: '#E0B9AF',
  brain_cerebellum: '#D1A499',
  brain_brainstem: '#C79B90',
  heart: '#94322B',
  'great-vessels': '#B8343A',
  lungs_L: '#E3A3A0',
  lungs_R: '#E3A3A0',
  trachea: '#E6D7C3',
  esophagus: '#C9806F',
  stomach: '#D58E7C',
  liver: '#6B2A21',
  pancreas: '#E5BE8A',
  spleen: '#6B2D46',
  'small-intestine': '#E2A28C',
  cecum: '#C89878',
  'large-colon': '#BE8465',
  'small-colon': '#CF9476',
  kidneys_L: '#7A3428',
  kidneys_R: '#7A3428',
  'urinary-bladder': '#E8C6A4',
  uterus: '#C97C86',
  ovaries_L: '#DE9CA5',
  ovaries_R: '#DE9CA5',
  thyroid: '#A3473B',
};

const MUSCLE_COLOR_MAP: [string, string][] = [
  ['biceps-brachii', '#B9533F'],
  ['biceps-femoris', '#A23D33'],
  ['brachialis', '#943229'],
  ['brachiocephalicus', '#A8402F'],
  ['check-ligaments', '#DDD4C3'],
  ['deltoideus', '#A13A30'],
  ['diaphragm', '#AE4A3E'],
  ['epaxial', '#963630'],
  ['extensor-carpi-radialis', '#B04538'],
  ['extensor-digitorum-communis', '#9C392F'],
  ['flexor-carpi-ulnaris', '#A84236'],
  ['flexor-digitorum-profundus-pelvic', '#9E3C34'],
  ['flexor-digitorum-profundus', '#A03F35'],
  ['flexor-digitorum-superficialis-pelvic', '#A5433A'],
  ['flexor-digitorum-superficialis-thoracic', '#A24036'],
  ['gastrocnemius', '#9D382E'],
  ['gluteus-medius', '#A13B31'],
  ['gluteus-superficialis', '#B6503F'],
  ['gracilis', '#B95646'],
  ['infraspinatus', '#973329'],
  ['interosseus-medius', '#E3DAC8'],
  ['latissimus-dorsi', '#B8584A'],
  ['masseter', '#B04A3A'],
  ['obliquus-externus-abdominis', '#B65649'],
  ['omotransversarius', '#9A372E'],
  ['pectorales', '#9E3A31'],
  ['peroneus-tertius', '#DBD2C1'],
  ['quadriceps-femoris', '#A6402F'],
  ['rectus-abdominis', '#9F3B32'],
  ['sartorius', '#BA5A48'],
  ['semimembranosus', '#95342B'],
  ['semitendinosus', '#B24A3D'],
  ['serratus-ventralis', '#A9473C'],
  ['sternocephalicus', '#A2392F'],
  ['supraspinatus', '#B44A3C'],
  ['temporalis', '#A3402F'],
  ['tensor-fasciae-latae', '#B85A47'],
  ['tibialis-cranialis', '#B1493B'],
  ['trapezius', '#B24B3E'],
  ['triceps-brachii', '#A9443A'],
];

const MUSCLE_PREFIX_TO_STRUCTURE: [string, string][] = [
  ['flexor-digitorum-superficialis-thoracic', 'horse-musc-flexor-digitorum-superficialis-thoracic'],
  ['flexor-digitorum-superficialis-pelvic', 'horse-musc-flexor-digitorum-superficialis-pelvic'],
  ['flexor-digitorum-profundus-pelvic', 'horse-musc-flexor-digitorum-profundus-pelvic'],
  ['flexor-digitorum-profundus', 'horse-musc-flexor-digitorum-profundus'],
  ['extensor-digitorum-communis', 'horse-musc-extensor-digitorum-communis'],
  ['obliquus-externus-abdominis', 'horse-musc-obliquus-externus-abdominis'],
  ['extensor-carpi-radialis', 'horse-musc-extensor-carpi-radialis'],
  ['flexor-carpi-ulnaris', 'horse-musc-flexor-carpi-ulnaris'],
  ['interosseus-medius', 'horse-musc-interosseus-medius'],
  ['check-ligaments', 'horse-musc-check-ligaments'],
  ['peroneus-tertius', 'horse-musc-peroneus-tertius'],
  ['gluteus-superficialis', 'horse-musc-gluteus-superficialis'],
  ['tensor-fasciae-latae', 'horse-musc-tensor-fasciae-latae'],
  ['quadriceps-femoris', 'horse-musc-quadriceps-femoris'],
  ['brachiocephalicus', 'horse-musc-brachiocephalicus'],
  ['sternocephalicus', 'horse-musc-sternocephalicus'],
  ['omotransversarius', 'horse-musc-omotransversarius'],
  ['serratus-ventralis', 'horse-musc-serratus-ventralis'],
  ['tibialis-cranialis', 'horse-musc-tibialis-cranialis'],
  ['latissimus-dorsi', 'horse-musc-latissimus-dorsi'],
  ['rectus-abdominis', 'horse-musc-rectus-abdominis'],
  ['semimembranosus', 'horse-musc-semimembranosus'],
  ['semitendinosus', 'horse-musc-semitendinosus'],
  ['gluteus-medius', 'horse-musc-gluteus-medius'],
  ['triceps-brachii', 'horse-musc-triceps-brachii'],
  ['biceps-brachii', 'horse-musc-biceps-brachii'],
  ['biceps-femoris', 'horse-musc-biceps-femoris'],
  ['gastrocnemius', 'horse-musc-gastrocnemius'],
  ['infraspinatus', 'horse-musc-infraspinatus'],
  ['supraspinatus', 'horse-musc-supraspinatus'],
  ['pectorales', 'horse-musc-pectorales'],
  ['temporalis', 'horse-musc-temporalis'],
  ['deltoideus', 'horse-musc-deltoideus'],
  ['brachialis', 'horse-musc-brachialis'],
  ['trapezius', 'horse-musc-trapezius'],
  ['diaphragm', 'horse-musc-diaphragm'],
  ['sartorius', 'horse-musc-sartorius'],
  ['masseter', 'horse-musc-masseter'],
  ['gracilis', 'horse-musc-gracilis'],
  ['epaxial', 'horse-musc-epaxial'],
];

function findMuscleMatch(key: string): { structureId: string; colorHex: string } | undefined {
  for (const [prefix, structureId] of MUSCLE_PREFIX_TO_STRUCTURE) {
    if (key === prefix || key.startsWith(`${prefix}_`) || key.startsWith(`${prefix}-`)) {
      const colorEntry = MUSCLE_COLOR_MAP.find(([p]) => p === prefix);
      return {
        structureId,
        colorHex: colorEntry ? colorEntry[1] : '#A9443A',
      };
    }
  }
  return undefined;
}

export function resolveHorseMeshInfo(meshName: string): ResolvedHorseMeshInfo | undefined {
  const clean = meshName.trim();

  if (clean.startsWith('horse_skeletal_')) {
    const part = clean.slice('horse_skeletal_'.length);
    let structureId = 'horse-skel-spine';

    if (part === 'skull') structureId = 'horse-skel-cranium';
    else if (part === 'mandible') structureId = 'horse-skel-mandible';
    else if (part === 'atlas') structureId = 'horse-skel-atlas';
    else if (part === 'axis') structureId = 'horse-skel-axis';
    else if (part.startsWith('vertebrae-cervical_')) structureId = 'horse-skel-cervical-lower';
    else if (part.startsWith('vertebrae-thoracic_')) structureId = 'horse-skel-thoracic';
    else if (part.startsWith('vertebrae-lumbar_')) structureId = 'horse-skel-lumbar';
    else if (part === 'sacrum') structureId = 'horse-skel-sacrum';
    else if (part.startsWith('vertebrae-caudal_')) structureId = 'horse-skel-caudal';
    else if (part === 'sternum') structureId = 'horse-skel-sternum';
    else if (part.startsWith('ribs_arch_')) structureId = 'horse-skel-ribs-false';
    else if (part.startsWith('ribs_')) {
      const numMatch = part.match(/^ribs_(\d+)_/);
      const n = numMatch ? Number(numMatch[1]) : 1;
      structureId = n <= 8 ? 'horse-skel-ribs-true' : 'horse-skel-ribs-false';
    } else if (part.startsWith('scapula_')) structureId = 'horse-skel-scapula';
    else if (part.startsWith('humerus_')) structureId = 'horse-skel-humerus';
    else if (part.startsWith('radius_')) structureId = 'horse-skel-radius';
    else if (part.startsWith('ulna_')) structureId = 'horse-skel-ulna';
    else if (part.startsWith('carpus_')) structureId = 'horse-skel-carpus';
    else if (part.startsWith('metacarpus_')) structureId = 'horse-skel-metacarpus';
    else if (part.startsWith('phalanges-thoracic_')) structureId = 'horse-skel-phalanges-thoracic';
    else if (part.startsWith('os-coxae_')) structureId = 'horse-skel-os-coxae';
    else if (part.startsWith('femur_')) structureId = 'horse-skel-femur';
    else if (part.startsWith('patella_')) structureId = 'horse-skel-patella';
    else if (part.startsWith('tibia_')) structureId = 'horse-skel-tibia';
    else if (part.startsWith('tarsus_')) structureId = 'horse-skel-tarsus';
    else if (part.startsWith('metatarsus_')) structureId = 'horse-skel-metatarsus';
    else if (part.startsWith('phalanges-pelvic_')) structureId = 'horse-skel-phalanges-pelvic';
    else return undefined;

    return {
      structureId,
      system: 'skeleton',
      tissueKind: 'bone',
      colorHex: SKELETAL_COLOR,
      vetAtlasPartId: part,
    };
  }

  if (clean.startsWith('horse_muscular_')) {
    const part = clean.slice('horse_muscular_'.length);
    const match = findMuscleMatch(part);
    if (!match) return undefined;
    return {
      structureId: match.structureId,
      system: 'muscles',
      tissueKind: 'muscle',
      colorHex: match.colorHex,
      vetAtlasPartId: part,
    };
  }

  if (clean.startsWith('horse_visceral_')) {
    const part = clean.slice('horse_visceral_'.length);
    const VISCERAL_TO_STRUCTURE: Record<string, string> = {
      brain_cerebrum: 'horse-org-brain-cerebrum',
      brain_cerebellum: 'horse-org-brain-cerebellum',
      brain_brainstem: 'horse-org-brain-brainstem',
      heart: 'horse-org-heart',
      'great-vessels': 'horse-org-great-vessels',
      lungs_L: 'horse-org-lungs',
      lungs_R: 'horse-org-lungs',
      trachea: 'horse-org-trachea',
      esophagus: 'horse-org-esophagus',
      stomach: 'horse-org-stomach',
      liver: 'horse-org-liver',
      pancreas: 'horse-org-pancreas',
      spleen: 'horse-org-spleen',
      'small-intestine': 'horse-org-small-intestine',
      cecum: 'horse-org-cecum',
      'large-colon': 'horse-org-large-colon',
      'small-colon': 'horse-org-small-colon',
      kidneys_L: 'horse-org-kidneys',
      kidneys_R: 'horse-org-kidneys',
      'urinary-bladder': 'horse-org-bladder',
      uterus: 'horse-org-uterus',
      ovaries_L: 'horse-org-ovaries',
      ovaries_R: 'horse-org-ovaries',
      thyroid: 'horse-org-thyroid',
    };
    const structureId = VISCERAL_TO_STRUCTURE[part];
    if (!structureId) return undefined;
    return {
      structureId,
      system: 'organs',
      tissueKind: 'organ',
      colorHex: VISCERAL_COLOR_MAP[part] ?? '#C9806F',
      vetAtlasPartId: part,
    };
  }

  if (clean.startsWith('horse_integumentary_')) {
    const part = clean.slice('horse_integumentary_'.length);
    if (part === 'skin') {
      return {
        structureId: 'horse-skin-body',
        system: 'skin',
        tissueKind: 'skin',
        colorHex: SKIN_COLOR,
        vetAtlasPartId: part,
      };
    }
    if (part.startsWith('hooves_')) {
      return {
        structureId: 'horse-skin-hooves',
        system: 'skin',
        tissueKind: 'bone',
        colorHex: HOOVES_COLOR,
        vetAtlasPartId: part,
      };
    }
    if (part.startsWith('eyes_')) {
      return {
        structureId: 'horse-skin-eyes',
        system: 'skin',
        tissueKind: 'organ',
        colorHex: EYES_COLOR,
        vetAtlasPartId: part,
      };
    }
  }

  return undefined;
}
