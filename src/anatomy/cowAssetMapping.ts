import type { AnatomicalSystemId, TissueKind } from '../types/anatomy';

export interface ResolvedCowMeshInfo {
  structureId: string;
  system: AnatomicalSystemId;
  tissueKind: TissueKind;
  colorHex: string;
  vetAtlasPartId: string;
}

const SKELETAL_COLOR = '#F0E6D2';
const SKIN_COLOR = '#D6C8B8';
const UDDER_COLOR = '#E4B8B4';
const HORNS_COLOR = '#6E6254';
const HOOVES_COLOR = '#3F3934';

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
  rumen: '#C89878',
  reticulum: '#D5A982',
  omasum: '#BE8465',
  abomasum: '#D58478',
  liver: '#6B2A21',
  pancreas: '#E5BE8A',
  'small-intestine': '#E2A28C',
  'large-intestine': '#CF9476',
  spleen: '#6B2D46',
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
  ['deltoideus', '#A13A30'],
  ['diaphragm', '#AE4A3E'],
  ['epaxial', '#963630'],
  ['extensor-carpi-radialis', '#B04538'],
  ['extensor-digitorum-communis', '#9C392F'],
  ['flexor-carpi-ulnaris', '#A84236'],
  ['flexor-digitorum-superficialis-pelvic', '#A5433A'],
  ['gastrocnemius', '#9D382E'],
  ['gluteus-medius', '#A13B31'],
  ['gluteus-superficialis', '#B6503F'],
  ['gracilis', '#B95646'],
  ['infraspinatus', '#973329'],
  ['latissimus-dorsi', '#B8584A'],
  ['masseter', '#B04A3A'],
  ['obliquus-externus-abdominis', '#B65649'],
  ['omotransversarius', '#9A372E'],
  ['pectorales', '#9E3A31'],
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
  ['flexor-digitorum-superficialis-pelvic', 'cow-musc-flexor-digitorum-superficialis-pelvic'],
  ['extensor-digitorum-communis', 'cow-musc-extensor-digitorum-communis'],
  ['obliquus-externus-abdominis', 'cow-musc-obliquus-externus-abdominis'],
  ['extensor-carpi-radialis', 'cow-musc-extensor-carpi-radialis'],
  ['flexor-carpi-ulnaris', 'cow-musc-flexor-carpi-ulnaris'],
  ['gluteus-superficialis', 'cow-musc-gluteus-superficialis'],
  ['tensor-fasciae-latae', 'cow-musc-tensor-fasciae-latae'],
  ['quadriceps-femoris', 'cow-musc-quadriceps-femoris'],
  ['brachiocephalicus', 'cow-musc-brachiocephalicus'],
  ['sternocephalicus', 'cow-musc-sternocephalicus'],
  ['omotransversarius', 'cow-musc-omotransversarius'],
  ['serratus-ventralis', 'cow-musc-serratus-ventralis'],
  ['tibialis-cranialis', 'cow-musc-tibialis-cranialis'],
  ['latissimus-dorsi', 'cow-musc-latissimus-dorsi'],
  ['rectus-abdominis', 'cow-musc-rectus-abdominis'],
  ['semimembranosus', 'cow-musc-semimembranosus'],
  ['semitendinosus', 'cow-musc-semitendinosus'],
  ['gluteus-medius', 'cow-musc-gluteus-medius'],
  ['triceps-brachii', 'cow-musc-triceps-brachii'],
  ['biceps-brachii', 'cow-musc-biceps-brachii'],
  ['biceps-femoris', 'cow-musc-biceps-femoris'],
  ['gastrocnemius', 'cow-musc-gastrocnemius'],
  ['infraspinatus', 'cow-musc-infraspinatus'],
  ['supraspinatus', 'cow-musc-supraspinatus'],
  ['pectorales', 'cow-musc-pectorales'],
  ['temporalis', 'cow-musc-temporalis'],
  ['deltoideus', 'cow-musc-deltoideus'],
  ['brachialis', 'cow-musc-brachialis'],
  ['trapezius', 'cow-musc-trapezius'],
  ['diaphragm', 'cow-musc-diaphragm'],
  ['sartorius', 'cow-musc-sartorius'],
  ['masseter', 'cow-musc-masseter'],
  ['gracilis', 'cow-musc-gracilis'],
  ['epaxial', 'cow-musc-epaxial'],
];

function findMuscleMatch(key: string): { structureId: string; colorHex: string } | null {
  for (const [prefix, structureId] of MUSCLE_PREFIX_TO_STRUCTURE) {
    if (key === prefix || key.startsWith(`${prefix}_`) || key.startsWith(`${prefix}-`)) {
      const colorEntry = MUSCLE_COLOR_MAP.find(([p]) => p === prefix);
      return {
        structureId,
        colorHex: colorEntry ? colorEntry[1] : '#A9443A',
      };
    }
  }
  return null;
}

export function resolveCowMeshInfo(meshName: string): ResolvedCowMeshInfo | undefined {
  const clean = meshName.trim();

  if (clean.startsWith('cow_skeletal_')) {
    const part = clean.slice('cow_skeletal_'.length);
    let structureId = 'cow-skel-spine';

    if (part === 'skull') structureId = 'cow-skel-cranium';
    else if (part === 'mandible') structureId = 'cow-skel-mandible';
    else if (part === 'atlas') structureId = 'cow-skel-atlas';
    else if (part === 'axis') structureId = 'cow-skel-axis';
    else if (part.startsWith('vertebrae-cervical_')) structureId = 'cow-skel-cervical-lower';
    else if (part.startsWith('vertebrae-thoracic_')) structureId = 'cow-skel-thoracic';
    else if (part.startsWith('vertebrae-lumbar_')) structureId = 'cow-skel-lumbar';
    else if (part === 'sacrum') structureId = 'cow-skel-sacrum';
    else if (part.startsWith('vertebrae-caudal_')) structureId = 'cow-skel-caudal';
    else if (part === 'sternum') structureId = 'cow-skel-sternum';
    else if (part.startsWith('ribs_')) {
      const numMatch = part.match(/^ribs_(\d+)_/);
      const n = numMatch ? Number(numMatch[1]) : 1;
      structureId = n <= 7 ? 'cow-skel-ribs-true' : 'cow-skel-ribs-false';
    } else if (part.startsWith('scapula_')) structureId = 'cow-skel-scapula';
    else if (part.startsWith('humerus_')) structureId = 'cow-skel-humerus';
    else if (part.startsWith('radius_')) structureId = 'cow-skel-radius';
    else if (part.startsWith('ulna_')) structureId = 'cow-skel-ulna';
    else if (part.startsWith('carpus_')) structureId = 'cow-skel-carpus';
    else if (part.startsWith('metacarpus_')) structureId = 'cow-skel-metacarpus';
    else if (part.startsWith('phalanges-thoracic_')) structureId = 'cow-skel-phalanges-thoracic';
    else if (part.startsWith('os-coxae_')) structureId = 'cow-skel-os-coxae';
    else if (part.startsWith('femur_')) structureId = 'cow-skel-femur';
    else if (part.startsWith('patella_')) structureId = 'cow-skel-patella';
    else if (part.startsWith('tibia_')) structureId = 'cow-skel-tibia';
    else if (part.startsWith('tarsus_')) structureId = 'cow-skel-tarsus';
    else if (part.startsWith('metatarsus_')) structureId = 'cow-skel-metatarsus';
    else if (part.startsWith('phalanges-pelvic_')) structureId = 'cow-skel-phalanges-pelvic';
    else return undefined;

    return {
      structureId,
      system: 'skeleton',
      tissueKind: 'bone',
      colorHex: SKELETAL_COLOR,
      vetAtlasPartId: part,
    };
  }

  if (clean.startsWith('cow_muscular_')) {
    const part = clean.slice('cow_muscular_'.length);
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

  if (clean.startsWith('cow_visceral_')) {
    const part = clean.slice('cow_visceral_'.length);
    const VISCERAL_TO_STRUCTURE: Record<string, string> = {
      brain_cerebrum: 'cow-org-brain-cerebrum',
      brain_cerebellum: 'cow-org-brain-cerebellum',
      brain_brainstem: 'cow-org-brain-brainstem',
      heart: 'cow-org-heart',
      'great-vessels': 'cow-org-great-vessels',
      lungs_L: 'cow-org-lungs',
      lungs_R: 'cow-org-lungs',
      trachea: 'cow-org-trachea',
      esophagus: 'cow-org-esophagus',
      rumen: 'cow-org-rumen',
      reticulum: 'cow-org-reticulum',
      omasum: 'cow-org-omasum',
      abomasum: 'cow-org-abomasum',
      liver: 'cow-org-liver',
      pancreas: 'cow-org-pancreas',
      'small-intestine': 'cow-org-small-intestine',
      'large-intestine': 'cow-org-large-intestine',
      spleen: 'cow-org-spleen',
      kidneys_L: 'cow-org-kidneys',
      kidneys_R: 'cow-org-kidneys',
      'urinary-bladder': 'cow-org-bladder',
      uterus: 'cow-org-uterus',
      ovaries_L: 'cow-org-ovaries',
      ovaries_R: 'cow-org-ovaries',
      thyroid: 'cow-org-thyroid',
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

  if (clean.startsWith('cow_integumentary_')) {
    const part = clean.slice('cow_integumentary_'.length);
    if (part === 'skin') {
      return {
        structureId: 'cow-skin-body',
        system: 'skin',
        tissueKind: 'skin',
        colorHex: SKIN_COLOR,
        vetAtlasPartId: part,
      };
    }
    if (part === 'udder') {
      return {
        structureId: 'cow-skin-udder',
        system: 'skin',
        tissueKind: 'skin',
        colorHex: UDDER_COLOR,
        vetAtlasPartId: part,
      };
    }
    if (part.startsWith('horns_')) {
      return {
        structureId: 'cow-skin-horns',
        system: 'skin',
        tissueKind: 'bone',
        colorHex: HORNS_COLOR,
        vetAtlasPartId: part,
      };
    }
    if (part.startsWith('hooves_')) {
      return {
        structureId: 'cow-skin-hooves',
        system: 'skin',
        tissueKind: 'bone',
        colorHex: HOOVES_COLOR,
        vetAtlasPartId: part,
      };
    }
  }

  return undefined;
}
