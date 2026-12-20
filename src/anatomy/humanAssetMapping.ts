import type {
  AnatomicalSystemId,
  HumanSubSystemId,
  HumanVariant,
  TissueKind,
} from '../types/anatomy';
import type { ResolvedMeshMeta } from '../viewer/glbLoader';
import { resolveHumanZaEntry } from './humanZaCatalog';

export interface ResolvedHumanMeshMeta extends ResolvedMeshMeta {
  subSystem?: HumanSubSystemId;
  sexVariant?: HumanVariant;
  surfaceVariant?: 'default' | 'wet-organ';
}

function classifyColorAndTissue(
  rawName: string,
  subSystem: HumanSubSystemId,
  vesselPolarity?: 'arterial' | 'venous' | 'mixed',
): { tissueKind: TissueKind; colorHex: string; surfaceVariant?: 'default' | 'wet-organ' } {
  const lower = rawName.toLowerCase();

  switch (subSystem) {
    case 'skeletal': {
      if (lower.includes('tooth') || lower.includes('incisor') || lower.includes('canine') || lower.includes('molar') || lower.includes('premolar')) {
        return { tissueKind: 'bone', colorHex: '#F5F2E6' };
      }
      if (lower.includes('cartilage') || lower.includes('costal')) {
        return { tissueKind: 'bone', colorHex: '#C9D4DE' };
      }
      return { tissueKind: 'bone', colorHex: '#EFE5D0' };
    }
    case 'joints': {
      if (lower.includes('meniscus') || lower.includes('disc') || lower.includes('disk') || lower.includes('labrum')) {
        return { tissueKind: 'bone', colorHex: '#B4C8D6' };
      }
      return { tissueKind: 'bone', colorHex: '#C8D1D9' };
    }
    case 'muscular': {
      if (
        lower.includes('fascia') ||
        lower.includes('aponeurosis') ||
        lower.includes('retinaculum') ||
        lower.includes('tendon') ||
        lower.includes('sheath') ||
        lower.includes('linea alba') ||
        lower.includes('bursa') ||
        lower.includes('ligament')
      ) {
        return { tissueKind: 'bone', colorHex: '#D8C7B8' };
      }
      return { tissueKind: 'muscle', colorHex: '#9E3E36' };
    }
    case 'cardiovascular': {
      if (lower.includes('valve') || lower.includes('cusp') || lower.includes('chordae')) {
        return { tissueKind: 'organ', colorHex: '#E8D8C8', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('pericard')) {
        return { tissueKind: 'organ', colorHex: '#D8C5B8', surfaceVariant: 'wet-organ' };
      }
      if (
        lower.includes('ventricle') ||
        lower.includes('atrium') ||
        lower.includes('heart') ||
        lower.includes('myocard') ||
        lower.includes('auricle') ||
        lower.includes('papillary') ||
        lower.includes('septum') ||
        lower.includes('sinus node')
      ) {
        if (vesselPolarity === 'venous' || lower.includes('right atrium') || lower.includes('right ventricle')) {
          return { tissueKind: 'organ', colorHex: '#7A2F3D', surfaceVariant: 'wet-organ' };
        }
        return { tissueKind: 'organ', colorHex: '#9D2F2A', surfaceVariant: 'wet-organ' };
      }
      if (vesselPolarity === 'venous' || lower.includes('vein') || lower.includes('vena') || lower.includes('sinus')) {
        return { tissueKind: 'organ', colorHex: '#2E4D91', surfaceVariant: 'wet-organ' };
      }
      if (vesselPolarity === 'arterial' || lower.includes('arter') || lower.includes('aorta') || lower.includes('trunk')) {
        return { tissueKind: 'organ', colorHex: '#C62B23', surfaceVariant: 'wet-organ' };
      }
      return { tissueKind: 'organ', colorHex: '#B3352D', surfaceVariant: 'wet-organ' };
    }
    case 'lymphatic': {
      if (lower.includes('spleen') || lower.includes('splen')) {
        return { tissueKind: 'organ', colorHex: '#6B2D46', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('tonsil')) {
        return { tissueKind: 'organ', colorHex: '#C47E83', surfaceVariant: 'wet-organ' };
      }
      return { tissueKind: 'organ', colorHex: '#7FA36A', surfaceVariant: 'wet-organ' };
    }
    case 'nervous': {
      if (lower.includes('dura') || lower.includes('arachnoid') || lower.includes('falx') || lower.includes('tentorium') || lower.includes('mening')) {
        return { tissueKind: 'bone', colorHex: '#C9C4BD' };
      }
      if (lower.includes('cerebell')) {
        return { tissueKind: 'organ', colorHex: '#CE9B8E', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('pons') || lower.includes('medulla') || lower.includes('midbrain') || lower.includes('brainstem') || lower.includes('thalam') || lower.includes('hippocamp')) {
        return { tissueKind: 'organ', colorHex: '#C7A395', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('nerve') || lower.includes('plexus') || lower.includes('ganglion') || lower.includes('ramus') || lower.includes('root') || lower.includes('spinal cord') || lower.includes('tract')) {
        return { tissueKind: 'organ', colorHex: '#E6C969' };
      }
      return { tissueKind: 'organ', colorHex: '#DFB1A5', surfaceVariant: 'wet-organ' };
    }
    case 'sensory': {
      if (lower.includes('sclera') || lower.includes('cornea') || lower.includes('lens') || lower.includes('vitreous')) {
        return { tissueKind: 'organ', colorHex: '#EEF2F5' };
      }
      if (lower.includes('iris') || lower.includes('pupil')) {
        return { tissueKind: 'organ', colorHex: '#4E6B7A' };
      }
      if (lower.includes('cochlea') || lower.includes('semicircular') || lower.includes('vestibul') || lower.includes('malleus') || lower.includes('incus') || lower.includes('stapes') || lower.includes('tympan') || lower.includes('auricle') || lower.includes('ear')) {
        return { tissueKind: 'organ', colorHex: '#E2BA8F' };
      }
      if (lower.includes('optic') || lower.includes('retina') || lower.includes('olfactory')) {
        return { tissueKind: 'organ', colorHex: '#D6C36A' };
      }
      return { tissueKind: 'organ', colorHex: '#DCE2E8' };
    }
    case 'respiratory': {
      if (lower.includes('trachea') || lower.includes('bronch') || lower.includes('laryn') || lower.includes('cartilage') || lower.includes('epiglott')) {
        return { tissueKind: 'bone', colorHex: '#CBD5DC' };
      }
      if (lower.includes('pleur')) {
        return { tissueKind: 'organ', colorHex: '#D7A7B2', surfaceVariant: 'wet-organ' };
      }
      return { tissueKind: 'organ', colorHex: '#DF9E9B', surfaceVariant: 'wet-organ' };
    }
    case 'digestive': {
      if (lower.includes('liver') || lower.includes('hepat')) {
        return { tissueKind: 'organ', colorHex: '#6B2A21', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('gallbladder') || lower.includes('bile') || lower.includes('cystic')) {
        return { tissueKind: 'organ', colorHex: '#5C7C46', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('pancreas')) {
        return { tissueKind: 'organ', colorHex: '#E5BE8A', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('stomach') || lower.includes('gastric') || lower.includes('esophag') || lower.includes('oesophag')) {
        return { tissueKind: 'organ', colorHex: '#D58E7C', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('colon') || lower.includes('cecum') || lower.includes('rectum') || lower.includes('appendix')) {
        return { tissueKind: 'organ', colorHex: '#CC8F73', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('omentum') || lower.includes('mesenter') || lower.includes('periton')) {
        return { tissueKind: 'organ', colorHex: '#E6CE91' };
      }
      return { tissueKind: 'organ', colorHex: '#E0A38B', surfaceVariant: 'wet-organ' };
    }
    case 'urinary': {
      if (lower.includes('kidney') || lower.includes('renal') || lower.includes('nephr')) {
        return { tissueKind: 'organ', colorHex: '#7A3428', surfaceVariant: 'wet-organ' };
      }
      return { tissueKind: 'organ', colorHex: '#E4C39D', surfaceVariant: 'wet-organ' };
    }
    case 'endocrine': {
      if (lower.includes('thyroid') || lower.includes('parathyroid')) {
        return { tissueKind: 'organ', colorHex: '#A54B3E', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('thymus')) {
        return { tissueKind: 'organ', colorHex: '#C98E80', surfaceVariant: 'wet-organ' };
      }
      if (lower.includes('adrenal') || lower.includes('suprarenal')) {
        return { tissueKind: 'organ', colorHex: '#DFBE6F', surfaceVariant: 'wet-organ' };
      }
      return { tissueKind: 'organ', colorHex: '#D69FA8', surfaceVariant: 'wet-organ' };
    }
    case 'reproductive': {
      if (lower.includes('testi') || lower.includes('epididym')) {
        return { tissueKind: 'organ', colorHex: '#DDD0B8', surfaceVariant: 'wet-organ' };
      }
      return { tissueKind: 'organ', colorHex: '#C88276', surfaceVariant: 'wet-organ' };
    }
    case 'integumentary':
    default:
      return { tissueKind: 'skin', colorHex: '#D9A789' };
  }
}

export function resolveHumanMeshInfo(
  rawZaName: string,
  defaultSystem: AnatomicalSystemId,
): ResolvedHumanMeshMeta {
  const entry = resolveHumanZaEntry(rawZaName);
  if (entry) {
    const styled = classifyColorAndTissue(rawZaName, entry.subSystem, entry.vesselPolarity);
    return {
      structureId: entry.id,
      system: entry.system,
      subSystem: entry.subSystem,
      sexVariant: entry.sexVariant,
      tissueKind: styled.tissueKind,
      colorHex: styled.colorHex,
      surfaceVariant: styled.surfaceVariant,
    };
  }

  const fallbackSub: HumanSubSystemId =
    defaultSystem === 'skeleton'
      ? 'skeletal'
      : defaultSystem === 'muscles'
        ? 'muscular'
        : defaultSystem === 'skin'
          ? 'integumentary'
          : 'digestive';
  const styled = classifyColorAndTissue(rawZaName, fallbackSub);
  return {
    structureId:
      defaultSystem === 'skeleton'
        ? 'human-skel-spine-macro'
        : defaultSystem === 'muscles'
          ? 'human-musc-thorax-back-macro'
          : defaultSystem === 'skin'
            ? 'human-skin-body'
            : 'human-dig-upper-macro',
    system: defaultSystem,
    subSystem: fallbackSub,
    tissueKind: styled.tissueKind,
    colorHex: styled.colorHex,
    surfaceVariant: styled.surfaceVariant,
  };
}
