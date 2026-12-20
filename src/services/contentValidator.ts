import { HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS } from '../anatomy/humanHierarchy';
import { ASSET_MANIFEST, SOURCE_REFERENCES } from '../anatomy/manifest';
import { ANATOMICAL_STRUCTURES } from '../anatomy/structures';
import { CREATURES } from '../creatures/registry';
import { LESSONS, QUIZZES } from '../education/curriculum';
import { loadValidationLocaleSnapshot } from '../i18n/I18nProvider';
import type {
  AnatomicalStructureMeta,
  ValidationIssue,
  ValidationReport,
} from '../types/anatomy';

export interface StructureGraphValidationOptions {
  knownCreatureIds?: ReadonlySet<string>;
  knownSourceRefIds?: ReadonlySet<string>;
  proceduralHumanSupplementIds?: ReadonlySet<string>;
}

/**
 * Validates structural, hierarchical, and mesh-mapping integrity across an
 * anatomical structure catalog without weakening rules or hiding unmapped leaves.
 *
 * Rules:
 * 1. Every structure ID must be unique and belong to a known species.
 * 2. Every parentId must exist in the SAME species and must not form a cycle.
 * 3. Every meshIdentifier string must be non-empty/non-whitespace.
 * 4. Non-human structures must have direct non-empty meshIdentifiers.
 * 5. Human procedural supplements (excluding container 'human-skin-macro') must belong
 *    to the explicit procedural supplement allowlist and map to their exact runtime ID.
 * 6. A Human structure with empty meshIdentifiers is valid ONLY if it is a genuine
 *    parent/group node (has direct children) and at least one same-species descendant
 *    carries valid direct meshIdentifiers. Unmapped leaves cannot pass via ancestors/siblings.
 */
export function validateStructureGraph(
  structures: readonly AnatomicalStructureMeta[],
  options: StructureGraphValidationOptions = {},
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const proceduralIds =
    options.proceduralHumanSupplementIds ?? HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS;

  const structureById = new Map<string, AnatomicalStructureMeta>();
  const duplicateIds = new Set<string>();
  const directChildrenCount = new Map<string, number>();

  for (const s of structures) {
    if (structureById.has(s.id)) {
      duplicateIds.add(s.id);
      issues.push({
        severity: 'error',
        code: 'DUPLICATE_STRUCTURE_ID',
        message: `Duplicate structure ID: ${s.id}`,
        targetId: s.id,
      });
    } else {
      structureById.set(s.id, s);
    }

    if (options.knownCreatureIds && !options.knownCreatureIds.has(s.speciesId)) {
      issues.push({
        severity: 'error',
        code: 'ORPHAN_STRUCTURE',
        message: `Structure "${s.id}" references unknown species "${s.speciesId}".`,
        targetId: s.id,
      });
    }

    if (s.parentId) {
      directChildrenCount.set(s.parentId, (directChildrenCount.get(s.parentId) ?? 0) + 1);
    }
  }

  // Validate parent links, cycles, cross-species parents, visible levels, and source refs
  const cycleBrokenIds = new Set<string>();
  for (const s of structures) {
    if (s.parentId) {
      const parent = structureById.get(s.parentId);
      if (!parent) {
        issues.push({
          severity: 'error',
          code: 'BROKEN_PARENT_ID',
          message: `Structure "${s.id}" references unknown parentId "${s.parentId}".`,
          targetId: s.id,
        });
      } else if (parent.speciesId !== s.speciesId) {
        issues.push({
          severity: 'error',
          code: 'CROSS_SPECIES_PARENT',
          message: `Structure "${s.id}" (${s.speciesId}) references cross-species parent "${s.parentId}" (${parent.speciesId}).`,
          targetId: s.id,
        });
      } else {
        const visited = new Set<string>([s.id]);
        let cur: AnatomicalStructureMeta | undefined = parent;
        while (cur?.parentId) {
          if (visited.has(cur.id)) {
            cycleBrokenIds.add(s.id);
            issues.push({
              severity: 'error',
              code: 'CIRCULAR_PARENT_ID',
              message: `Structure "${s.id}" has a circular parentId chain.`,
              targetId: s.id,
            });
            break;
          }
          visited.add(cur.id);
          const nextParent = structureById.get(cur.parentId);
          if (!nextParent || nextParent.speciesId !== cur.speciesId) break;
          cur = nextParent;
        }
      }
    }

    if (s.visibleInLevels.length === 0) {
      issues.push({
        severity: 'error',
        code: 'EMPTY_VISIBLE_LEVELS',
        message: `Structure "${s.id}" has empty visibleInLevels.`,
        targetId: s.id,
      });
    }

    if (options.knownSourceRefIds) {
      for (const refId of s.sourceRefIds) {
        if (!options.knownSourceRefIds.has(refId)) {
          issues.push({
            severity: 'warning',
            code: 'UNKNOWN_SOURCE_REF',
            message: `Structure "${s.id}" references unknown source "${refId}".`,
            targetId: s.id,
          });
        }
      }
    }

    for (const rel of s.relatedIds) {
      if (!structureById.has(rel)) {
        issues.push({
          severity: 'warning',
          code: 'BROKEN_RELATED_ID',
          message: `Structure "${s.id}" links to unknown related structure "${rel}".`,
          targetId: s.id,
        });
      }
    }
  }

  // Validate direct meshIdentifiers & propagate coverage strictly UPWARD through valid same-species parents
  const validDirectMappedIds = new Set<string>();
  const hasMeshCoverage = new Set<string>();

  for (const s of structures) {
    if (duplicateIds.has(s.id)) continue;

    const hasBlankMesh = s.meshIdentifiers.some((m) => !m || m.trim().length === 0);
    if (hasBlankMesh) {
      issues.push({
        severity: 'error',
        code: 'INVALID_MESH_IDENTIFIER',
        message: `Structure "${s.id}" contains an empty or whitespace-only meshIdentifier.`,
        targetId: s.id,
      });
      continue;
    }

    const isProceduralHumanFlagged =
      s.speciesId === 'human' &&
      (s.sourceRefIds.includes('ref-procedural') ||
        s.accuracyStatus === 'educational-schematic' ||
        proceduralIds.has(s.id));

    if (isProceduralHumanFlagged && s.id !== 'human-skin-macro') {
      const validProcedural =
        proceduralIds.has(s.id) &&
        s.meshIdentifiers.length === 1 &&
        s.meshIdentifiers[0] === s.id;
      if (!validProcedural) {
        issues.push({
          severity: 'error',
          code: 'INVALID_PROCEDURAL_MAPPING',
          message: `Procedural structure "${s.id}" must be in the implemented procedural allowlist and map directly to "${s.id}".`,
          targetId: s.id,
        });
        continue;
      }
    }

    if (s.meshIdentifiers.length > 0) {
      validDirectMappedIds.add(s.id);
      if (cycleBrokenIds.has(s.id)) {
        hasMeshCoverage.add(s.id);
        continue;
      }
      let cur: AnatomicalStructureMeta | undefined = s;
      const visited = new Set<string>();
      while (cur && !visited.has(cur.id)) {
        hasMeshCoverage.add(cur.id);
        visited.add(cur.id);
        if (!cur.parentId) break;
        const parent = structureById.get(cur.parentId);
        if (!parent || parent.speciesId !== cur.speciesId) break;
        cur = parent;
      }
    }
  }

  for (const s of structures) {
    if (duplicateIds.has(s.id)) continue;

    if (s.speciesId !== 'human') {
      if (!validDirectMappedIds.has(s.id)) {
        issues.push({
          severity: 'error',
          code: 'MISSING_MESH_IDENTIFIER',
          message: `Structure "${s.id}" has no mapped meshIdentifier.`,
          targetId: s.id,
        });
      }
      continue;
    }

    if (s.meshIdentifiers.length === 0) {
      const childCount = directChildrenCount.get(s.id) ?? 0;
      if (childCount === 0 || !hasMeshCoverage.has(s.id)) {
        issues.push({
          severity: 'error',
          code: 'MISSING_MESH_IDENTIFIER',
          message: `Structure "${s.id}" has no mapped meshIdentifier.`,
          targetId: s.id,
        });
      }
    }
  }

  return issues;
}

export async function validateAnatomyContent(): Promise<ValidationReport> {
  const locales = await loadValidationLocaleSnapshot();
  const issues: ValidationIssue[] = [];

  // 1. Check duplicate Creature IDs & missing asset manifest links
  const creatureIds = new Set<string>();
  const assetIds = new Set(ASSET_MANIFEST.map((a) => a.assetId));
  const refIds = new Set(SOURCE_REFERENCES.map((r) => r.id));

  for (const creature of CREATURES) {
    if (creatureIds.has(creature.id)) {
      issues.push({
        severity: 'error',
        code: 'DUPLICATE_CREATURE_ID',
        message: `Duplicate creature ID: ${creature.id}`,
        targetId: creature.id,
      });
    }
    creatureIds.add(creature.id);

    for (const assetId of creature.assetIds) {
      if (!assetIds.has(assetId)) {
        issues.push({
          severity: 'error',
          code: 'MISSING_ASSET_MANIFEST',
          message: `Creature "${creature.id}" references missing asset "${assetId}".`,
          targetId: creature.id,
        });
      }
    }

    if (creature.availability === 'awaiting-assets') {
      issues.push({
        severity: 'info',
        code: 'SPECIES_AWAITING_ASSETS',
        message: `Species "${creature.id}" (${creature.scientificName}) is registered as awaiting verified local GLB assets.`,
        targetId: creature.id,
      });
    }

    for (const lang of ['en', 'fr', 'ar'] as const) {
      const cTrans = locales[lang].creatures[creature.id];
      if (!cTrans || !cTrans.name) {
        issues.push({
          severity: 'error',
          code: 'MISSING_CREATURE_TRANSLATION',
          message: `Missing ${lang.toUpperCase()} translation for creature "${creature.id}".`,
          targetId: creature.id,
        });
      }
    }
  }

  // 2. Hierarchy, parent, procedural supplement & mesh-coverage integrity
  issues.push(
    ...validateStructureGraph(ANATOMICAL_STRUCTURES, {
      knownCreatureIds: creatureIds,
      knownSourceRefIds: refIds,
      proceduralHumanSupplementIds: HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS,
    }),
  );

  // 3. Structure localization parity across EN / FR / AR
  for (const s of ANATOMICAL_STRUCTURES) {
    for (const lang of ['en', 'fr', 'ar'] as const) {
      const sTrans = locales[lang].structures[s.id];
      if (
        !sTrans ||
        !sTrans.name ||
        !sTrans.levels?.beginner ||
        !sTrans.levels?.intermediate ||
        !sTrans.levels?.advanced
      ) {
        issues.push({
          severity: 'error',
          code: 'MISSING_STRUCTURE_TRANSLATION',
          message: `Incomplete ${lang.toUpperCase()} translation or learning levels for "${s.id}".`,
          targetId: s.id,
        });
      }
    }
  }

  // 4. Check Asset Manifest completeness & missing models
  for (const asset of ASSET_MANIFEST) {
    if (asset.format === 'missing' || asset.optimizationStatus === 'missing') {
      issues.push({
        severity: 'warning',
        code: 'ASSET_FILE_NOT_BUNDLED',
        message: `Asset "${asset.assetId}" (${asset.species}) is documented at ${asset.localPath ?? 'N/A'} but not yet bundled.`,
        targetId: asset.assetId,
      });
    }
    if (!asset.license || asset.license === 'unknown') {
      issues.push({
        severity: 'warning',
        code: 'UNKNOWN_ASSET_LICENSE',
        message: `Asset "${asset.assetId}" has an unverified license.`,
        targetId: asset.assetId,
      });
    }
  }

  // 5. Check Quizzes & Lessons reference valid structures at matching learning level
  const structureById = new Map(ANATOMICAL_STRUCTURES.map((s) => [s.id, s]));
  for (const q of QUIZZES) {
    const target = structureById.get(q.targetStructureId);
    if (!target) {
      issues.push({
        severity: 'error',
        code: 'INVALID_QUIZ_TARGET',
        message: `Quiz "${q.id}" targets unknown structure "${q.targetStructureId}".`,
        targetId: q.id,
      });
    } else if (!target.visibleInLevels.includes(q.level)) {
      issues.push({
        severity: 'error',
        code: 'QUIZ_LEVEL_MISMATCH',
        message: `Quiz "${q.id}" target "${q.targetStructureId}" is not exposed at level "${q.level}".`,
        targetId: q.id,
      });
    }
  }

  for (const l of LESSONS) {
    for (const sid of l.focusStructureIds) {
      if (!structureById.has(sid)) {
        issues.push({
          severity: 'error',
          code: 'INVALID_LESSON_STRUCTURE',
          message: `Lesson "${l.id}" references unknown structure "${sid}".`,
          targetId: l.id,
        });
      }
    }
  }

  const errors = issues.filter((i) => i.severity === 'error').length;
  const warnings = issues.filter((i) => i.severity === 'warning').length;

  return {
    passed: errors === 0,
    checkedAt: new Date().toISOString(),
    summary: {
      creatures: CREATURES.length,
      structures: ANATOMICAL_STRUCTURES.length,
      assets: ASSET_MANIFEST.length,
      errors,
      warnings,
    },
    issues,
  };
}
