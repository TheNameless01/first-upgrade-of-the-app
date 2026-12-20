import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const SPECIES = ['dog', 'cat', 'cow', 'horse', 'salmon', 'frog', 'human'];
const EXPECTED_EN_FILES = [
  'common.json',
  'education.json',
  'anatomy.json',
  'human_anatomy.json',
  ...SPECIES.map((s) => `${s}_learning.json`),
];

let errors = 0;
let warnings = 0;
const findings = [];

function error(msg) {
  errors++;
  findings.push(`[ERROR] ${msg}`);
  console.error(`[ERROR] ${msg}`);
}

function warn(msg) {
  warnings++;
  findings.push(`[WARN]  ${msg}`);
  console.warn(`[WARN]  ${msg}`);
}

function readJson(relPath) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required file: ${relPath}`);
  }
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

// 1. Check all 11 English JSON files exist
for (const fname of EXPECTED_EN_FILES) {
  const rel = `src/i18n/locales/en/${fname}`;
  if (!fs.existsSync(path.join(root, rel))) {
    error(`Missing English locale file: ${rel}`);
  }
}

// Helper: key parity check (flexible array length on acceptedKeywords)
function checkParity(ref, target, label, prefix = '', refIsFr = true) {
  if (Array.isArray(ref)) {
    if (!Array.isArray(target)) {
      error(`[${label}] Expected array at ${prefix}`);
      return;
    }
    if (prefix.endsWith('.acceptedKeywords')) {
      if (target.length === 0 || target.some((item) => typeof item !== 'string' || !item.trim())) {
        error(`[${label}] Invalid acceptedKeywords array at ${prefix}`);
      }
      return;
    }
    if (ref.length !== target.length) {
      error(`[${label}] Array length mismatch at ${prefix}: ref=${ref.length}, en=${target.length}`);
      return;
    }
    for (let i = 0; i < ref.length; i++) {
      checkParity(ref[i], target[i], label, `${prefix}[${i}]`, refIsFr);
    }
    return;
  }
  if (ref && typeof ref === 'object') {
    if (!target || typeof target !== 'object' || Array.isArray(target)) {
      error(`[${label}] Expected object at ${prefix}`);
      return;
    }
    for (const k of Object.keys(ref)) {
      const p = prefix ? `${prefix}.${k}` : k;
      if (!(k in target)) {
        error(`[${label}] Missing key in EN (present in ${refIsFr ? 'FR' : 'AR'}): ${p}`);
      } else {
        checkParity(ref[k], target[k], label, p, refIsFr);
      }
    }
    for (const k of Object.keys(target)) {
      const p = prefix ? `${prefix}.${k}` : k;
      if (!(k in ref)) {
        error(`[${label}] Extra key in EN (absent in ${refIsFr ? 'FR' : 'AR'}): ${p}`);
      }
    }
  }
}

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const FRENCH_ACCENT_RE = /[àâæçéèêëîïôœùûüÿÀÂÆÇÉÈÊËÎÏÔŒÙÛÜŸ]/;
const RAW_KEY_RE = /^(?:[a-z][a-zA-Z0-9_-]*\.){2,}[a-z][a-zA-Z0-9_-]*$/;
const TECH_LEAK_RE = /\b(?:GLB|modelId|meshId|Three\.js|WebGL|3D mesh|localStorage|useEffect|IndexedDB)\b/i;

// Common bibliographic names/terms that legitimately carry accents in English prose
const ALLOWED_FRENCH_ACCENT_SUBSTRINGS = [
  'Français',
  'König',
  'Liebich',
  'Études',
  'Vigot',
  'Édition',
  'Anatomie comparée',
  'L’',
  'à', // checked below per word allowlist
];
const ALLOWED_ACCENT_WORDS = new Set([
  'Français',
  'français',
  'König',
  'Müller',
  'Müllerian',
  'Böhme',
  'Kühn',
  'Éditions',
  'Étude',
  'Études',
  'anatomie',
  'comparée',
  'mammifères',
  'domestiques',
  'vétérinaire',
  'Atlas',
  'd’anatomie',
  'du',
  'des',
  'façade',
  'naïve',
  'coöperate',
  'résumé',
  'café',
  'cliché',
  'vis-à-vis',
  'protégé',
  'cæcum',
  'caecum',
  'fœtus',
  'foetus',
  'œsophagus',
  'oesophagus',
  'anæsthesia',
  'haemoglobin',
  'splanchnopleure',
  'Médecine',
  'Félin',
  'Vétérinaire',
  'Thérèse',
  'André',
  'René',
  'Gérard',
  'François',
  'Céline',
  'Sébastien',
  'Château',
  'École',
  'Évolution',
  'Généralités',
  'Système',
  'Anatomie',
  'Référence',
  'Schéma',
  'Sécurité',
  'Développement',
]);

// High-confidence French stopwords (whole-word, case-sensitive lowercase check to avoid proper nouns)
const FRENCH_STOPWORD_RE = /\b(?:les|des|une|dans|pour|avec|sur|par|qui|que|sont|est|plus|moins|très|entre|sous|vers|chez|comme|cette|ces|dont|mais|nous|vous|leur|leurs|aux|être|avoir|fait|sans|après|avant|pendant|jusqu'à|ainsi|alors|ceci|cela|tout|tous|toute|toutes)\b/;

function isAllowedAccentString(p, val) {
  if (p === 'languages.fr' && val === 'Français') return true;
  if (p.includes('.references[')) return true; // bibliographic citations may use original FR/DE titles
  if (p.includes('.acceptedKeywords[')) return true; // multilingual free-text synonyms allowed
  // Check individual accented tokens (splitting hyphenated compounds)
  const words = val.match(/[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ'’]+/g) || [];
  for (const w of words) {
    if (FRENCH_ACCENT_RE.test(w)) {
      if (!ALLOWED_ACCENT_WORDS.has(w)) {
        return false;
      }
    }
  }
  return true;
}

function scanStrings(obj, label, frObj, prefix = '', isEducationalProse = false) {
  if (typeof obj === 'string') {
    const frVal = frObj;
    // Empty string check (allow matching optional empty missingNote strings present in FR)
    if (obj.trim() === '') {
      if (prefix.endsWith('.missingNote') && frVal === '') return;
      error(`[${label}] Empty string at ${prefix}`);
      return;
    }
    // Raw dotted key leak check
    if (RAW_KEY_RE.test(obj.trim())) {
      error(`[${label}] Possible raw translation key at ${prefix}: "${obj}"`);
    }
    // Arabic script leak check
    if (ARABIC_RE.test(obj)) {
      if (prefix === 'languages.ar' && obj === 'العربية') {
        // allowed native language selector label
      } else {
        error(`[${label}] Arabic script leak in EN bundle at ${prefix}: "${obj.slice(0, 80)}"`);
      }
    }
    // French accented character leak check
    if (FRENCH_ACCENT_RE.test(obj) && !isAllowedAccentString(prefix, obj)) {
      error(`[${label}] French accented text leak in EN bundle at ${prefix}: "${obj.slice(0, 100)}"`);
    }
    // Unintended French prose stopword check (outside references, acceptedKeywords, languages.fr, Latin/names)
    if (
      !prefix.includes('.references[') &&
      !prefix.includes('.acceptedKeywords[') &&
      prefix !== 'languages.fr' &&
      prefix !== 'languages.ar' &&
      obj.split(/\s+/).length >= 5
    ) {
      const frHits = obj.match(new RegExp(FRENCH_STOPWORD_RE.source, 'g'));
      if (frHits && frHits.length >= 2) {
        error(`[${label}] Possible untranslated French prose at ${prefix}: hits=[${[...new Set(frHits)].join(',')}] "${obj.slice(0, 90)}"`);
      }
    }
    // Technical/dev leak check inside educational prose
    if (isEducationalProse && TECH_LEAK_RE.test(obj)) {
      // Allow inside UI/settings keys; flag inside lesson/quiz/structure prose
      const match = obj.match(TECH_LEAK_RE);
      warn(`[${label}] Technical term "${match?.[0]}" in educational prose at ${prefix}`);
    }
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => scanStrings(v, label, Array.isArray(frObj) ? frObj[i] : undefined, `${prefix}[${i}]`, isEducationalProse));
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const k of Object.keys(obj)) {
      const p = prefix ? `${prefix}.${k}` : k;
      scanStrings(obj[k], label, frObj && typeof frObj === 'object' ? frObj[k] : undefined, p, isEducationalProse);
    }
  }
}

// 2. Load & audit core files
const coreFiles = [
  { name: 'common', file: 'common.json', prose: false },
  { name: 'education', file: 'education.json', prose: true },
  { name: 'anatomy', file: 'anatomy.json', prose: true },
  { name: 'human_anatomy', file: 'human_anatomy.json', prose: true },
];

const stats = {
  filesChecked: 0,
  nonHumanStructures: 0,
  humanStructures: 0,
  lessons: 0,
  quizzes: 0,
};

for (const { name, file, prose } of coreFiles) {
  const en = readJson(`src/i18n/locales/en/${file}`);
  const fr = readJson(`src/i18n/locales/fr/${file}`);
  const ar = readJson(`src/i18n/locales/ar/${file}`);
  stats.filesChecked++;
  checkParity(fr, en, name, '', true);
  checkParity(ar, en, name, '', false);
  scanStrings(en, name, fr, '', prose);
  if (name === 'anatomy') {
    stats.nonHumanStructures = Object.keys(en.structures || {}).length;
    if (stats.nonHumanStructures !== 594) {
      warn(`[anatomy] Expected 594 non-human structures, found ${stats.nonHumanStructures}`);
    }
  }
  if (name === 'human_anatomy') {
    stats.humanStructures = Object.keys(en).length;
    if (stats.humanStructures !== 1796) {
      error(`[human_anatomy] Expected 1,796 Human structures, found ${stats.humanStructures}`);
    }
  }
}

// 3. Verify all 7 species learning packs (lessons & quizzes)
const seenLessonIds = new Set();
const seenQuizIds = new Set();

for (const sp of SPECIES) {
  const label = `${sp}_learning`;
  const en = readJson(`src/i18n/locales/en/${sp}_learning.json`);
  const fr = readJson(`src/i18n/locales/fr/${sp}_learning.json`);
  const ar = readJson(`src/i18n/locales/ar/${sp}_learning.json`);
  stats.filesChecked++;
  checkParity(fr, en, label, '', true);
  checkParity(ar, en, label, '', false);
  scanStrings(en, label, fr, '', true);

  for (const [lid, lobj] of Object.entries(en.lessons || {})) {
    if (seenLessonIds.has(lid)) error(`[${label}] Duplicate lesson ID: ${lid}`);
    seenLessonIds.add(lid);
    stats.lessons++;
    for (const req of ['title', 'objective', 'explanation']) {
      if (!lobj?.[req] || typeof lobj[req] !== 'string' || !lobj[req].trim()) {
        error(`[${label}] Missing lesson field "${req}" on ${lid}`);
      }
    }
    for (const opt of ['summary', 'activityPrompt']) {
      if (fr.lessons?.[lid]?.[opt] && (!lobj?.[opt] || typeof lobj[opt] !== 'string' || !lobj[opt].trim())) {
        error(`[${label}] Missing lesson field "${opt}" on ${lid}`);
      }
    }
  }
  for (const [qid, qobj] of Object.entries(en.quizzes || {})) {
    if (seenQuizIds.has(qid)) error(`[${label}] Duplicate quiz ID: ${qid}`);
    seenQuizIds.add(qid);
    stats.quizzes++;
    for (const req of ['prompt', 'correctFeedback', 'genericWrongFeedback']) {
      if (!qobj?.[req] || typeof qobj[req] !== 'string' || !qobj[req].trim()) {
        error(`[${label}] Missing quiz field "${req}" on ${qid}`);
      }
    }
  }
}

if (stats.lessons !== 210) error(`Expected 210 total lessons across 7 packs, found ${stats.lessons}`);
if (stats.quizzes !== 216) error(`Expected 216 total quizzes across 7 packs, found ${stats.quizzes}`);

// 4. Verify every structure ID from source hierarchies + Human catalogs exists in EN
const enAnatomy = readJson('src/i18n/locales/en/anatomy.json');
const enHuman = readJson('src/i18n/locales/en/human_anatomy.json');
const hierarchyFiles = [
  'src/anatomy/dogHierarchy.ts',
  'src/anatomy/catHierarchy.ts',
  'src/anatomy/cowHierarchy.ts',
  'src/anatomy/horseHierarchy.ts',
  'src/anatomy/salmonHierarchy.ts',
  'src/anatomy/frogHierarchy.ts',
];
let checkedSourceIds = 0;
for (const rel of hierarchyFiles) {
  const src = fs.readFileSync(path.join(root, rel), 'utf8');
  const blocks = src.split(/\n\s*\{\s*\n/).slice(1);
  for (const block of blocks) {
    const idMatch = block.match(/^\s*id:\s*'([^']+)'/);
    if (!idMatch) continue;
    checkedSourceIds++;
    if (!enAnatomy.structures?.[idMatch[1]]) {
      error(`[anatomy] Source structure "${idMatch[1]}" (${rel}) missing from EN anatomy.json`);
    }
  }
}
const humanMacroSrc = fs.readFileSync(path.join(root, 'src/anatomy/humanMacroSpecs.ts'), 'utf8');
for (const block of humanMacroSrc.split(/\{\s*\n\s*id:\s*'/).slice(1)) {
  const id = block.slice(0, block.indexOf("'"));
  if (!id.startsWith('human-')) continue;
  checkedSourceIds++;
  if (!enHuman[id]) error(`[human_anatomy] Macro structure "${id}" missing from EN human_anatomy.json`);
}
const humanZa = readJson('src/anatomy/humanZaCatalogData.json');
for (const entry of humanZa) {
  checkedSourceIds++;
  if (!enHuman[entry.id]) error(`[human_anatomy] Z-Anatomy leaf "${entry.id}" missing from EN human_anatomy.json`);
}

// 5. Verify index.html declares lang="en" and dir="ltr"
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!/<html[^>]*\blang="en"/.test(indexHtml)) {
  error('[index.html] Missing lang="en" attribute on <html>');
}
if (!/<html[^>]*\bdir="ltr"/.test(indexHtml)) {
  error('[index.html] Missing dir="ltr" attribute on <html>');
}

// 6. Verify native selector labels in common.json
const enCommon = readJson('src/i18n/locales/en/common.json');
if (enCommon.languages?.en !== 'English' || enCommon.languages?.fr !== 'Français' || enCommon.languages?.ar !== 'العربية') {
  error('[common] Native language selector labels must be English | Français | العربية');
}

console.log('\nEnglish Localization Audit Summary:');
console.log(`  EN files checked:       ${stats.filesChecked}/${EXPECTED_EN_FILES.length}`);
console.log(`  Source structure IDs:   ${checkedSourceIds}`);
console.log(`  Localized entries:      ${stats.humanStructures + stats.nonHumanStructures} (${stats.humanStructures} Human + ${stats.nonHumanStructures} non-human)`);
console.log(`  Lessons / Quizzes:      ${stats.lessons} / ${stats.quizzes}`);
console.log(`  Errors / Warnings:      ${errors} / ${warnings}`);

if (errors > 0) process.exit(1);
