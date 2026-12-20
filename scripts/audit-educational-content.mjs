import fs from 'node:fs';
import path from 'node:path';

/**
 * Context-aware learner-facing technical-language & educational-quality scanner.
 * Identifies candidates for human/editorial review; never mutates content automatically.
 */

const LOCALE_DIRS = ['src/i18n/locales/fr', 'src/i18n/locales/ar'];

// Strict developer/backend/implementation terms that should not appear in learner-facing text.
// Scientific false positives (e.g. "polygone de Willis", French "vite" = fast, "repli" = fold,
// Arabic "معرفة" = knowledge) are excluded via ALLOW_PATTERNS below.
const LEAK_RULES = [
  {
    category: 'FORMAT_OR_CODEC',
    regex: /\b(glb|gltf|meshopt|draco|wasm|json)\b/i,
  },
  {
    category: 'MESH_OR_GEOMETRY_INTERNAL',
    regex: /\b(maillages?|meshes?|triangles?|vertices|vertex|shaders?|pbr|voxels?|cat_visceral\w*)\b|(?<![a-zA-ZÀ-ÿ])tris(?![a-zA-ZÀ-ÿ])/i,
  },
  {
    category: 'DEV_STACK_OR_RUNTIME',
    regex: /\b(backend|frontend|api|database|base de donn[ée]es|dataset|jeu de donn[ée]es|metadata|m[ée]tadonn[ée]es?|three\.js|webgl|react|typescript|tauri|localstorage|pwa|service worker|lazy loading|chargement paresseux|import dynamique|pipeline|build|debug|stack trace|placeholder|cl[ée]s? de traduction|n[œo]uds?\s+(?:vasculaires|anatomiques)|index[ée]e?s?|mapp(?:é|ée|ées|és|ing|age)|limitation\s+3d|subdivis[ée]s?\s+en\s+maillage)\b|\bVite\b/,
  },
  {
    category: 'INTERNAL_PROVENANCE_OR_ENUM',
    regex: /\b(z-anatomy|vet\s?atlas|thunk3d|unsa-vf|ovcanatomy|risd|majidmanzarpour|threejs-procedural|proc[ée]dural(?:e|es|s)?|ct-reconstructed|educational-schematic|veterinary-verified|visible heart lab|fichier(?:s)?\s+(?:source|glb|json)|source\s+tdm)\b/i,
  },
  {
    category: 'INTERNAL_COUNT_METRICS',
    regex: /\b(1\s?643|676|29\s?952|30\s?000|39\s?750)\s*(?:structures|n[œo]uds|triangles|tris|بنية|عقدة|مثلث)/i,
  },
  {
    category: 'AR_DEV_OR_INTERNAL',
    regex: /(البيانات الوصفية|قاعدة بيانات|واجهة برمجية|تحميل كسول|تخزين مؤقت|ذاكرة تخزين|الشبكة المثلثية|تايب سكريبت|رياكت|دراكو|ويب جي إل|كاش|مخطط البيانات|عنصر نائب|ملف(?:ات)?\s*(?:json|glb|مصدر|المصدري)|الملف المصدري|مفهرسة|مفاتيح الترجمة|معرّفات|إجرائي|واجهة أمامية|واجهة خلفية|عقدة تشريحية|مجسم(?:\s+تخطيطي|\s+مستقل|\s+واحد|ات)|مجسّم(?:\s+تخطيطي|\s+مستقل|\s+واحد|ات)|مسحاً?\s+حقيقياً?|scan\s+r[ée]el)/i,
  },
];

// Technical keys intentionally allowed for developer/diagnostics or asset provenance contexts.
const ALLOWED_KEY_PATHS = new Set([
  'settings.manifestTitle',
  'settings.colAssetId',
  'settings.colFormat',
  'settings.colLicense',
  'detail.provenanceTitle',
  'explorer.webglError', // End-user browser troubleshooting notice
]);

// Context-sensitive scientific allowlist
const ALLOW_TEXT = /polygone(?:\s+art[ée]riel)?\s+de\s+willis|corps\s+de\s+nissl|triangles?\s+(?:cervicaux|cervical|de\s+scarpa|f[ée]moral|suboccipital|carotidien|lombaire|de\s+petit|du\s+flanc)/i;

const leaks = [];
const byFile = {};
const byCategory = {};

function walk(obj, kp, file) {
  if (typeof obj === 'string') {
    if (ALLOWED_KEY_PATHS.has(kp)) return;
    if (ALLOW_TEXT.test(obj) && !/\b(glb|gltf|maillage|z-anatomy|vet\s?atlas|json|tauri|vite|frontend|cache|triangles?\s*\))/i.test(obj)) {
      return;
    }
    for (const rule of LEAK_RULES) {
      const m = obj.match(rule.regex);
      if (m) {
        leaks.push({ file, kp, category: rule.category, match: m[0], snippet: obj.slice(0, 140) });
        byFile[file] = (byFile[file] || 0) + 1;
        byCategory[rule.category] = (byCategory[rule.category] || 0) + 1;
        break;
      }
    }
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => walk(v, `${kp}[${i}]`, file));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      walk(v, kp ? `${kp}.${k}` : k, file);
    }
  }
}

for (const dir of LOCALE_DIRS) {
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.json')) continue;
    const rel = path.join(dir, f);
    walk(JSON.parse(fs.readFileSync(rel, 'utf8')), '', rel);
  }
}

// Curriculum stats
const curriculumStats = [];
for (const sp of ['dog', 'salmon', 'cat', 'cow', 'horse', 'frog', 'human']) {
  const fr = JSON.parse(fs.readFileSync(`src/i18n/locales/fr/${sp}_learning.json`, 'utf8'));
  const ar = JSON.parse(fs.readFileSync(`src/i18n/locales/ar/${sp}_learning.json`, 'utf8'));
  const frLessons = Object.values(fr.lessons || {});
  const arLessons = Object.values(ar.lessons || {});
  const frQuizzes = Object.values(fr.quizzes || {});
  const frAvg = Math.round(frLessons.reduce((s, l) => s + (l.explanation || '').length, 0) / Math.max(1, frLessons.length));
  const arAvg = Math.round(arLessons.reduce((s, l) => s + (l.explanation || '').length, 0) / Math.max(1, arLessons.length));
  const frRefs = frLessons.filter((l) => (l.references || []).length > 0).length;
  const arRefs = arLessons.filter((l) => (l.references || []).length > 0).length;
  curriculumStats.push({
    species: sp,
    lessons: frLessons.length,
    quizzes: frQuizzes.length,
    frAvgExplLen: frAvg,
    arAvgExplLen: arAvg,
    frWithRefs: `${frRefs}/${frLessons.length}`,
    arWithRefs: `${arRefs}/${arLessons.length}`,
  });
}

console.log('=== LEARNER-FACING EDUCATIONAL CONTENT AUDIT ===');
console.log(`Total technical-leak candidates: ${leaks.length}`);
console.log('By category:', JSON.stringify(byCategory, null, 2));
console.log('By file:');
for (const [f, c] of Object.entries(byFile).sort()) {
  console.log(`  ${String(c).padStart(4)}  ${f}`);
}
console.log('\nCurriculum depth & reference coverage:');
console.table(curriculumStats);

if (process.argv.includes('--list')) {
  console.log('\n--- DETAILED CANDIDATES ---');
  for (const item of leaks) {
    console.log(`${item.file} :: ${item.kp} [${item.category}:${item.match}] => ${item.snippet.replace(/\n/g, ' ')}`);
  }
}

if (process.argv.includes('--strict') && leaks.length > 0) {
  process.exitCode = 1;
}
