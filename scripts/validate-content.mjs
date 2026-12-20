import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function readJson(relPath) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required file: ${relPath}`);
  }
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

let errors = 0;
let warnings = 0;

function error(msg) {
  errors++;
  console.error(`[ERROR] ${msg}`);
}

function warn(msg) {
  warnings++;
  console.warn(`[WARN]  ${msg}`);
}

try {
  const enCommon = readJson('src/i18n/locales/en/common.json');
  const frCommon = readJson('src/i18n/locales/fr/common.json');
  const arCommon = readJson('src/i18n/locales/ar/common.json');
  const enAnatomy = readJson('src/i18n/locales/en/anatomy.json');
  const frAnatomy = readJson('src/i18n/locales/fr/anatomy.json');
  const arAnatomy = readJson('src/i18n/locales/ar/anatomy.json');
  const enEducation = readJson('src/i18n/locales/en/education.json');
  const frEducation = readJson('src/i18n/locales/fr/education.json');
  const arEducation = readJson('src/i18n/locales/ar/education.json');
  const enHumanAnatomy = readJson('src/i18n/locales/en/human_anatomy.json');
  const frHumanAnatomy = readJson('src/i18n/locales/fr/human_anatomy.json');
  const arHumanAnatomy = readJson('src/i18n/locales/ar/human_anatomy.json');
  const enHumanLearning = readJson('src/i18n/locales/en/human_learning.json');
  const frHumanLearning = readJson('src/i18n/locales/fr/human_learning.json');
  const arHumanLearning = readJson('src/i18n/locales/ar/human_learning.json');

  // 1. Verify key parity FR <-> AR and FR <-> EN across all locale files
  const checkKeyParity = (objA, objB, prefix = '', targetLabel = 'AR') => {
    for (const key of Object.keys(objA)) {
      const p = prefix ? `${prefix}.${key}` : key;
      if (!(key in objB)) {
        error(`Missing key in ${targetLabel} bundle: ${p}`);
      } else if (typeof objA[key] === 'object' && objA[key] !== null && !Array.isArray(objA[key])) {
        checkKeyParity(objA[key], objB[key], p, targetLabel);
      }
    }
    for (const key of Object.keys(objB)) {
      const p = prefix ? `${prefix}.${key}` : key;
      if (!(key in objA)) {
        error(`Extra/unmatched key in ${targetLabel} bundle: ${p}`);
      }
    }
  };

  checkKeyParity(frCommon, arCommon, 'common', 'AR');
  checkKeyParity(frCommon, enCommon, 'common', 'EN');
  checkKeyParity(frAnatomy, arAnatomy, 'anatomy', 'AR');
  checkKeyParity(frAnatomy, enAnatomy, 'anatomy', 'EN');
  checkKeyParity(frEducation, arEducation, 'education', 'AR');
  checkKeyParity(frEducation, enEducation, 'education', 'EN');
  checkKeyParity(frHumanAnatomy, arHumanAnatomy, 'human_anatomy', 'AR');
  checkKeyParity(frHumanAnatomy, enHumanAnatomy, 'human_anatomy', 'EN');
  checkKeyParity(frHumanLearning, arHumanLearning, 'human_learning', 'AR');
  checkKeyParity(frHumanLearning, enHumanLearning, 'human_learning', 'EN');

  for (const sp of ['dog', 'cat', 'cow', 'horse', 'salmon', 'frog']) {
    const frPack = readJson(`src/i18n/locales/fr/${sp}_learning.json`);
    const arPack = readJson(`src/i18n/locales/ar/${sp}_learning.json`);
    const enPack = readJson(`src/i18n/locales/en/${sp}_learning.json`);
    checkKeyParity(frPack, arPack, `${sp}_learning`, 'AR');
    checkKeyParity(frPack, enPack, `${sp}_learning`, 'EN');
  }

  // 2. Verify structure translations & levels in anatomy.json
  const structures = Object.keys(frAnatomy.structures || {});
  for (const sid of structures) {
    const enS = enAnatomy.structures[sid];
    const frS = frAnatomy.structures[sid];
    const arS = arAnatomy.structures[sid];
    for (const reqField of ['name', 'location', 'function', 'importance']) {
      if (!enS?.[reqField]) error(`Missing EN field "${reqField}" on structure ${sid}`);
      if (!frS?.[reqField]) error(`Missing FR field "${reqField}" on structure ${sid}`);
      if (!arS?.[reqField]) error(`Missing AR field "${reqField}" on structure ${sid}`);
    }
    for (const lvl of ['beginner', 'intermediate', 'advanced']) {
      if (!enS?.levels?.[lvl]) error(`Missing EN level "${lvl}" on structure ${sid}`);
      if (!frS?.levels?.[lvl]) error(`Missing FR level "${lvl}" on structure ${sid}`);
      if (!arS?.levels?.[lvl]) error(`Missing AR level "${lvl}" on structure ${sid}`);
    }
  }

  // Helper: extract single-quoted strings from an array literal `[ ... ]` inside a block
  const extractArrayStrings = (block, fieldName) => {
    const re = new RegExp(`${fieldName}:\\s*\\[([\\s\\S]*?)\\]`);
    const m = block.match(re);
    if (!m) return [];
    return [...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]);
  };

  // 3. Parse structures from all 6 non-human hierarchy files
  const hierarchyFiles = [
    ['dog', 'src/anatomy/dogHierarchy.ts'],
    ['cat', 'src/anatomy/catHierarchy.ts'],
    ['cow', 'src/anatomy/cowHierarchy.ts'],
    ['horse', 'src/anatomy/horseHierarchy.ts'],
    ['salmon', 'src/anatomy/salmonHierarchy.ts'],
    ['frog', 'src/anatomy/frogHierarchy.ts'],
  ];
  const seenIds = new Set();
  const structureMap = new Map();
  const directChildrenCount = new Map();

  for (const [speciesId, rel] of hierarchyFiles) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    const blocks = content.split(/\n\s*\{\s*(?=\n|\s*id:)/).slice(1);
    for (const block of blocks) {
      const idMatch = block.match(/^\s*id:\s*'([^']+)'/);
      if (!idMatch) continue;
      const id = idMatch[1];
      if (seenIds.has(id)) error(`Duplicate structure ID in hierarchy: ${id}`);
      seenIds.add(id);

      const parentMatch = block.match(/parentId:\s*'([^']+)'/);
      const parentId = parentMatch ? parentMatch[1] : undefined;
      if (parentId) {
        directChildrenCount.set(parentId, (directChildrenCount.get(parentId) ?? 0) + 1);
      }

      const visibleInLevels = extractArrayStrings(block, 'visibleInLevels');
      const meshIdentifiers = extractArrayStrings(block, 'meshIdentifiers');

      structureMap.set(id, {
        id,
        speciesId,
        parentId,
        visibleInLevels,
        meshIdentifiers,
        accuracyStatus: undefined,
        isProceduralFlagged: false,
      });

      if (!enAnatomy.structures[id]) error(`Structure "${id}" missing from EN anatomy.json`);
      if (!frAnatomy.structures[id]) error(`Structure "${id}" missing from FR anatomy.json`);
      if (!arAnatomy.structures[id]) error(`Structure "${id}" missing from AR anatomy.json`);
    }
  }

  // 3b. Parse Human procedural allowlist directly from humanSupplementBuilder.ts & humanHierarchy.ts
  const supplementBuilderSrc = fs.readFileSync(
    path.join(root, 'src/viewer/humanSupplementBuilder.ts'),
    'utf8',
  );
  const builtSupplementIds = new Set(
    [...supplementBuilderSrc.matchAll(/tagSupplementMesh\([^,]+,\s*'([^']+)'/g)].map((m) => m[1]),
  );

  const humanHierarchySrc = fs.readFileSync(path.join(root, 'src/anatomy/humanHierarchy.ts'), 'utf8');
  const allowlistBlock = humanHierarchySrc.match(
    /HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS[\s\S]*?new Set<string>\(\[([\s\S]*?)\]\)/,
  );
  const allowlistSupplementIds = new Set(
    allowlistBlock ? [...allowlistBlock[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [],
  );

  if (builtSupplementIds.size === 0) {
    error('No procedural supplement meshes found in src/viewer/humanSupplementBuilder.ts');
  }
  for (const bid of builtSupplementIds) {
    if (!allowlistSupplementIds.has(bid)) {
      error(`Builder emits procedural mesh "${bid}" missing from HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS`);
    }
  }
  for (const aid of allowlistSupplementIds) {
    if (!builtSupplementIds.has(aid)) {
      error(`HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS lists "${aid}" which has no mesh in humanSupplementBuilder.ts`);
    }
  }

  // 3c. Parse Human macro specs & Z-Anatomy leaf catalog
  const humanMacroSrc = fs.readFileSync(path.join(root, 'src/anatomy/humanMacroSpecs.ts'), 'utf8');
  for (const block of humanMacroSrc.split(/\{\s*\n\s*id:\s*'/).slice(1)) {
    const id = block.slice(0, block.indexOf("'"));
    if (!id.startsWith('human-')) continue;
    if (seenIds.has(id)) error(`Duplicate structure ID in humanMacroSpecs: ${id}`);
    seenIds.add(id);

    const parentMatch = block.match(/parentId:\s*'([^']+)'/);
    const parentId = parentMatch ? parentMatch[1] : undefined;
    if (parentId) {
      directChildrenCount.set(parentId, (directChildrenCount.get(parentId) ?? 0) + 1);
    }

    const visibleInLevels = extractArrayStrings(block, 'visibleInLevels');
    const meshIdentifiers = extractArrayStrings(block, 'meshIdentifiers');
    const accMatch = block.match(/accuracyStatus:\s*'([^']+)'/);
    const isProceduralFlagged =
      id === 'human-skin-macro' ||
      allowlistSupplementIds.has(id) ||
      accMatch?.[1] === 'educational-schematic';

    structureMap.set(id, {
      id,
      speciesId: 'human',
      parentId,
      visibleInLevels,
      meshIdentifiers,
      accuracyStatus: accMatch?.[1],
      isProceduralFlagged,
    });

    if (!enHumanAnatomy[id]) error(`Human structure "${id}" missing from EN human_anatomy.json`);
    if (!frHumanAnatomy[id]) error(`Human structure "${id}" missing from FR human_anatomy.json`);
    if (!arHumanAnatomy[id]) error(`Human structure "${id}" missing from AR human_anatomy.json`);
  }

  const humanZaEntries = readJson('src/anatomy/humanZaCatalogData.json');
  for (const entry of humanZaEntries) {
    const id = entry.id;
    const parentId = entry.parentId;
    if (seenIds.has(id)) error(`Duplicate structure ID in humanZaCatalog: ${id}`);
    seenIds.add(id);
    if (parentId) {
      directChildrenCount.set(parentId, (directChildrenCount.get(parentId) ?? 0) + 1);
    }
    structureMap.set(id, {
      id,
      speciesId: 'human',
      parentId,
      visibleInLevels: ['advanced'],
      meshIdentifiers: Array.isArray(entry.rawNames) ? entry.rawNames : [],
      accuracyStatus: 'ct-reconstructed',
      isProceduralFlagged: false,
    });
    if (!enHumanAnatomy[id]) error(`Human leaf "${id}" missing from EN human_anatomy.json`);
    if (!frHumanAnatomy[id]) error(`Human leaf "${id}" missing from FR human_anatomy.json`);
    if (!arHumanAnatomy[id]) error(`Human leaf "${id}" missing from AR human_anatomy.json`);
  }

  for (const [sid, frS] of Object.entries(frHumanAnatomy)) {
    const enS = enHumanAnatomy[sid];
    const arS = arHumanAnatomy[sid];
    for (const reqField of ['name', 'location', 'function', 'importance']) {
      if (!enS?.[reqField]) error(`Missing EN field "${reqField}" on human structure ${sid}`);
      if (!frS?.[reqField]) error(`Missing FR field "${reqField}" on human structure ${sid}`);
      if (!arS?.[reqField]) error(`Missing AR field "${reqField}" on human structure ${sid}`);
    }
    for (const lvl of ['beginner', 'intermediate', 'advanced']) {
      if (!enS?.levels?.[lvl]) error(`Missing EN level "${lvl}" on human structure ${sid}`);
      if (!frS?.levels?.[lvl]) error(`Missing FR level "${lvl}" on human structure ${sid}`);
      if (!arS?.levels?.[lvl]) error(`Missing AR level "${lvl}" on human structure ${sid}`);
    }
  }

  // 3d. Verify parentId, cross-species parents, cycles, visibleInLevels, procedural parity, and upward mesh coverage
  const cycleBrokenIds = new Set();
  for (const [id, info] of structureMap.entries()) {
    if (info.parentId) {
      const parent = structureMap.get(info.parentId);
      if (!parent) {
        error(`Structure "${id}" references unknown parentId "${info.parentId}"`);
      } else if (parent.speciesId !== info.speciesId) {
        error(
          `Structure "${id}" (${info.speciesId}) references cross-species parent "${info.parentId}" (${parent.speciesId})`,
        );
      } else {
        const visited = new Set([id]);
        let cur = parent;
        while (cur?.parentId) {
          if (visited.has(cur.id)) {
            cycleBrokenIds.add(id);
            error(`Structure "${id}" has a circular parentId chain`);
            break;
          }
          visited.add(cur.id);
          const next = structureMap.get(cur.parentId);
          if (!next || next.speciesId !== cur.speciesId) break;
          cur = next;
        }
      }
    }
    if (info.visibleInLevels.length === 0) {
      error(`Structure "${id}" has empty visibleInLevels`);
    }
  }

  const validDirectMappedIds = new Set();
  const hasMeshCoverage = new Set();
  for (const [id, info] of structureMap.entries()) {
    if (info.meshIdentifiers.some((m) => !m || m.trim().length === 0)) {
      error(`Structure "${id}" contains an empty or whitespace-only meshIdentifier`);
      continue;
    }

    if (info.isProceduralFlagged && id !== 'human-skin-macro') {
      const validProcedural =
        allowlistSupplementIds.has(id) &&
        info.meshIdentifiers.length === 1 &&
        info.meshIdentifiers[0] === id;
      if (!validProcedural) {
        error(
          `Procedural structure "${id}" must be in HUMAN_PROCEDURAL_SUPPLEMENT_MESH_IDS and map directly to "${id}"`,
        );
        continue;
      }
    }

    if (info.meshIdentifiers.length > 0) {
      validDirectMappedIds.add(id);
      if (cycleBrokenIds.has(id)) {
        hasMeshCoverage.add(id);
        continue;
      }
      let cur = info;
      const visited = new Set();
      while (cur && !visited.has(cur.id)) {
        hasMeshCoverage.add(cur.id);
        visited.add(cur.id);
        if (!cur.parentId) break;
        const parent = structureMap.get(cur.parentId);
        if (!parent || parent.speciesId !== cur.speciesId) break;
        cur = parent;
      }
    }
  }

  for (const [id, info] of structureMap.entries()) {
    if (info.speciesId !== 'human') {
      if (!validDirectMappedIds.has(id)) {
        error(`Non-human structure "${id}" (${info.speciesId}) has no direct mapped meshIdentifier`);
      }
      continue;
    }
    if (info.meshIdentifiers.length === 0) {
      const childCount = directChildrenCount.get(id) ?? 0;
      if (childCount === 0 || !hasMeshCoverage.has(id)) {
        error(
          `Human structure "${id}" has empty meshIdentifiers without valid mapped descendants (children=${childCount})`,
        );
      }
    }
  }

  // Verify relatedIds integrity across all hierarchy and macro files
  for (const rel of [...hierarchyFiles.map(([, p]) => p), 'src/anatomy/humanMacroSpecs.ts']) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    for (const line of src.split('\n')) {
      const rm = line.match(/relatedIds:\s*\[([^\]]*)\]/);
      if (!rm) continue;
      for (const m of rm[1].matchAll(/'([^']+)'/g)) {
        if (!structureMap.has(m[1])) {
          error(`Broken relatedIds reference "${m[1]}" in ${rel}`);
        }
      }
    }
  }

  // 4. Verify LESSONS and QUIZZES in curriculum.ts against education.json & structureMap
  const curriculumTs = fs.readFileSync(path.join(root, 'src/education/curriculum.ts'), 'utf8');
  const lessonIds = [...curriculumTs.matchAll(/id:\s*'(dog-[a-z-]+|cat-[a-z-]+|salmon-[a-z-]+)',\s*\n\s*speciesId:/g)].map(
    (m) => m[1],
  );
  for (const lid of lessonIds) {
    if (!enEducation.lessons?.[lid]) error(`Lesson "${lid}" missing from EN education.json`);
    if (!frEducation.lessons?.[lid]) error(`Lesson "${lid}" missing from FR education.json`);
    if (!arEducation.lessons?.[lid]) error(`Lesson "${lid}" missing from AR education.json`);
  }

  const quizBlocks = curriculumTs.split(/id:\s*'((?:dog|cat|salmon)-[bia]-q\d+)'/).slice(1);
  for (let i = 0; i < quizBlocks.length; i += 2) {
    const qid = quizBlocks[i];
    const body = quizBlocks[i + 1] ?? '';
    if (!enEducation.quizzes?.[qid]) error(`Quiz "${qid}" missing from EN education.json`);
    if (!frEducation.quizzes?.[qid]) error(`Quiz "${qid}" missing from FR education.json`);
    if (!arEducation.quizzes?.[qid]) error(`Quiz "${qid}" missing from AR education.json`);
    const lvlMatch = body.match(/level:\s*'([^']+)'/);
    const targetMatch = body.match(/targetStructureId:\s*'([^']+)'/);
    if (lvlMatch && targetMatch) {
      const targetInfo = structureMap.get(targetMatch[1]);
      if (!targetInfo) {
        error(`Quiz "${qid}" targets unknown structure "${targetMatch[1]}"`);
      } else if (!targetInfo.visibleInLevels.includes(lvlMatch[1])) {
        error(`Quiz "${qid}" target "${targetMatch[1]}" is not visible at level "${lvlMatch[1]}"`);
      }
    }
  }

  // 4b. Verify Human lessons & quizzes in humanLearningPath.ts
  const humanLearnSrc = fs.readFileSync(path.join(root, 'src/education/humanLearningPath.ts'), 'utf8');
  const humanLessonIds = [...humanLearnSrc.matchAll(/id:\s*'(human-(?:beg|int|adv)-[a-z0-9-]+)'/g)].map((m) => m[1]);
  for (const lid of humanLessonIds) {
    if (!enHumanLearning.lessons?.[lid]) error(`Human lesson "${lid}" missing from EN human_learning.json`);
    if (!frHumanLearning.lessons?.[lid]) error(`Human lesson "${lid}" missing from FR human_learning.json`);
    if (!arHumanLearning.lessons?.[lid]) error(`Human lesson "${lid}" missing from AR human_learning.json`);
  }
  const humanQuizBlocks = humanLearnSrc.split(/id:\s*'(human-q-(?:beg|int|adv)-\d+)'/).slice(1);
  for (let i = 0; i < humanQuizBlocks.length; i += 2) {
    const qid = humanQuizBlocks[i];
    const body = humanQuizBlocks[i + 1] ?? '';
    if (!enHumanLearning.quizzes?.[qid]) error(`Human quiz "${qid}" missing from EN human_learning.json`);
    if (!frHumanLearning.quizzes?.[qid]) error(`Human quiz "${qid}" missing from FR human_learning.json`);
    if (!arHumanLearning.quizzes?.[qid]) error(`Human quiz "${qid}" missing from AR human_learning.json`);
    const lvlMatch = body.match(/level:\s*'([^']+)'/);
    const targetMatch = body.match(/targetStructureId:\s*'([^']+)'/);
    if (lvlMatch && targetMatch) {
      const targetInfo = structureMap.get(targetMatch[1]);
      if (!targetInfo) {
        error(`Human quiz "${qid}" targets unknown structure "${targetMatch[1]}"`);
      } else if (!targetInfo.visibleInLevels.includes(lvlMatch[1])) {
        error(`Human quiz "${qid}" target "${targetMatch[1]}" is not visible at level "${lvlMatch[1]}"`);
      }
    }
  }

  // 5. Verify referenced GLB files in registry/manifest + Human GLB node/mesh parity
  const manifestTs = fs.readFileSync(path.join(root, 'src/anatomy/manifest.ts'), 'utf8');
  const localPaths = [...manifestTs.matchAll(/localPath:\s*'([^']+)'/g)].map((m) => m[1]);
  for (const lp of localPaths) {
    const diskPath = path.join(root, 'public', lp);
    if (!fs.existsSync(diskPath)) {
      warn(`Manifest declares localPath "${lp}" which is not yet bundled at public${lp}`);
    }
  }

  // Verify every Human Z-Anatomy rawName exists in the 7 bundled Human GLBs
  const humanGlbNames = new Set();
  for (const glbName of [
    'skeletal.glb',
    'joints.glb',
    'muscular.glb',
    'cardiovascular.glb',
    'lymphatic.glb',
    'nervous.glb',
    'visceral.glb',
  ]) {
    const glbPath = path.join(root, 'public/models/human', glbName);
    if (!fs.existsSync(glbPath)) {
      error(`Missing required Human GLB: public/models/human/${glbName}`);
      continue;
    }
    const buf = fs.readFileSync(glbPath);
    const jsonChunkLen = buf.readUInt32LE(12);
    const jsonChunkType = buf.readUInt32LE(16);
    if (jsonChunkType !== 0x4e4f534a) {
      error(`Invalid GLB JSON chunk header in public/models/human/${glbName}`);
      continue;
    }
    const gltf = JSON.parse(buf.slice(20, 20 + jsonChunkLen).toString('utf8'));
    for (const node of gltf.nodes || []) {
      if (node.name) humanGlbNames.add(node.name);
    }
    for (const mesh of gltf.meshes || []) {
      if (mesh.name) humanGlbNames.add(mesh.name);
    }
  }
  for (const entry of humanZaEntries) {
    const rawNames = Array.isArray(entry.rawNames) ? entry.rawNames : [];
    const matched = rawNames.some((n) => humanGlbNames.has(n));
    if (!matched) {
      error(`Human Z-Anatomy entry "${entry.id}" rawNames [${rawNames.join(', ')}] not found in bundled Human GLBs`);
    }
  }

  console.log(
    `\nValidation finished: ${seenIds.size} structures checked (${hasMeshCoverage.size} covered, ${builtSupplementIds.size} procedural, ${humanZaEntries.length} Z-Anatomy GLB leaves) | ${errors} errors | ${warnings} warnings.`,
  );
  if (errors > 0) process.exit(1);
} catch (err) {
  console.error(err);
  process.exit(1);
}
