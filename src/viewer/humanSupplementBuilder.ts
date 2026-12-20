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
 * (body skin, scalp hair/eyebrows, and keratin nails) scaled to a ~1.72 m
 * standing anatomical neutral figure facing -Z.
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

  // Head & neck
  addSkinPart(new THREE.SphereGeometry(0.105, radialSegs, heightSegs), [0, 1.59, -0.01], [0, 0, 0], [0.88, 1.12, 0.96]);
  addSkinPart(new THREE.CylinderGeometry(0.056, 0.064, 0.13, radialSegs), [0, 1.44, 0.005]);

  // Torso (anatomical profile lathe)
  const torsoPts = [
    new THREE.Vector2(0.002, 0.80),
    new THREE.Vector2(0.155, 0.84),
    new THREE.Vector2(0.172, 0.92),
    new THREE.Vector2(0.145, 1.04),
    new THREE.Vector2(0.158, 1.18),
    new THREE.Vector2(0.188, 1.32),
    new THREE.Vector2(0.142, 1.40),
    new THREE.Vector2(0.062, 1.43),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, radialSegs);
  torsoGeo.scale(1.06, 1.0, 0.68);
  addSkinPart(torsoGeo, [0, 0, 0.005]);

  // Bilateral upper limbs
  for (const side of [-1, 1]) {
    const s = side;
    // Shoulder cap
    addSkinPart(new THREE.SphereGeometry(0.062, 16, 12), [s * 0.215, 1.34, 0.01]);
    // Upper arm
    addSkinPart(new THREE.CylinderGeometry(0.049, 0.042, 0.30, 16), [s * 0.242, 1.19, 0.005], [0, 0, s * 0.12]);
    // Forearm
    addSkinPart(new THREE.CylinderGeometry(0.041, 0.031, 0.26, 16), [s * 0.278, 0.94, -0.01], [0.05, 0, s * 0.1]);
    // Hand palm
    addSkinPart(new THREE.BoxGeometry(0.068, 0.11, 0.024), [s * 0.295, 0.77, -0.015], [0, 0, s * 0.08]);

    // Keratin fingernails
    const nailGeo = new THREE.BoxGeometry(0.011, 0.018, 0.005);
    for (let i = 0; i < 4; i++) {
      const nail = new THREE.Mesh(nailGeo, nailMat);
      nail.position.set(s * (0.274 + i * 0.013), 0.708, -0.025);
      tagSupplementMesh(nail, 'human-skin-nails', 'skin', 'integumentary', nailMat);
      root.add(nail);
    }

    // Thigh
    addSkinPart(new THREE.CylinderGeometry(0.082, 0.056, 0.43, 18), [s * 0.098, 0.65, 0.005], [0, 0, -s * 0.03]);
    // Knee
    addSkinPart(new THREE.SphereGeometry(0.055, 14, 12), [s * 0.09, 0.44, -0.005]);
    // Lower leg
    addSkinPart(new THREE.CylinderGeometry(0.056, 0.038, 0.39, 18), [s * 0.088, 0.24, 0.01]);
    // Foot
    addSkinPart(new THREE.SphereGeometry(0.048, 16, 12), [s * 0.088, 0.036, -0.055], [0, 0, 0], [0.85, 0.68, 2.0]);

    // Keratin toenails
    const toeNail = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.007, 0.014), nailMat);
    toeNail.position.set(s * 0.088, 0.025, -0.142);
    tagSupplementMesh(toeNail, 'human-skin-nails', 'skin', 'integumentary', nailMat);
    root.add(toeNail);
  }

  root.add(skinParts);

  // Scalp hair cap & eyebrows
  const scalpCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.109, radialSegs, heightSegs, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  scalpCap.position.set(0, 1.596, -0.005);
  scalpCap.scale.set(0.9, 1.12, 0.99);
  scalpCap.rotation.x = 0.22;
  tagSupplementMesh(scalpCap, 'human-skin-hair', 'skin', 'integumentary', hairMat);
  root.add(scalpCap);

  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.006, 0.008), hairMat);
    brow.position.set(side * 0.032, 1.612, -0.098);
    brow.rotation.z = side * -0.08;
    tagSupplementMesh(brow, 'human-skin-hair', 'skin', 'integumentary', hairMat);
    root.add(brow);
  }

  return root;
}

/**
 * Builds the procedural female pelvic reproductive supplement
 * (uterus, cervix, vagina, bilateral uterine tubes, ovaries, and external vulva)
 * visible when Human variant is set to "female".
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

  // Uterus (pear-shaped pelvic organ centered between bladder and rectum)
  const uterusPts = [
    new THREE.Vector2(0.002, -0.035),
    new THREE.Vector2(0.015, -0.025),
    new THREE.Vector2(0.022, 0.0),
    new THREE.Vector2(0.032, 0.024),
    new THREE.Vector2(0.028, 0.042),
    new THREE.Vector2(0.002, 0.052),
  ];
  const uterusGeo = new THREE.LatheGeometry(uterusPts, segs);
  const uterus = new THREE.Mesh(uterusGeo, uterusMat);
  uterus.position.set(0, 0.895, -0.008);
  uterus.rotation.x = -0.35;
  uterus.scale.set(1.0, 1.0, 0.72);
  tagSupplementMesh(uterus, 'human-org-uterus', 'organs', 'reproductive', uterusMat, 'female');
  root.add(uterus);

  // Cervix
  const cervix = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.028, segs), cervixMat);
  cervix.position.set(0, 0.858, 0.004);
  cervix.rotation.x = -0.22;
  tagSupplementMesh(cervix, 'human-org-cervix', 'organs', 'reproductive', cervixMat, 'female');
  root.add(cervix);

  // Vagina
  const vagina = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.013, 0.075, segs), vaginaMat);
  vagina.position.set(0, 0.816, 0.012);
  vagina.rotation.x = -0.14;
  vagina.scale.set(1.15, 1.0, 0.72);
  tagSupplementMesh(vagina, 'human-org-vagina', 'organs', 'reproductive', vaginaMat, 'female');
  root.add(vagina);

  // External genitalia (vulva)
  const vulva = new THREE.Mesh(new THREE.SphereGeometry(0.024, segs, 14), vulvaMat);
  vulva.position.set(0, 0.774, -0.012);
  vulva.scale.set(0.85, 0.55, 1.25);
  tagSupplementMesh(vulva, 'human-org-vulva', 'organs', 'reproductive', vulvaMat, 'female');
  root.add(vulva);

  // Bilateral uterine (Fallopian) tubes & ovaries
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.026, 0.922, -0.014),
      new THREE.Vector3(side * 0.056, 0.926, -0.012),
      new THREE.Vector3(side * 0.074, 0.914, -0.002),
      new THREE.Vector3(side * 0.068, 0.896, 0.01),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 16, 0.005, 10, false);
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tagSupplementMesh(tube, 'human-org-uterine-tubes', 'organs', 'reproductive', tubeMat, 'female');
    root.add(tube);

    const ovary = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), ovaryMat);
    ovary.position.set(side * 0.058, 0.892, 0.006);
    ovary.scale.set(1.35, 0.82, 0.75);
    tagSupplementMesh(ovary, 'human-org-ovaries', 'organs', 'reproductive', ovaryMat, 'female');
    root.add(ovary);
  }

  return root;
}
