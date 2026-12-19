import fs from 'node:fs';
import path from 'node:path';
import { EXACT_NAME_MAP, WORD_DICT } from './check_translations.mjs';
import { MACRO_TEXTS } from './humanMacroTexts.mjs';
import { INTERMEDIATE_TEXTS } from './humanIntermediateTexts.mjs';

const root = process.cwd();
const systems = JSON.parse(fs.readFileSync('/tmp/nqwrc-3d-anatomy/public/data/systems.json', 'utf8'));
const lexicon = JSON.parse(fs.readFileSync('/tmp/nqwrc-3d-anatomy/public/data/lexicon.json', 'utf8'));
const definitions = JSON.parse(fs.readFileSync('/tmp/nqwrc-3d-anatomy/public/data/definitions.json', 'utf8'));
const macroSpecsTs = fs.readFileSync(path.join(root, 'src/anatomy/humanMacroSpecs.ts'), 'utf8');

// Extract valid IDs from humanMacroSpecs.ts
const validMacroIds = new Set([...macroSpecsTs.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]));

// Build unique base structures from all 2,827 raw Z-Anatomy nodes
const bases = [];
const seenBase = new Set();
for (const [glbMod, list] of Object.entries(systems)) {
  for (const raw of list) {
    const za = raw.trim();
    const base = za.replace(/\.(l|r)$/i, '').trim();
    if (!seenBase.has(base)) {
      seenBase.add(base);
      const la = lexicon[base]?.la || lexicon[za]?.la || base;
      const def = definitions[base] || definitions[za] || definitions[`(${base})`] || '';
      bases.push({ glbMod, base, la, def });
    }
  }
}

function slugify(str) {
  return (
    'human-za-' +
    str
      .toLowerCase()
      .replace(/['’*()/.,:?]/g, ' ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  );
}

const slugSet = new Set(validMacroIds);
for (const b of bases) {
  let slug = slugify(b.base);
  if (slug === 'human-za-') {
    slug = b.base === '????????' ? 'human-za-collateral-vascular-twig' : 'human-za-thoracic-venous-twig';
  }
  if (slugSet.has(slug)) {
    let n = 2;
    while (slugSet.has(`${slug}-${n}`)) n++;
    slug = `${slug}-${n}`;
  }
  slugSet.add(slug);
  b.id = slug;
}

function classify(b) {
  const n = b.base.toLowerCase();
  const g = b.glbMod;
  let sexVariant;

  if (/penis|prostat|testic|testis|scrot|epididym|seminal|deferens|ejaculator|cremaster|spermatic|bulbospong|ischiocavern|pampiniform/i.test(n)) {
    sexVariant = 'male';
  }

  let subSystem = g;
  let system = g === 'skeletal' || g === 'joints' ? 'skeleton' : g === 'muscular' ? 'muscles' : 'organs';
  let region = 'trunk-axial';
  let parentId = 'human-skel-spine-macro';

  if (g === 'skeletal') {
    subSystem = 'skeletal';
    system = 'skeleton';
    if (/frontal|parietal|temporal bone|occipital|sphenoid|ethmoid|maxilla|zygomatic|nasal bone|lacrimal|palatine|vomer|concha|alar cartilage|septal cartilage/.test(n)) {
      region = 'head-neck'; parentId = 'human-skel-cranium';
    } else if (/mandible|hyoid bone/.test(n)) {
      region = 'head-neck'; parentId = 'human-skel-mandible-hyoid';
    } else if (/molar|premolar|canine|incisor|tooth/.test(n)) {
      region = 'head-neck'; parentId = 'human-skel-teeth';
    } else if (/malleus|incus|stapes/.test(n)) {
      subSystem = 'sensory'; system = 'organs'; region = 'nervous-sensory'; parentId = 'human-sens-outer-middle-ear';
    } else if (/thyroid cartilage|cricoid|arytenoid|corniculate|tracheal/.test(n)) {
      subSystem = 'respiratory'; system = 'organs'; region = 'cardiorespiratory'; parentId = 'human-resp-larynx-trachea';
    } else if (/atlas|axis|cervical vertebra|\bc[1-7]\b/.test(n)) {
      region = 'head-neck'; parentId = 'human-skel-cervical-spine';
    } else if (/thoracic vertebra|\bt([1-9]|1[0-2])\b/.test(n)) {
      region = 'trunk-axial'; parentId = 'human-skel-thoracic-spine';
    } else if (/lumbar vertebra|\bl[1-5]\b/.test(n)) {
      region = 'trunk-axial'; parentId = 'human-skel-lumbar-spine';
    } else if (/sacrum|coccyx/.test(n)) {
      region = 'tail-pelvic'; parentId = 'human-skel-sacrum-coccyx';
    } else if (/sternum|manubrium|xiphoid/.test(n)) {
      region = 'trunk-axial'; parentId = 'human-skel-sternum';
    } else if (/rib|costal cartilage/.test(n)) {
      region = 'trunk-axial'; parentId = 'human-skel-ribs-cartilage';
    } else if (/clavicle/.test(n)) {
      region = 'forelimb'; parentId = 'human-skel-clavicle';
    } else if (/scapula/.test(n)) {
      region = 'forelimb'; parentId = 'human-skel-scapula';
    } else if (/humerus/.test(n)) {
      region = 'forelimb'; parentId = 'human-skel-humerus';
    } else if (/radius|ulna/.test(n)) {
      region = 'forelimb'; parentId = 'human-skel-radius-ulna';
    } else if (/scaphoid|lunate|triquetr|pisiform|trapezium|trapezoid|capitate|hamate|metacarpal|phalanx.*hand|carpal/.test(n)) {
      region = 'forelimb'; parentId = 'human-skel-hand-bones';
    } else if (/hip bone/.test(n)) {
      region = 'tail-pelvic'; parentId = 'human-skel-hip-bone';
    } else if (/femur/.test(n)) {
      region = 'hindlimb'; parentId = 'human-skel-femur';
    } else if (/patella/.test(n)) {
      region = 'hindlimb'; parentId = 'human-skel-patella';
    } else if (/tibia|fibula/.test(n)) {
      region = 'hindlimb'; parentId = 'human-skel-tibia-fibula';
    } else {
      region = 'hindlimb'; parentId = 'human-skel-foot-bones';
    }
  } else if (g === 'joints') {
    subSystem = 'joints';
    system = 'skeleton';
    if (/temporomandibular|sphenomandibular|stylomandibular|atlanto|alar|cruciform|tectorial|nuchal|stylohyoid|thyrohyoid|crico/.test(n)) {
      region = 'head-neck'; parentId = 'human-joint-tmj-cervical';
    } else if (/intervertebral|pulposus|anulus fibrosus|longitudinal ligament|flav|interspinous|supraspinous|intertransverse|costotransverse|costovertebral|radiate|sternocostal|interchondral|xiphi/.test(n)) {
      region = 'trunk-axial'; parentId = 'human-joint-intervertebral-discs';
    } else if (/glenohumeral|acromioclavicular|sternoclavicular|interclavicular|coracohumeral|coracoclavicular|coracoacromial|trapezoid|conoid|subacromial|subdeltoid|glenoid|transverse humeral/.test(n)) {
      region = 'forelimb'; parentId = 'human-joint-shoulder';
    } else if (/elbow|humero-ulnar|humeroradial|annular ligament|radial collateral|ulnar collateral|bicipitoradial|interosseous membrane of forearm|oblique cord/.test(n)) {
      region = 'forelimb'; parentId = 'human-joint-elbow';
    } else if (/radiocarpal|radio-ulnar|carpal|pisohamate|pisotriquetral|scapho|ulno|retinaculum.*flexor.*hand|palmar|metacarp|interphalangeal.*hand|hand/.test(n)) {
      region = 'forelimb'; parentId = 'human-joint-wrist-hand';
    } else if (/sacro-iliac|sacroiliac|sacrococcygeal|sacrospinous|sacrotuberous|iliolumbar|pubic|interpubic|inguinal ligament|lacunar|pectineal ligament|obturator membrane/.test(n)) {
      region = 'tail-pelvic'; parentId = 'human-joint-sacroiliac-pubic';
    } else if (/iliofemoral|ischiofemoral|pubofemoral|acetabular|hip|transverse acetabular|ligament of head of femur|iliopectineal|trochanteric/.test(n)) {
      region = 'hindlimb'; parentId = 'human-joint-hip';
    } else if (/knee|cruciate|menisc|patellar|prepatellar|infrapatellar|suprapatellar|poplite|fibular collateral|tibial collateral|tibiofibular|anserine|arcuate/.test(n)) {
      region = 'hindlimb'; parentId = 'human-joint-knee';
    } else {
      region = 'hindlimb'; parentId = 'human-joint-ankle-foot';
    }
  } else if (g === 'muscular') {
    subSystem = 'muscular';
    system = 'muscles';
    if (/diaphragm/.test(n)) {
      region = 'cardiorespiratory'; parentId = 'human-musc-diaphragm';
    } else if (/frontalis|occipitalis|temporoparietalis|epicranial|orbicularis|corrugator|procerus|nasalis|depressor septi|levator labii|zygomaticus|risorius|depressor anguli|mentalis|bucinator|masseter|temporalis|pterygoid|tongue|genioglossus|hyoglossus|styloglossus|palatoglossus|palatopharyngeus|pharynge|constrictor|crico|thyro-arytenoid|thyro-epiglottic|ary-epiglottic|uvula/.test(n)) {
      region = 'head-neck'; parentId = 'human-musc-facial-mastication';
    } else if (/platysma|sternocleidomastoid|scalen|digastric|stylohyoid|mylohyoid|geniohyoid|sternohyoid|sternothyroid|thyrohyoid|omohyoid|longus colli|longus capitis|rectus capitis|obliquus capitis|splenius/.test(n)) {
      region = 'head-neck'; parentId = 'human-musc-neck';
    } else if (/pectoralis|subclavius|serratus anterior|intercostal|transversus thoracis|levatores costarum|subcostales|pectoral fascia|clavipectoral/.test(n)) {
      region = 'trunk-axial'; parentId = 'human-musc-pectoral-thoracic';
    } else if (/rectus abdominis|pyramidalis|external oblique|internal oblique|transversus abdominis|linea alba|quadratus lumborum|iliopsoas|psoas|iliacus/.test(n)) {
      region = 'trunk-axial'; parentId = 'human-musc-abdominal-wall';
    } else if (/trapezius|latissimus|rhomboid|levator scapulae|serratus posterior|erector spinae|iliocostalis|longissimus|spinalis|semispinalis|multifidus|rotatores|interspinales|intertransversarii|thoracolumbar/.test(n)) {
      region = 'trunk-axial'; parentId = 'human-musc-back-erector';
    } else if (/levator ani|coccygeus|pubococcygeus|iliococcygeus|puborectalis|pubo-analis|anal sphincter|perine|bulbospong|ischiocavern|obturator internus/.test(n)) {
      region = 'tail-pelvic'; parentId = 'human-musc-pelvic-floor';
    } else if (/deltoid|supraspinatus|infraspinatus|teres minor|teres major|subscapularis|rotator/.test(n)) {
      region = 'forelimb'; parentId = 'human-musc-deltoid-rotator';
    } else if (/biceps brachii|brachialis|coracobrachialis/.test(n)) {
      region = 'forelimb'; parentId = 'human-musc-biceps-anterior-arm';
    } else if (/triceps|anconeus/.test(n)) {
      region = 'forelimb'; parentId = 'human-musc-triceps-posterior-arm';
    } else if (/brachioradialis|pronator|supinator|flexor carpi|extensor carpi|flexor digitorum.*(superficialis|profundus)|extensor digitorum$|extensor indicis|extensor digiti|flexor pollicis|extensor pollicis|abductor pollicis|opponens|palmaris|lumbrical.*hand|interosse.*hand|thenar|hypothenar|antebrachial|hand|carpal|palmar aponeurosis/.test(n)) {
      region = 'forelimb'; parentId = 'human-musc-forearm-hand';
    } else if (/gluteus|tensor fasciae latae|iliotibial|piriformis|gemellus|quadratus femoris/.test(n)) {
      region = 'hindlimb'; parentId = 'human-musc-gluteal';
    } else if (/quadriceps|rectus femoris|vastus|sartorius|articularis genus/.test(n)) {
      region = 'hindlimb'; parentId = 'human-musc-quadriceps';
    } else if (/biceps femoris|semitendinosus|semimembranosus/.test(n)) {
      region = 'hindlimb'; parentId = 'human-musc-hamstrings';
    } else if (/adductor|gracilis|pectineus|obturator externus/.test(n)) {
      region = 'hindlimb'; parentId = 'human-musc-adductors';
    } else {
      region = 'hindlimb'; parentId = 'human-musc-leg-calves-foot';
    }
  } else if (g === 'cardiovascular') {
    subSystem = 'cardiovascular';
    system = 'organs';
    region = 'cardiorespiratory';
    if (/right atrium|right auricle|sinoatrial/.test(n)) {
      parentId = 'human-cv-right-atrium';
    } else if (/right ventricle|papillary muscle of right ventricle/.test(n)) {
      parentId = 'human-cv-right-ventricle';
    } else if (/left atrium|left auricle/.test(n)) {
      parentId = 'human-cv-left-atrium';
    } else if (/left ventricle|papillary muscle of left ventricle/.test(n)) {
      parentId = 'human-cv-left-ventricle';
    } else if (/right atrioventricular valve|tricuspid/.test(n)) {
      parentId = 'human-cv-tricuspid-valve';
    } else if (/pulmonary valve/.test(n)) {
      parentId = 'human-cv-pulmonary-valve';
    } else if (/left atrioventricular valve|mitral/.test(n)) {
      parentId = 'human-cv-mitral-valve';
    } else if (/aortic valve|coronary leaflet|non-coronary leaflet/.test(n)) {
      parentId = 'human-cv-aortic-valve';
    } else if (/coronary|cardiac vein|sinus.*coronary|interventricular branch|marginal branch|circumflex branch of left coronary|vein of left ventricle/.test(n)) {
      parentId = 'human-cv-coronary-system';
    } else if (/aorta|arch of aorta|aortic/.test(n)) {
      parentId = 'human-cv-aorta';
    } else if (/vena cava|azygos|hemi-azygos|brachiocephalic vein/.test(n)) {
      parentId = 'human-cv-venae-cavae';
    } else if (/pulmonary trunk|pulmonary artery|pulmonary vein|ligamentum arteriosum/.test(n)) {
      parentId = 'human-cv-pulmonary-vessels';
    } else if (/carotid|jugular|cerebral|basilar|vertebral artery|vertebral vein|meningeal|cavernous sinus|sagittal sinus|transverse sinus|sigmoid sinus|petrosal sinus|straight sinus|occipital sinus|ophthalmic|facial|lingual artery|lingual vein|maxillary|temporal|thyroid|brachiocephalic trunk|m[1-3]-segment|pericallosal|callosomarginal|parieto-occipital|orbitofrontal|prefrontal|retinal/.test(n)) {
      region = 'head-neck'; parentId = 'human-cv-carotid-jugular';
    } else if (/subclavian|axillary|brachial|radial|ulnar|palmar|cephalic vein|basilic vein|median cubital|cubital|digital.*(hand|thumb|index|middle|ring|little)|metacarpal|interosseous (artery|vein)|profunda brachii|circumflex humeral|thoraco-acromial|suprascapular|subscapular|circumflex scapular|dorsal scapular/.test(n)) {
      region = 'forelimb'; parentId = 'human-cv-upper-limb-vessels';
    } else if (/femoral|popliteal|tibial|fibular|peroneal|saphenous|plantar|dorsalis pedis|arcuate artery|metatarsal|digital.*(foot|toe|hallux)|gluteal|obturator|genicular|circumflex femoral|profunda femoris|pudendal|tarsal|malleolar/.test(n)) {
      region = 'hindlimb'; parentId = 'human-cv-lower-limb-vessels';
    } else {
      region = 'trunk-axial'; parentId = 'human-cv-visceral-trunk-vessels';
    }
  } else if (g === 'lymphatic') {
    subSystem = 'lymphatic';
    system = 'organs';
    region = 'cardiorespiratory';
    if (/spleen/.test(n)) {
      parentId = 'human-lymph-spleen';
    } else if (/thymus/.test(n)) {
      subSystem = 'endocrine'; parentId = 'human-lymph-thymus';
    } else if (/cervical|jugul|parotid|submandibular|submental|occipital|mastoid|auricular|retropharyngeal|tonsil|axillary|infraclavicular|supraclavicular|interpectoral|brachial|cubital/.test(n)) {
      region = 'head-neck'; parentId = 'human-lymph-cervical-axillary-nodes';
    } else {
      region = 'trunk-axial'; parentId = 'human-lymph-thoracic-abdominal-inguinal-nodes';
    }
  } else if (g === 'nervous') {
    subSystem = 'nervous';
    system = 'organs';
    region = 'nervous-sensory';
    if (/sclera|cornea|iris|ciliary body|choroid|zonular/.test(n)) {
      subSystem = 'sensory'; parentId = 'human-sens-eyeball-outer';
    } else if (/lens|retina|vitreous|optic nerve|optic chiasm|optic tract|eyeball/.test(n)) {
      subSystem = 'sensory'; parentId = 'human-sens-eyeball-inner';
    } else if (/tympanic|auditory tube|auricul/.test(n)) {
      subSystem = 'sensory'; parentId = 'human-sens-outer-middle-ear';
    } else if (/cochlea|vestibul|semicircular|vestibulocochlear/.test(n)) {
      subSystem = 'sensory'; parentId = 'human-sens-inner-ear';
    } else if (/frontal|precentral|orbit|rectus|broca|frontomarginal|frontopolar|subcentral/.test(n)) {
      parentId = 'human-nerv-frontal-lobe';
    } else if (/parietal|postcentral|precuneus|supramarginal|angular|paracentral|intraparietal|subparietal|jensen/.test(n)) {
      parentId = 'human-nerv-parietal-lobe';
    } else if (/temporal|fusiform|uncus|collateral|lat_fis|insula|transverse temporal/.test(n)) {
      parentId = 'human-nerv-temporal-lobe';
    } else if (/occipital|calcarine|cuneus|lingual gyrus|parieto-occipital/.test(n)) {
      parentId = 'human-nerv-occipital-lobe';
    } else if (/hippocamp|amygdal|cingulate|fornix|corpus callosum|thalam|hypothalam|mamillary|caudate|putamen|globus|lentiform|striate|habenula|commissure|septum pellucidum|choroid plexus|interpeduncular|cerebr/.test(n)) {
      parentId = 'human-nerv-limbic-basal';
    } else if (/cerebell|flocculus|culmen|declive|folium|tuber|uvula|nodule|pyramis|biventral|lingula of cerebellum|vermis|tonsil/.test(n)) {
      parentId = 'human-nerv-cerebellum';
    } else if (/midbrain|pons|medulla|olivary|olive|pyramid|red nucleus|substantia|reticular formation|colliculus|aqueduct|cuneate|gracile|brainstem|ambiguus|salivatory|motor nucleus|cochlear nucleus|vestibular|pontine/.test(n)) {
      parentId = 'human-nerv-brainstem';
    } else if (/spinal cord|cauda equina|horn of spinal|spinocerebellar|spinothalamic|corticospinal|rubrospinal|vestibulospinal|tectospinal|reticulospinal|funiculus|fasciculus/.test(n)) {
      parentId = 'human-nerv-spinal-cord';
    } else if (/olfactory|oculomotor|trochlear|trigeminal|abducens|facial nerve|glossopharyngeal|vagus|accessory nerve|hypoglossal|chorda tympani|ophthalmic nerve|maxillary nerve|mandibular nerve|auriculotemporal|lingual nerve|mental nerve|alveolar nerve|phrenic/.test(n)) {
      parentId = 'human-nerv-cranial-nerves';
    } else if (/brachial plexus|axillary nerve|musculocutaneous|median nerve|ulnar nerve|radial nerve|palmar|intercostal|subcostal|thoracic nerve|thoracodorsal|suprascapular|subscapular|pectoral nerve|interosseous nerve|digital branches.*(hand|median|ulnar|radial)|cutaneous nerve of (arm|forearm)/.test(n)) {
      region = 'forelimb'; parentId = 'human-nerv-brachial-upper';
    } else if (/dura|falx|tentorium|sympathetic|ganglion|splanchnic|coeliac|mesenteric|hypogastric/.test(n)) {
      parentId = 'human-nerv-autonomic-dura';
    } else {
      region = 'hindlimb'; parentId = 'human-nerv-sciatic-lower';
    }
  } else if (g === 'visceral') {
    system = 'organs';
    if (/adenohypophysis|neurohypophysis/.test(n)) {
      subSystem = 'endocrine'; region = 'head-neck'; parentId = 'human-endo-pituitary';
    } else if (/pineal/.test(n)) {
      subSystem = 'endocrine'; region = 'head-neck'; parentId = 'human-endo-pineal';
    } else if (/thyroid/.test(n)) {
      subSystem = 'endocrine'; region = 'head-neck'; parentId = 'human-endo-thyroid';
    } else if (/parathyroid/.test(n)) {
      subSystem = 'endocrine'; region = 'head-neck'; parentId = 'human-endo-parathyroids';
    } else if (/suprarenal/.test(n)) {
      subSystem = 'endocrine'; region = 'trunk-axial'; parentId = 'human-endo-adrenals';
    } else if (/trachea|nasal cavity|nasopharynx|epiglottis/.test(n)) {
      subSystem = 'respiratory'; region = 'cardiorespiratory'; parentId = 'human-resp-larynx-trachea';
    } else if (/bronchus/.test(n)) {
      subSystem = 'respiratory'; region = 'cardiorespiratory'; parentId = 'human-resp-bronchi';
    } else if (/right lung/.test(n)) {
      subSystem = 'respiratory'; region = 'cardiorespiratory'; parentId = 'human-resp-right-lung';
    } else if (/left lung/.test(n)) {
      subSystem = 'respiratory'; region = 'cardiorespiratory'; parentId = 'human-resp-left-lung';
    } else if (/pleura/.test(n)) {
      subSystem = 'respiratory'; region = 'cardiorespiratory'; parentId = 'human-resp-pleura';
    } else if (/parotid|submandibular|sublingual|tongue|gingiva|soft palate|uvula/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-oral-salivary';
    } else if (/oesophagus|pharynx/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-pharynx-esophagus';
    } else if (/stomach/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-stomach';
    } else if (/liver/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-liver';
    } else if (/gallbladder|bile duct/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-gallbladder-biliary';
    } else if (/pancrea/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-pancreas';
    } else if (/duodenum/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-duodenum';
    } else if (/jejunum/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-jejunum';
    } else if (/appendix/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-appendix';
    } else if (/colon|taenia|mesocolon|meso-appendix/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-colon';
    } else if (/omentum/.test(n)) {
      subSystem = 'digestive'; region = 'digestive'; parentId = 'human-dig-peritoneum';
    } else if (/kidney/.test(n)) {
      subSystem = 'urinary'; region = 'urogenital'; parentId = 'human-urin-kidneys';
    } else if (/renal pelvis|ureter/.test(n)) {
      subSystem = 'urinary'; region = 'urogenital'; parentId = 'human-urin-renal-pelvis-ureters';
    } else if (/urinary bladder/.test(n)) {
      subSystem = 'urinary'; region = 'urogenital'; parentId = 'human-urin-bladder';
    } else if (/urethra/.test(n)) {
      subSystem = 'urinary'; region = 'urogenital'; parentId = 'human-urin-urethra';
    } else if (/testis|epididymis/.test(n)) {
      subSystem = 'reproductive'; region = 'urogenital'; parentId = 'human-repro-testes-epididymis';
    } else if (/ductus deferens|seminal gland|ejaculatory/.test(n)) {
      subSystem = 'reproductive'; region = 'urogenital'; parentId = 'human-repro-ductus-seminal';
    } else if (/prostate/.test(n)) {
      subSystem = 'reproductive'; region = 'urogenital'; parentId = 'human-repro-prostate';
    } else if (/penis/.test(n)) {
      subSystem = 'reproductive'; region = 'urogenital'; parentId = 'human-repro-penis';
    }
  }

  return { subSystem, system, region, sexVariant, parentId };
}

// Head-first FR & AR translation helpers
const MODIFIER_WORDS = new Set([
  'left', 'right', 'anterior', 'posterior', 'superior', 'inferior', 'medial', 'lateral',
  'superficial', 'deep', 'external', 'internal', 'common', 'great', 'greater', 'lesser',
  'long', 'short', 'major', 'minor', 'upper', 'lower', 'middle', 'central', 'distal', 'proximal',
  'ascending', 'descending', 'transverse', 'oblique', 'straight', 'proper', 'accessory',
  'superficialis', 'profundus', 'longus', 'brevis', 'magnus', 'minimus', 'anterioris',
  'posterioris', 'superioris', 'inferioris', 'medialis', 'lateralis', 'dorsal', 'ventral',
  'palmar', 'plantar', 'frontal', 'parietal', 'temporal', 'occipital', 'cervical', 'thoracic',
  'lumbar', 'sacral', 'coccygeal', 'pulmonary', 'cardiac', 'coronary', 'aortic', 'hepatic',
  'renal', 'gastric', 'splenic', 'pancreatic', 'intestinal', 'mesenteric', 'iliac', 'femoral',
  'tibial', 'fibular', 'peroneal', 'brachial', 'radial', 'ulnar', 'carpal', 'metacarpal',
  'tarsal', 'metatarsal', 'digital', 'cranial', 'spinal', 'facial', 'lingual', 'nasal',
  'ocular', 'optic', 'auditory', 'thyroid', 'parathyroid', 'suprarenal', 'first', 'second',
  'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth',
  '1st', '2nd', '3rd', '4th', '5th', 'intercostal', 'subcostal', 'subclavian', 'axillary',
  'popliteal', 'gluteal', 'obturator', 'pudendal', 'inguinal', 'scrotal', 'testicular',
  'prostatic', 'vesical', 'ureteric', 'urethral', 'uterine', 'vaginal', 'ovarian',
]);

const HEAD_FIRST_LATIN = new Set([
  'flexor', 'extensor', 'abductor', 'adductor', 'levator', 'depressor', 'opponens',
  'pronator', 'supinator', 'tensor', 'constrictor', 'sphincter', 'ligamentum', 'corpus',
  'linea', 'fascia', 'musculus', 'pars', 'lobus', 'gyrus', 'sulcus', 'plexus', 'foramen',
  'processus', 'sinus', 'nucleus', 'tractus', 'ramus', 'truncus', 'arcus', 'ductus',
  'canalis', 'septum', 'lamina', 'margo', 'radix', 'caput', 'collum', 'cauda', 'fundus',
  'apex', 'basis', 'taenia', 'plica', 'valva', 'fossa', 'incisura', 'crista', 'spina',
]);

function capFirst(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function translateToken(tok, langIdx) {
  const lt = tok.toLowerCase();
  if (/^\d+$/.test(lt)) return tok;
  if (WORD_DICT[lt]) return WORD_DICT[lt][langIdx];
  const parts = lt.split('-');
  if (parts.length > 1 && parts.every((p) => !p || WORD_DICT[p])) {
    return parts.map((p) => (p ? WORD_DICT[p][langIdx] : '')).filter(Boolean).join(langIdx === 0 ? '-' : ' ');
  }
  return tok;
}

function translatePhrase(phrase, langIdx) {
  const cleaned = phrase.replace(/^\(|\)$/g, '').replace(/[()*,.'"]/g, ' ').trim();
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return '';

  // Handle "X of Y" -> head(X) + de/لـ + head(Y)
  const ofIdx = tokens.findIndex((t) => t.toLowerCase() === 'of');
  if (ofIdx > 0 && ofIdx < tokens.length - 1) {
    const left = translatePhrase(tokens.slice(0, ofIdx).join(' '), langIdx);
    const right = translatePhrase(tokens.slice(ofIdx + 1).join(' '), langIdx);
    if (langIdx === 0) {
      const startsVowel = /^[aeiouhœéèêàâîôû]/i.test(right);
      return `${left} ${startsVowel ? "d'" : 'de '}${right}`;
    }
    return `${left} ${right}`;
  }

  // Handle "X and Y"
  const andIdx = tokens.findIndex((t) => t.toLowerCase() === 'and');
  if (andIdx > 0 && andIdx < tokens.length - 1) {
    const left = translatePhrase(tokens.slice(0, andIdx).join(' '), langIdx);
    const right = translatePhrase(tokens.slice(andIdx + 1).join(' '), langIdx);
    return langIdx === 0 ? `${left} et ${right}` : `${left} و${right}`;
  }

  const firstLow = tokens[0].toLowerCase();
  if (HEAD_FIRST_LATIN.has(firstLow)) {
    return tokens.map((t) => translateToken(t, langIdx)).join(' ');
  }

  // Reorder English [modifiers..., headNoun] -> [headNoun, modifiers...] for FR & AR
  if (tokens.length > 1) {
    const lastTok = tokens[tokens.length - 1];
    const lastLow = lastTok.toLowerCase();
    // If last token is a noun (not a numeral or modifier like left/right/superior)
    if (!/^\d+$/.test(lastLow) && !MODIFIER_WORDS.has(lastLow)) {
      const head = translateToken(lastTok, langIdx);
      const mods = tokens.slice(0, -1).map((t) => translateToken(t, langIdx));
      return [head, ...mods].join(' ');
    }
    // E.g., "First rib" -> "Côte 1" / "First metatarsal bone" already handled; "Rib I" -> "Côte I"
  }

  return tokens.map((t) => translateToken(t, langIdx)).join(' ');
}

function translateBaseName(base) {
  if (EXACT_NAME_MAP[base]) {
    return { fr: EXACT_NAME_MAP[base][0], ar: EXACT_NAME_MAP[base][1] };
  }
  const fr = capFirst(translatePhrase(base, 0)).replace(/\s+/g, ' ').trim();
  const ar = translatePhrase(base, 1).replace(/\s+/g, ' ').trim();
  return { fr, ar };
}

const SUBSYSTEM_LABELS = {
  skeletal: { fr: 'système squelettique', ar: 'الجهاز الهيكلي' },
  joints: { fr: 'système articulaire', ar: 'الجهاز المفصلي' },
  muscular: { fr: 'système musculaire', ar: 'الجهاز العضلي' },
  cardiovascular: { fr: 'système cardiovasculaire', ar: 'الجهاز القلبي الوعائي' },
  lymphatic: { fr: 'système lymphatique', ar: 'الجهاز اللمفاوي' },
  nervous: { fr: 'système nerveux', ar: 'الجهاز العصبي' },
  sensory: { fr: 'organes des sens', ar: 'الأعضاء الحسية' },
  respiratory: { fr: 'appareil respiratoire', ar: 'الجهاز التنفسي' },
  digestive: { fr: 'appareil digestif', ar: 'الجهاز الهضمي' },
  urinary: { fr: 'appareil urinaire', ar: 'الجهاز البولي' },
  endocrine: { fr: 'système endocrinien', ar: 'جهاز الغدد الصماء' },
  reproductive: { fr: 'appareil reproducteur', ar: 'الجهاز التناسلي' },
  integumentary: { fr: 'tégument', ar: 'الجهاز اللحافي' },
};

const REGION_LABELS = {
  'head-neck': { fr: 'la tête et le cou', ar: 'الرأس والعنق' },
  'trunk-axial': { fr: 'le tronc et l’axe vertébral', ar: 'الجذع والمحور الفقري' },
  forelimb: { fr: 'le membre supérieur', ar: 'الطرف العلوي' },
  hindlimb: { fr: 'le membre inférieur', ar: 'الطرف السفلي' },
  'tail-pelvic': { fr: 'le bassin', ar: 'منطقة الحوض' },
  cardiorespiratory: { fr: 'la région cardiorespiratoire', ar: 'المنطقة القلبية التنفسية' },
  digestive: { fr: 'la cavité digestive', ar: 'الجهاز الهضمي' },
  urogenital: { fr: 'la région pelvienne et urogénitale', ar: 'المنطقة البولية التناسلية' },
  'nervous-sensory': { fr: 'le système nerveux et sensoriel', ar: 'الجهاز العصبي والحسي' },
  integument: { fr: 'le revêtement cutané', ar: 'الجلد والغلاف الخارجي' },
};

const SUBSYSTEM_FUNCTIONS = {
  skeletal: {
    fr: 'Participe au soutien mécanique du squelette, à la protection des organes et aux leviers articulaires.',
    ar: 'يسهم في الإسناد الهيكلي للجسم وحماية الأعضاء وتشكيل روافع الحركة.',
  },
  joints: {
    fr: 'Stabilise la jonction osseuse, guide l’amplitude du mouvement et absorbe les contraintes mécaniques.',
    ar: 'يثبّت الاتصال العظمي ويوجّه مدى الحركة ويمتص الضغوط الميكانيكية.',
  },
  muscular: {
    fr: 'Produit une force contractile orientée qui mobilise ou stabilise les segments osseux associés.',
    ar: 'ينتج قوة انقباضية موجّهة لتحريك العظام أو تثبيت المفاصل المرتبطة.',
  },
  cardiovascular: {
    fr: 'Assure le transport ciblé du sang oxygéné ou veineux au sein de la circulation humaine.',
    ar: 'يؤمّن نقل الدم الشرياني أو الوريدي ضمن الدورة الدموية البشرية.',
  },
  lymphatic: {
    fr: 'Draine la lymphe tissulaire et participe à la surveillance immunitaire régionale.',
    ar: 'يصرّف اللمف النسيجي ويسهم في الدفاع والمراقبة المناعية الموضعية.',
  },
  nervous: {
    fr: 'Conduit et intègre les signaux nerveux moteurs, sensitifs ou autonomes de ce territoire.',
    ar: 'ينقل ويعالج الإشارات العصبية الحركية أو الحسية أو الذاتية في هذه المنطقة.',
  },
  sensory: {
    fr: 'Capte et transmet des informations sensorielles spécialisées vers l’encéphale.',
    ar: 'يستقبل الإشارات الحسية المتخصصة وينقلها نحو المراكز الدماغية.',
  },
  respiratory: {
    fr: 'Conduit l’air inspiré ou participe aux échanges gazeux pulmonaires.',
    ar: 'يمرّر الهواء التنفسي أو يشارك في التبادل الغازي الرئوي.',
  },
  digestive: {
    fr: 'Intervient dans le transit, la digestion enzymatique ou l’absorption des nutriments.',
    ar: 'يسهم في نقل الطعام أو هضمه إنزيمياً أو امتصاص المغذيات.',
  },
  urinary: {
    fr: 'Participe à la filtration, au recueil ou au transport de l’urine.',
    ar: 'يشارك في ترشيح البول أو تجميعه أو نقله نحو الخارج.',
  },
  endocrine: {
    fr: 'Sécrète des hormones régulant le métabolisme, la croissance et l’équilibre interne.',
    ar: 'يفرز هرمونات تنظم الأيض والنمو والاتزان الداخلي.',
  },
  reproductive: {
    fr: 'Contribue à la fonction reproductrice et hormonale spécifique.',
    ar: 'يسهم في الوظيفة التناسلية والهرمونية المتخصصة.',
  },
  integumentary: {
    fr: 'Protège l’organisme des agressions extérieures et participe à la thermorégulation.',
    ar: 'يحمي الجسم من المؤثرات الخارجية ويسهم في تنظيم الحرارة.',
  },
};

const catalog = [];
const frStructures = {};
const arStructures = {};

// Insert curated Macro + Intermediate + Supplement entries first
for (const [id, texts] of Object.entries({ ...MACRO_TEXTS, ...INTERMEDIATE_TEXTS })) {
  if (!validMacroIds.has(id)) {
    throw new Error(`Text defined for unknown macro/intermediate id: ${id}`);
  }
  frStructures[id] = texts.fr;
  arStructures[id] = texts.ar;
}

// Verify every macroSpec has FR & AR text
for (const mid of validMacroIds) {
  if (!frStructures[mid] || !arStructures[mid]) {
    throw new Error(`Missing curated FR/AR text for macro/intermediate id: ${mid}`);
  }
}

// Process all 1,643 Z-Anatomy base structures
for (const b of bases) {
  const c = classify(b);
  if (!validMacroIds.has(c.parentId)) {
    throw new Error(`Invalid parentId ${c.parentId} for ${b.base}`);
  }

  const names = translateBaseName(b.base);
  const subFr = SUBSYSTEM_LABELS[c.subSystem].fr;
  const subAr = SUBSYSTEM_LABELS[c.subSystem].ar;
  const regFr = REGION_LABELS[c.region].fr;
  const regAr = REGION_LABELS[c.region].ar;
  const parentFr = frStructures[c.parentId].name;
  const parentAr = arStructures[c.parentId].name;
  const fnObj = SUBSYSTEM_FUNCTIONS[c.subSystem];

  catalog.push({
    id: b.id,
    glbMod: b.glbMod,
    rawBase: b.base,
    latinName: b.la,
    system: c.system,
    subSystem: c.subSystem,
    region: c.region,
    parentId: c.parentId,
    ...(c.sexVariant ? { sexVariant: c.sexVariant } : {}),
  });

  frStructures[b.id] = {
    name: names.fr,
    location: `Région : ${regFr} — rattaché à « ${parentFr} » (${subFr}).`,
    function: fnObj.fr,
    importance: `Structure anatomique humaine (${b.la}) appartenant au groupe ${parentFr}.`,
    levels: {
      beginner: `${names.fr} : élément détaillé du groupe « ${parentFr} ».`,
      intermediate: `Subdivision anatomique rattachée à ${parentFr} dans ${regFr}.`,
      advanced: `${names.fr} (${b.la}) — élément individuel du ${subFr} intégré à ${parentFr}.`,
    },
  };

  arStructures[b.id] = {
    name: names.ar,
    location: `الموقع: ${regAr} — يتبع لمجموعة «${parentAr}» (${subAr}).`,
    function: fnObj.ar,
    importance: `بنية تشريحية بشرية (${b.la}) ضمن ${parentAr}.`,
    levels: {
      beginner: `${names.ar}: جزء تفصيلي يتبع لمجموعة «${parentAr}».`,
      intermediate: `تقسيم تشريحي دقيق مرتبط بـ«${parentAr}» في ${regAr}.`,
      advanced: `${names.ar} (${b.la}) — بنية منفردة ضمن ${subAr} تندرج تحت ${parentAr}.`,
    },
  };
}

// 1. Emit src/anatomy/humanZaCatalog.ts
const catalogTs = `import type {
  AnatomicalRegionId,
  AnatomicalSystemId,
  HumanGlbModuleKey,
  HumanSubSystemId,
  HumanVariant,
} from '../types/anatomy';

export interface HumanZaCatalogEntry {
  id: string;
  glbMod: HumanGlbModuleKey;
  rawBase: string;
  latinName: string;
  system: AnatomicalSystemId;
  subSystem: HumanSubSystemId;
  region: AnatomicalRegionId;
  parentId: string;
  sexVariant?: HumanVariant;
}

export const HUMAN_ZA_CATALOG: HumanZaCatalogEntry[] = ${JSON.stringify(catalog, null, 2)};

const ZA_BASE_MAP = new Map<string, HumanZaCatalogEntry>();
for (const entry of HUMAN_ZA_CATALOG) {
  ZA_BASE_MAP.set(entry.rawBase.toLowerCase(), entry);
}

export function resolveHumanZaEntry(rawZaName: string): HumanZaCatalogEntry | undefined {
  const cleaned = rawZaName.trim().replace(/\\.(l|r)$/i, '').trim().toLowerCase();
  return ZA_BASE_MAP.get(cleaned);
}
`;

fs.writeFileSync(path.join(root, 'src/anatomy/humanZaCatalog.ts'), catalogTs, 'utf8');
fs.writeFileSync(
  path.join(root, 'src/i18n/locales/fr/human_anatomy.json'),
  JSON.stringify({ structures: frStructures }, null, 2) + '\n',
  'utf8',
);
fs.writeFileSync(
  path.join(root, 'src/i18n/locales/ar/human_anatomy.json'),
  JSON.stringify({ structures: arStructures }, null, 2) + '\n',
  'utf8',
);

console.log(`Emitted ${catalog.length} Z-Anatomy entries + ${validMacroIds.size} Macro/Intermediate/Supplement entries.`);
console.log(`Total Human structures in FR/AR JSON: ${Object.keys(frStructures).length} / ${Object.keys(arStructures).length}`);
