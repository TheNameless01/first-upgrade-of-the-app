import type {
  AnatomicalRegionId,
  AnatomicalStructureMeta,
} from '../types/anatomy';
import { HUMAN_MACRO_SPECS } from './humanMacroSpecs';
import { HUMAN_ZA_CATALOG } from './humanZaCatalog';

export const HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS: ReadonlySet<string> = new Set<string>([
  'human-skin-body',
  'human-skin-nails',
  'human-skin-hair',
  'human-skin-layers',
  'human-org-uterus',
  'human-org-cervix',
  'human-org-vagina',
  'human-org-uterine-tubes',
  'human-org-ovaries',
  'human-org-vulva',
]);

const SUPPLEMENT_NODE_IDS = new Set<string>([
  'human-skin-macro',
  ...HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS,
]);

const REGION_EXPLODE_VECTOR: Record<AnatomicalRegionId, [number, number, number]> = {
  'head-neck': [0, 0.28, -0.14],
  'trunk-axial': [0, 0.08, 0.1],
  forelimb: [-0.28, 0.04, 0.0],
  hindlimb: [0.0, -0.16, 0.04],
  'tail-pelvic': [0, -0.1, 0.16],
  cardiorespiratory: [0, 0.06, -0.22],
  digestive: [0, -0.02, -0.18],
  urogenital: [0, -0.06, 0.12],
  'nervous-sensory': [0, 0.22, -0.12],
  integument: [0, 0.0, -0.26],
  'fins-propulsion': [0, 0, 0],
};

const REGION_FOCUS_OFFSET: Record<AnatomicalRegionId, [number, number, number]> = {
  'head-neck': [-0.65, 0.2, -0.85],
  'trunk-axial': [-0.95, 0.2, -0.95],
  forelimb: [-0.85, 0.15, -0.75],
  hindlimb: [-0.85, 0.12, -0.85],
  'tail-pelvic': [-0.85, 0.12, -0.8],
  cardiorespiratory: [-0.7, 0.16, -0.95],
  digestive: [-0.75, 0.12, -0.95],
  urogenital: [-0.75, 0.1, -0.9],
  'nervous-sensory': [-0.65, 0.22, -0.85],
  integument: [-0.95, 0.22, -1.6],
  'fins-propulsion': [-1.0, 0.2, -1.0],
};

const macroIdSet = new Set<string>(HUMAN_MACRO_SPECS.map((s) => s.id));

const macroNodes: AnatomicalStructureMeta[] = HUMAN_MACRO_SPECS.map((spec) => {
  const isSupplement = SUPPLEMENT_NODE_IDS.has(spec.id);
  return {
    id: spec.id,
    speciesId: 'human',
    scientificName: spec.scientificName,
    parentId: spec.parentId,
    system: spec.system,
    subSystem: spec.subSystem,
    sexVariant: spec.sexVariant,
    region: spec.region,
    visibleInLevels: spec.visibleInLevels,
    minMeshLevel: spec.minMeshLevel,
    beginnerGroupColor: spec.beginnerGroupColor,
    meshIdentifiers: spec.meshIdentifiers,
    relatedIds: spec.relatedIds.filter((r) => macroIdSet.has(r)),
    sourceRefIds: isSupplement ? ['ref-procedural'] : ['ref-3d-anatomy'],
    accuracyStatus:
      spec.accuracyStatus ?? (isSupplement ? 'educational-schematic' : 'ct-reconstructed'),
    explodeVector: spec.explodeVector,
    cameraFocusOffset: spec.cameraFocusOffset,
  };
});

const leafNodes: AnatomicalStructureMeta[] = HUMAN_ZA_CATALOG.map((entry) => ({
  id: entry.id,
  speciesId: 'human',
  scientificName: entry.scientificName,
  parentId: entry.parentId,
  system: entry.system,
  subSystem: entry.subSystem,
  sexVariant: entry.sexVariant,
  region: entry.region,
  visibleInLevels: ['advanced'],
  meshIdentifiers: entry.rawNames,
  relatedIds: [],
  sourceRefIds: ['ref-3d-anatomy'],
  accuracyStatus: 'ct-reconstructed',
  explodeVector: REGION_EXPLODE_VECTOR[entry.region] ?? [0, 0, 0],
  cameraFocusOffset: REGION_FOCUS_OFFSET[entry.region] ?? [-0.8, 0.18, -0.9],
}));

export const HUMAN_STRUCTURES: AnatomicalStructureMeta[] = [...macroNodes, ...leafNodes];
