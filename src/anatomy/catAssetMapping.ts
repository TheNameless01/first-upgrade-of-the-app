import type { AnatomicalSystemId, TissueKind } from '../types/anatomy';

export interface ResolvedCatMeshInfo {
  structureId: string;
  system: AnatomicalSystemId;
  tissueKind: TissueKind;
  colorHex: string;
  vetAtlasPartId: string;
}

const SKELETAL_COLOR = '#F0E6D2';
const SKIN_COLOR = '#BFA38A';
const CLAWS_COLOR = '#DCD3C8';
const EYES_COLOR = '#C6D4B8';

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
  'small-intestine': '#E2A28C',
  'large-intestine': '#CF9476',
  spleen: '#6B2D46',
  kidneys_L: '#7A3428',
  kidneys_R: '#7A3428',
  'urinary-bladder': '#E8C6A4',
  prostate: '#C68A7B',
  thyroid_L: '#A3473B',
  thyroid_R: '#A3473B',
};

const MUSCLE_COLOR_MAP: [string, string][] = [
  ['adductor', '#A44536'],
  ['anconeus', '#9C3B31'],
  ['biceps-brachii', '#B9533F'],
  ['biceps-femoris', '#A23D33'],
  ['brachialis', '#943229'],
  ['brachiocephalicus', '#A8402F'],
  ['brachioradialis', '#B34D3C'],
  ['caudofemoralis', '#AD4437'],
  ['deltoideus', '#A13A30'],
  ['diaphragm', '#AE4A3E'],
  ['digastricus', '#A74335'],
  ['epaxial', '#963630'],
  ['extensor-carpi-radialis', '#B04538'],
  ['extensor-carpi-ulnaris', '#A53E33'],
  ['extensor-digitorum-communis', '#9C392F'],
  ['extensor-digitorum-lateralis', '#AA4739'],
  ['extensor-digitorum-longus', '#B44C3E'],
  ['fibularis-brevis', '#9E3E33'],
  ['fibularis-longus', '#B0493B'],
  ['flexor-carpi-radialis', '#AB4639'],
  ['flexor-carpi-ulnaris', '#A84236'],
  ['flexor-digitorum-superficialis-pelvic', '#A5433A'],
  ['flexor-digitorum-superficialis-thoracic', '#9F3C32'],
  ['gastrocnemius', '#9D382E'],
  ['gluteus-medius', '#A13B31'],
  ['gluteus-superficialis', '#B6503F'],
  ['gracilis', '#B95646'],
  ['infraspinatus', '#973329'],
  ['latissimus-dorsi', '#B8584A'],
  ['masseter', '#B04A3A'],
  ['mylohyoideus', '#AC493B'],
  ['obliquus-capitis-caudalis', '#9C382E'],
  ['obliquus-capitis-cranialis', '#A43E34'],
  ['obliquus-externus-abdominis', '#B65649'],
  ['obliquus-internus-abdominis', '#A3483C'],
  ['omotransversarius', '#9A372E'],
  ['pectorales', '#9E3A31'],
  ['pronator-teres', '#AE473A'],
  ['quadriceps-femoris', '#A6402F'],
  ['rectus-abdominis', '#9F3B32'],
  ['rectus-capitis-dorsalis', '#A13D32'],
  ['rhomboideus', '#A84136'],
  ['sacrocaudales', '#9A3931'],
  ['sartorius', '#BA5A48'],
  ['semimembranosus', '#95342B'],
  ['semitendinosus', '#B24A3D'],
  ['serratus-ventralis', '#A9473C'],
  ['soleus', '#9B3A30'],
  ['sternocephalicus', '#A2392F'],
  ['sternohyoideus', '#A94338'],
  ['supraspinatus', '#B44A3C'],
  ['temporalis', '#A3402F'],
  ['tensor-fasciae-latae', '#B85A47'],
  ['teres-major', '#9E3C32'],
  ['tibialis-cranialis', '#B1493B'],
  ['trapezius', '#B24B3E'],
  ['triceps-brachii', '#A9443A'],
];

function stripSideAndSubpart(raw: string): string {
  return raw.replace(/_(L|R)$/, '').replace(/_/g, '-');
}

const MUSCLE_PREFIX_TO_STRUCTURE: [string, string][] = [
  ['flexor-digitorum-superficialis-thoracic', 'cat-musc-flexor-digitorum-superficialis-thoracic'],
  ['flexor-digitorum-superficialis-pelvic', 'cat-musc-flexor-digitorum-superficialis-pelvic'],
  ['extensor-digitorum-communis', 'cat-musc-extensor-digitorum-communis'],
  ['extensor-digitorum-lateralis', 'cat-musc-extensor-digitorum-lateralis'],
  ['extensor-digitorum-longus', 'cat-musc-extensor-digitorum-longus'],
  ['obliquus-externus-abdominis', 'cat-musc-obliquus-externus-abdominis'],
  ['obliquus-internus-abdominis', 'cat-musc-obliquus-internus-abdominis'],
  ['obliquus-capitis-cranialis', 'cat-musc-obliquus-capitis-cranialis'],
  ['obliquus-capitis-caudalis', 'cat-musc-obliquus-capitis-caudalis'],
  ['extensor-carpi-radialis', 'cat-musc-extensor-carpi-radialis'],
  ['extensor-carpi-ulnaris', 'cat-musc-extensor-carpi-ulnaris'],
  ['flexor-carpi-radialis', 'cat-musc-flexor-carpi-radialis'],
  ['flexor-carpi-ulnaris', 'cat-musc-flexor-carpi-ulnaris'],
  ['rectus-capitis-dorsalis', 'cat-musc-rectus-capitis-dorsalis'],
  ['gluteus-superficialis', 'cat-musc-gluteus-superficialis'],
  ['tensor-fasciae-latae', 'cat-musc-tensor-fasciae-latae'],
  ['quadriceps-femoris', 'cat-musc-quadriceps-femoris'],
  ['brachiocephalicus', 'cat-musc-brachiocephalicus'],
  ['sternocephalicus', 'cat-musc-sternocephalicus'],
  ['omotransversarius', 'cat-musc-omotransversarius'],
  ['serratus-ventralis', 'cat-musc-serratus-ventralis'],
  ['tibialis-cranialis', 'cat-musc-tibialis-cranialis'],
  ['brachioradialis', 'cat-musc-brachioradialis'],
  ['fibularis-brevis', 'cat-musc-fibularis-brevis'],
  ['fibularis-longus', 'cat-musc-fibularis-longus'],
  ['latissimus-dorsi', 'cat-musc-latissimus-dorsi'],
  ['rectus-abdominis', 'cat-musc-rectus-abdominis'],
  ['semimembranosus', 'cat-musc-semimembranosus'],
  ['semitendinosus', 'cat-musc-semitendinosus'],
  ['caudofemoralis', 'cat-musc-caudofemoralis'],
  ['gluteus-medius', 'cat-musc-gluteus-medius'],
  ['pronator-teres', 'cat-musc-pronator-teres'],
  ['sternohyoideus', 'cat-musc-sternohyoideus'],
  ['triceps-brachii', 'cat-musc-triceps-brachii'],
  ['biceps-brachii', 'cat-musc-biceps-brachii'],
  ['biceps-femoris', 'cat-musc-biceps-femoris'],
  ['gastrocnemius', 'cat-musc-gastrocnemius'],
  ['infraspinatus', 'cat-musc-infraspinatus'],
  ['supraspinatus', 'cat-musc-supraspinatus'],
  ['sacrocaudales', 'cat-musc-sacrocaudales'],
  ['mylohyoideus', 'cat-musc-mylohyoideus'],
  ['digastricus', 'cat-musc-digastricus'],
  ['rhomboideus', 'cat-musc-rhomboideus'],
  ['teres-major', 'cat-musc-teres-major'],
  ['pectorales', 'cat-musc-pectorales'],
  ['temporalis', 'cat-musc-temporalis'],
  ['deltoideus', 'cat-musc-deltoideus'],
  ['brachialis', 'cat-musc-brachialis'],
  ['trapezius', 'cat-musc-trapezius'],
  ['diaphragm', 'cat-musc-diaphragm'],
  ['anconeus', 'cat-musc-anconeus'],
  ['adductor', 'cat-musc-adductor'],
  ['gracilis', 'cat-musc-gracilis'],
  ['masseter', 'cat-musc-masseter'],
  ['sartorius', 'cat-musc-sartorius'],
  ['epaxial', 'cat-musc-epaxial'],
  ['soleus', 'cat-musc-soleus'],
];

/**
 * Resolves every GLB mesh name from public/models/cat/*.glb (269 meshes total)
 * to its finest anatomical leaf structure ID in catHierarchy.ts.
 * AnatomyViewerEngine dynamically rolls leaf IDs up to Beginner/Intermediate groups.
 */
export function resolveCatMeshInfo(meshName: string): ResolvedCatMeshInfo {
  if (meshName.startsWith('cat_skeletal_')) {
    const sub = meshName.slice('cat_skeletal_'.length);
    let structureId = 'cat-skel-vertebrae-thoracic';

    if (sub === 'skull') structureId = 'cat-skel-cranium';
    else if (sub === 'mandible') structureId = 'cat-skel-mandible';
    else if (sub === 'hyoid') structureId = 'cat-skel-hyoid';
    else if (sub === 'atlas') structureId = 'cat-skel-atlas';
    else if (sub === 'axis') structureId = 'cat-skel-axis';
    else if (sub.startsWith('vertebrae-cervical')) structureId = 'cat-skel-vertebrae-cervical';
    else if (sub.startsWith('vertebrae-thoracic')) structureId = 'cat-skel-vertebrae-thoracic';
    else if (sub.startsWith('vertebrae-lumbar')) structureId = 'cat-skel-vertebrae-lumbar';
    else if (sub === 'sacrum') structureId = 'cat-skel-sacrum';
    else if (sub.startsWith('vertebrae-caudal')) structureId = 'cat-skel-tail';
    else if (sub.startsWith('ribs')) structureId = 'cat-skel-ribs';
    else if (sub.startsWith('sternum')) structureId = 'cat-skel-sternum';
    else if (sub.startsWith('clavicle')) structureId = 'cat-skel-clavicle';
    else if (sub.startsWith('scapula')) structureId = 'cat-skel-scapula';
    else if (sub.startsWith('humerus')) structureId = 'cat-skel-humerus';
    else if (sub.startsWith('radius')) structureId = 'cat-skel-radius';
    else if (sub.startsWith('ulna')) structureId = 'cat-skel-ulna';
    else if (sub.startsWith('carpus')) structureId = 'cat-skel-carpus';
    else if (sub.startsWith('metacarpus')) structureId = 'cat-skel-metacarpus';
    else if (sub.startsWith('phalanges-thoracic')) structureId = 'cat-skel-phalanges-thoracic';
    else if (sub.startsWith('os-coxae')) structureId = 'cat-skel-os-coxae';
    else if (sub.startsWith('femur')) structureId = 'cat-skel-femur';
    else if (sub.startsWith('patella')) structureId = 'cat-skel-patella';
    else if (sub.startsWith('tibia')) structureId = 'cat-skel-tibia';
    else if (sub.startsWith('fibula')) structureId = 'cat-skel-fibula';
    else if (sub.startsWith('tarsus')) structureId = 'cat-skel-tarsus';
    else if (sub.startsWith('metatarsus')) structureId = 'cat-skel-metatarsus';
    else if (sub.startsWith('phalanges-pelvic')) structureId = 'cat-skel-phalanges-pelvic';

    return {
      structureId,
      system: 'skeleton',
      tissueKind: 'bone',
      colorHex: SKELETAL_COLOR,
      vetAtlasPartId: `cat.skeletal.${stripSideAndSubpart(sub)}`,
    };
  }

  if (meshName.startsWith('cat_muscular_')) {
    const sub = meshName.slice('cat_muscular_'.length);
    const colorEntry = MUSCLE_COLOR_MAP.find(([prefix]) => sub.startsWith(prefix));
    const colorHex = colorEntry ? colorEntry[1] : '#A3433A';
    const match = MUSCLE_PREFIX_TO_STRUCTURE.find(([prefix]) => sub.startsWith(prefix));
    const structureId = match ? match[1] : 'cat-musc-epaxial';

    return {
      structureId,
      system: 'muscles',
      tissueKind: 'muscle',
      colorHex,
      vetAtlasPartId: `cat.muscular.${stripSideAndSubpart(sub)}`,
    };
  }

  if (meshName.startsWith('cat_visceral_')) {
    const sub = meshName.slice('cat_visceral_'.length);
    const colorHex = VISCERAL_COLOR_MAP[sub] ?? '#C27D72';
    let structureId = 'cat-org-small-intestine';

    if (sub === 'brain_cerebrum') structureId = 'cat-org-brain-cerebrum';
    else if (sub === 'brain_cerebellum') structureId = 'cat-org-brain-cerebellum';
    else if (sub === 'brain_brainstem') structureId = 'cat-org-brain-brainstem';
    else if (sub.startsWith('lungs_')) structureId = 'cat-org-lungs';
    else if (sub === 'trachea') structureId = 'cat-org-trachea';
    else if (sub.startsWith('thyroid_')) structureId = 'cat-org-thyroid';
    else if (sub === 'heart') structureId = 'cat-org-heart';
    else if (sub === 'great-vessels') structureId = 'cat-org-great-vessels';
    else if (sub === 'liver') structureId = 'cat-org-liver';
    else if (sub === 'esophagus') structureId = 'cat-org-esophagus';
    else if (sub === 'stomach') structureId = 'cat-org-stomach';
    else if (sub === 'pancreas') structureId = 'cat-org-pancreas';
    else if (sub === 'spleen') structureId = 'cat-org-spleen';
    else if (sub === 'small-intestine') structureId = 'cat-org-small-intestine';
    else if (sub === 'large-intestine') structureId = 'cat-org-large-intestine';
    else if (sub.startsWith('kidneys_')) structureId = 'cat-org-kidneys';
    else if (sub === 'urinary-bladder') structureId = 'cat-org-urinary-bladder';
    else if (sub === 'prostate') structureId = 'cat-org-prostate';

    return {
      structureId,
      system: 'organs',
      tissueKind: 'organ',
      colorHex,
      vetAtlasPartId: `cat.visceral.${stripSideAndSubpart(sub)}`,
    };
  }

  if (meshName.startsWith('cat_integumentary_')) {
    const sub = meshName.slice('cat_integumentary_'.length);
    if (sub.startsWith('eyes')) {
      return {
        structureId: 'cat-skin-eyes',
        system: 'skin',
        tissueKind: 'skin',
        colorHex: EYES_COLOR,
        vetAtlasPartId: 'cat.integumentary.eyes',
      };
    }
    if (sub.startsWith('claws')) {
      return {
        structureId: 'cat-skin-claws',
        system: 'skin',
        tissueKind: 'bone',
        colorHex: CLAWS_COLOR,
        vetAtlasPartId: 'cat.integumentary.claws',
      };
    }
    return {
      structureId: 'cat-skin-torso',
      system: 'skin',
      tissueKind: 'skin',
      colorHex: SKIN_COLOR,
      vetAtlasPartId: 'cat.integumentary.skin',
    };
  }

  return {
    structureId: 'cat-skin-torso',
    system: 'skin',
    tissueKind: 'skin',
    colorHex: SKIN_COLOR,
    vetAtlasPartId: meshName,
  };
}
