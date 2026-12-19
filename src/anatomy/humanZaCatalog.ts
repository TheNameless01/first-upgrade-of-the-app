// Auto-generated from Z-Anatomy / BodyParts3D (public/models/human/*.glb)
// Total unique canonical leaf structures: 1643 (from 2827 raw bilateral/unilateral nodes)
import rawCatalogData from "./humanZaCatalogData.json";
import type {
  AnatomicalRegionId,
  AnatomicalSystemId,
  HumanGlbModuleKey,
  HumanSubSystemId,
  HumanVariant,
} from '../types/anatomy';

export type VesselPolarity = 'arterial' | 'venous' | 'mixed';

export interface HumanZaCatalogEntry {
  id: string;
  baseName: string;
  rawNames: string[];
  scientificName: string;
  moduleKey: HumanGlbModuleKey;
  system: AnatomicalSystemId;
  subSystem: HumanSubSystemId;
  parentId: string;
  region: AnatomicalRegionId;
  sexVariant?: HumanVariant;
  vesselPolarity?: VesselPolarity;
}

export const HUMAN_ZA_CATALOG: HumanZaCatalogEntry[] = rawCatalogData as HumanZaCatalogEntry[];


const RAW_ZA_NAME_TO_ENTRY = new Map<string, HumanZaCatalogEntry>();
for (const entry of HUMAN_ZA_CATALOG) {
  RAW_ZA_NAME_TO_ENTRY.set(entry.baseName, entry);
  for (const raw of entry.rawNames) {
    RAW_ZA_NAME_TO_ENTRY.set(raw, entry);
  }
}

export function resolveHumanZaEntry(rawZaName: string): HumanZaCatalogEntry | undefined {
  return (
    RAW_ZA_NAME_TO_ENTRY.get(rawZaName) ??
    RAW_ZA_NAME_TO_ENTRY.get(rawZaName.replace(/\.(l|r)$/i, ''))
  );
}
