import * as THREE from 'three';
import type { QualityLevel } from '../types/anatomy';
import type { TissueMaterialCache } from './materials';

function tagSupplementMesh(
  mesh: THREE.Mesh,
  structureId: string,
  system: 'skin' | 'organs',
  subSystem: 'integumentary' | 'reproductive',
  material: THREE.Material,
  sexVariant?: 'female' | 'male',
) {
  mesh.name = structureId;
  mesh.userData.structureId = structureId;
  mesh.userData.system = system;
  mesh.userData.subSystem = subSystem;
  mesh.userData.baseMaterial = material;
  if (sexVariant) {
    mesh.userData.sexVariant = sexVariant;
  }
  mesh.castShadow = system === 'organs';
  mesh.receiveShadow = true;
}

/**
 * Builds the procedural translucent human integumentary envelope
 * (body skin, scalp hair/eyebrows, and keratin nails) aligned directly to the
 * Z-Anatomy skeletal/muscular coordinate frame (standing neutral, rotated 180 deg Y
 * so anterior faces -Z, viewer's left / anatomical right is +X, height ~1.73 m).
 *
 * Reference Z-Anatomy landmarks (after rotateY180):
 * - Parietal bone: [±0.027, 1.661, 0.033]   - Frontal bone: [0, 1.634, -0.050]
 * - Mandible:      [0.000, 1.538, -0.044]   - Clavicle.r:   [0.083, 1.410, -0.001]
 * - Humerus.r:     [0.197, 1.248, 0.031]    - Radius.r:     [0.257, 0.965, 0.006]
 * - Scaphoid.r:    [0.272, 0.855, -0.018]   - Hip bone.r:   [0.066, 0.898, 0.012]
 * - Rectus abd.:   [±0.041, 1.109, -0.098]  - Sacrum:       [0.000, 0.927, 0.059]
 * - Femur.r:       [0.092, 0.657, 0.019]    - Patella.r:    [0.086, 0.443, -0.007]
 * - Tibia.r:       [0.075, 0.303, 0.034]    - Calcaneus.r:  [0.080, 0.041, 0.049]
 */
export function buildHumanSkinSupplement(
  tissueCache: TissueMaterialCache,
  quality: QualityLevel,
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'human-supplement-skin';

  const radialSegs = quality === 'high' ? 28 : quality === 'medium' ? 20 : 14;
  const heightSegs = quality === 'high' ? 20 : 12;

  const skinMat = tissueCache.get('skin', '#D9A789', false, false, 'human-skin');
  const hairMat = tissueCache.get('skin', '#3F2D22', false, false, 'default');
  const nailMat = tissueCache.get('bone', '#E8D5C8', false, false, 'default');

  const skinParts = new THREE.Group();
  skinParts.name = 'human-skin-body-group';

  const addSkinPart = (
    geom: THREE.BufferGeometry,
    pos: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    scale: [number, number, number] = [1, 1, 1],
  ) => {
    const mesh = new THREE.Mesh(geom, skinMat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    tagSupplementMesh(mesh, 'human-skin-body', 'skin', 'integumentary', skinMat);
    skinParts.add(mesh);
  };

  // Head & neck (covers Parietal y=1.661, Frontal z=-0.050, Mandible y=1.538)
  addSkinPart(
    new THREE.SphereGeometry(0.106, radialSegs, heightSegs),
    [0, 1.615, -0.004],
    [0, 0, 0],
    [0.86, 1.12, 1.04],
  );
  addSkinPart(new THREE.CylinderGeometry(0.058, 0.068, 0.145, radialSegs), [0, 1.465, 0.006]);

  // Torso profile (encloses Rectus abdominis z=-0.098 and Sacrum z=+0.059)
  const torsoPts = [
    new THREE.Vector2(0.002, 0.775),
    new THREE.Vector2(0.158, 0.83),
    new THREE.Vector2(0.176, 0.915),
    new THREE.Vector2(0.150, 1.055),
    new THREE.Vector2(0.168, 1.21),
    new THREE.Vector2(0.194, 1.35),
    new THREE.Vector2(0.148, 1.42),
    new THREE.Vector2(0.068, 1.445),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, radialSegs);
  torsoGeo.scale(1.06, 1.0, 0.76);
  addSkinPart(torsoGeo, [0, 0, -0.008]);

  // Bilateral upper & lower limbs aligned to Z-Anatomy bone centers
  for (const side of [-1, 1]) {
    const s = side;
    // Shoulder cap (around humeral head)
    addSkinPart(new THREE.SphereGeometry(0.066, 16, 12), [s * 0.192, 1.365, 0.02]);
    // Upper arm (Humerus at [±0.197, 1.248, 0.031])
    addSkinPart(
      new THREE.CylinderGeometry(0.052, 0.044, 0.30, 16),
      [s * 0.214, 1.225, 0.024],
      [-0.04, 0, s * 0.14],
    );
    // Forearm (Radius at [±0.257, 0.965, 0.006])
    addSkinPart(
      new THREE.CylinderGeometry(0.044, 0.032, 0.27, 16),
      [s * 0.254, 0.975, 0.004],
      [0.09, 0, s * 0.12],
    );
    // Hand palm (Scaphoid wrist at [±0.272, 0.855, -0.018])
    addSkinPart(
      new THREE.BoxGeometry(0.066, 0.112, 0.026),
      [s * 0.276, 0.798, -0.019],
      [0, 0, s * 0.06],
    );

    // Keratin fingernails
    const nailGeo = new THREE.BoxGeometry(0.011, 0.017, 0.005);
    for (let i = 0; i < 4; i++) {
      const nail = new THREE.Mesh(nailGeo, nailMat);
      nail.position.set(s * (0.258 + i * 0.013), 0.738, -0.030);
      tagSupplementMesh(nail, 'human-skin-nails', 'skin', 'integumentary', nailMat);
      root.add(nail);
    }

    // Thigh (Femur at [±0.092, 0.657, 0.019])
    addSkinPart(
      new THREE.CylinderGeometry(0.088, 0.060, 0.43, 18),
      [s * 0.096, 0.66, 0.016],
      [0.05, 0, -s * 0.02],
    );
    // Knee (Patella at [±0.086, 0.443, -0.007])
    addSkinPart(new THREE.SphereGeometry(0.058, 14, 12), [s * 0.086, 0.445, 0.012]);
    // Lower leg (Tibia at [±0.075, 0.303, 0.034])
    addSkinPart(
      new THREE.CylinderGeometry(0.059, 0.041, 0.39, 18),
      [s * 0.079, 0.245, 0.034],
      [0.02, 0, -s * 0.015],
    );
    // Foot (Calcaneus at [±0.080, 0.041, 0.049])
    addSkinPart(
      new THREE.SphereGeometry(0.048, 16, 12),
      [s * 0.080, 0.036, -0.022],
      [0, 0, 0],
      [0.86, 0.68, 2.05],
    );

    // Keratin toenails
    const toeNail = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.007, 0.014), nailMat);
    toeNail.position.set(s * 0.080, 0.024, -0.112);
    tagSupplementMesh(toeNail, 'human-skin-nails', 'skin', 'integumentary', nailMat);
    root.add(toeNail);
  }

  root.add(skinParts);

  // Scalp hair cap & eyebrows
  const scalpCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.110, radialSegs, heightSegs, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  scalpCap.position.set(0, 1.622, 0.002);
  scalpCap.scale.set(0.88, 1.12, 1.06);
  scalpCap.rotation.x = 0.24;
  tagSupplementMesh(scalpCap, 'human-skin-hair', 'skin', 'integumentary', hairMat);
  root.add(scalpCap);

  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.006, 0.008), hairMat);
    brow.position.set(side * 0.031, 1.624, -0.104);
    brow.rotation.z = side * -0.08;
    tagSupplementMesh(brow, 'human-skin-hair', 'skin', 'integumentary', hairMat);
    root.add(brow);
  }

  // Schematic 3-layer skin histological cross-section plaque on right lateral thigh
  // (epidermis outer, dermis middle, hypodermis inner) matching human-skin-layers.
  const epidermisMat = tissueCache.get('skin', '#D9A789', false, false, 'default');
  const dermisMat = tissueCache.get('organ', '#CD7F78', false, false, 'default');
  const hypodermisMat = tissueCache.get('organ', '#E6C26E', false, false, 'default');
  const layersPlaque = new THREE.Group();
  layersPlaque.name = 'human-skin-layers-plaque';
  layersPlaque.position.set(0.168, 0.66, 0.016);
  layersPlaque.rotation.z = -0.02;

  const hypodermisSlab = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.052, 0.042), hypodermisMat);
  hypodermisSlab.position.set(0, 0, 0);
  tagSupplementMesh(hypodermisSlab, 'human-skin-layers', 'skin', 'integumentary', hypodermisMat);
  layersPlaque.add(hypodermisSlab);

  const dermisSlab = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.052, 0.042), dermisMat);
  dermisSlab.position.set(0.0062, 0, 0);
  tagSupplementMesh(dermisSlab, 'human-skin-layers', 'skin', 'integumentary', dermisMat);
  layersPlaque.add(dermisSlab);

  const epidermisSlab = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.052, 0.042), epidermisMat);
  epidermisSlab.position.set(0.0102, 0, 0);
  tagSupplementMesh(epidermisSlab, 'human-skin-layers', 'skin', 'integumentary', epidermisMat);
  layersPlaque.add(epidermisSlab);

  root.add(layersPlaque);

  return root;
}

/**
 * Builds the procedural female pelvic reproductive supplement
 * (uterus, cervix, vagina, bilateral uterine tubes, ovaries, and external vulva)
 * aligned to the real Z-Anatomy pelvis so it sits strictly posterior-superior to the
 * urinary bladder (y=0.858, z=0.004) and anterior to the sacrum/sigmoid colon (z=0.057-0.059).
 */
export function buildHumanFemaleReproductiveSupplement(
  tissueCache: TissueMaterialCache,
  quality: QualityLevel,
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'human-supplement-female-reproductive';

  const segs = quality === 'high' ? 24 : 16;

  const uterusMat = tissueCache.get('organ', '#C96F6E', false, false, 'wet-organ');
  const cervixMat = tissueCache.get('organ', '#D48A88', false, false, 'wet-organ');
  const vaginaMat = tissueCache.get('organ', '#C57B84', false, false, 'wet-organ');
  const tubeMat = tissueCache.get('organ', '#D7958E', false, false, 'wet-organ');
  const ovaryMat = tissueCache.get('organ', '#E6D6C3', false, false, 'wet-organ');
  const vulvaMat = tissueCache.get('organ', '#B87274', false, false, 'wet-organ');

  // Uterus: anteverted/anteflexed pear-shaped organ posterior-superior to bladder
  const uterusPts = [
    new THREE.Vector2(0.002, -0.032),
    new THREE.Vector2(0.014, -0.022),
    new THREE.Vector2(0.021, 0.0),
    new THREE.Vector2(0.030, 0.022),
    new THREE.Vector2(0.026, 0.039),
    new THREE.Vector2(0.002, 0.048),
  ];
  const uterusGeo = new THREE.LatheGeometry(uterusPts, segs);
  const uterus = new THREE.Mesh(uterusGeo, uterusMat);
  uterus.position.set(0, 0.892, 0.028);
  uterus.rotation.x = 0.42; // tilt fundus anteriorly (-Z) over the urinary bladder dome
  uterus.scale.set(1.0, 1.0, 0.7);
  tagSupplementMesh(uterus, 'human-org-uterus', 'organs', 'reproductive', uterusMat, 'female');
  root.add(uterus);

  // Cervix: posterior to bladder neck, anterior to sacrum/rectum
  const cervix = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.014, 0.026, segs), cervixMat);
  cervix.position.set(0, 0.854, 0.036);
  cervix.rotation.x = 0.25;
  tagSupplementMesh(cervix, 'human-org-cervix', 'organs', 'reproductive', cervixMat, 'female');
  root.add(cervix);

  // Vaginal canal: descending anteroinferiorly toward perineal outlet
  const vagina = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.012, 0.078, segs), vaginaMat);
  vagina.position.set(0, 0.808, 0.024);
  vagina.rotation.x = -0.28;
  vagina.scale.set(1.12, 1.0, 0.7);
  tagSupplementMesh(vagina, 'human-org-vagina', 'organs', 'reproductive', vaginaMat, 'female');
  root.add(vagina);

  // External genitalia (vulva)
  const vulva = new THREE.Mesh(new THREE.SphereGeometry(0.022, segs, 14), vulvaMat);
  vulva.position.set(0, 0.768, 0.002);
  vulva.scale.set(0.84, 0.52, 1.24);
  tagSupplementMesh(vulva, 'human-org-vulva', 'organs', 'reproductive', vulvaMat, 'female');
  root.add(vulva);

  // Bilateral uterine (Fallopian) tubes & ovaries
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.022, 0.912, 0.022),
      new THREE.Vector3(side * 0.052, 0.914, 0.026),
      new THREE.Vector3(side * 0.068, 0.902, 0.034),
      new THREE.Vector3(side * 0.062, 0.888, 0.042),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 16, 0.0045, 10, false);
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tagSupplementMesh(tube, 'human-org-uterine-tubes', 'organs', 'reproductive', tubeMat, 'female');
    root.add(tube);

    const ovary = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 12), ovaryMat);
    ovary.position.set(side * 0.054, 0.886, 0.038);
    ovary.scale.set(1.32, 0.8, 0.74);
    tagSupplementMesh(ovary, 'human-org-ovaries', 'organs', 'reproductive', ovaryMat, 'female');
    root.add(ovary);
  }

  return root;
}
