import * as THREE from 'three';
import type { AnatomicalSystemId, QualityLevel } from '../types/anatomy';
import type {
  TissueKind,
  TissueMaterialCache,
  TissueSurfaceVariant,
} from './materials';

// =====================================================================
// COMMON FROG (Rana temporaria) — Anatomical Coordinate Frame & Shared Helpers
// Frame matching Anatomia Atlas (Dog, Cat, Cow, Horse):
//   Y up, floor y = 0, facing -Z (snout -Z, vent +Z), left -X, right +X
// Display scale: S = 6.5x metric 140 mm reference SVL -> ~0.95 m display SVL
// =====================================================================

export const S = 6.5;

/** Convert normalized rig coords (forward +Z, left +X) to Atlas frame (forward -Z, left -X). */
export const P = (x: number, y: number, z: number): [number, number, number] => [
  -x * S,
  y * S,
  -z * S,
];

export interface SegConfig {
  radial: number;
  tubular: number;
  sphereU: number;
  sphereV: number;
  bodyRings: number;
  bodySegs: number;
}

export function getSegs(quality: QualityLevel): SegConfig {
  switch (quality) {
    case 'low':
      return { radial: 8, tubular: 12, sphereU: 14, sphereV: 10, bodyRings: 22, bodySegs: 20 };
    case 'medium':
      return { radial: 12, tubular: 18, sphereU: 20, sphereV: 14, bodyRings: 32, bodySegs: 28 };
    case 'high':
      return { radial: 16, tubular: 24, sphereU: 28, sphereV: 20, bodyRings: 42, bodySegs: 36 };
  }
}

export function addFrogMesh(
  parent: THREE.Group,
  geometry: THREE.BufferGeometry,
  cache: TissueMaterialCache,
  kind: TissueKind,
  hexColor: string,
  hasVertexColor: boolean,
  hasFibre: boolean,
  surfaceVariant: TissueSurfaceVariant,
  structureId: string,
  system: AnatomicalSystemId,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
): THREE.Mesh {
  const mat = cache.get(kind, hexColor, hasVertexColor, hasFibre, surfaceVariant);
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.structureId = structureId;
  mesh.userData.system = system;
  mesh.userData.tissueKind = kind;
  mesh.userData.baseColorHex = hexColor;
  mesh.userData.hasVertexColor = hasVertexColor;
  mesh.userData.hasFibre = hasFibre;
  mesh.userData.surfaceVariant = surfaceVariant;
  mesh.userData.baseMaterial = mat;
  mesh.layers.enable(1);
  parent.add(mesh);
  return mesh;
}

// Key anatomical landmarks (Atlas frame: -Z forward, -X left, +Y up)
export const FROG_J = {
  // Axial spine (vent -> sacral hump -> atlas -> skull -> snout)
  vent: P(0, 0.020, -0.054),
  sacrum: P(0, 0.0365, -0.029),
  v7: P(0, 0.0405, -0.019),
  v6: P(0, 0.043, -0.010),
  v5: P(0, 0.045, -0.001),
  v4: P(0, 0.0465, 0.007),
  v3: P(0, 0.0478, 0.014),
  v2: P(0, 0.049, 0.020),
  atlas: P(0, 0.050, 0.0255),
  occiput: P(0, 0.0512, 0.0295),
  craniumMid: P(0, 0.053, 0.055),
  snout: P(0, 0.0475, 0.090),
  jawHinge: (side: number) => P(side * 0.0245, 0.0415, 0.0315),
  jawTip: P(0, 0.0415, 0.081),
  eye: (side: number) => P(side * 0.0165, 0.0605, 0.052),
  tympanum: (side: number) => P(side * 0.0268, 0.0505, 0.0345),
  naris: (side: number) => P(side * 0.0085, 0.0535, 0.0825),

  // Forelimbs (side = +1 left in rig => -X in Atlas; -1 right => +X)
  scapTop: (s: number) => P(s * 0.014, 0.052, 0.012),
  shoulder: (s: number) => P(s * 0.0195, 0.032, 0.017),
  elbow: (s: number) => P(s * 0.033, 0.019, 0.008),
  wrist: (s: number) => P(s * 0.0255, 0.006, 0.016),
  palm: (s: number) => P(s * 0.0245, 0.0036, 0.027),

  // Hindlimbs (natural Z-fold crouching posture)
  hip: (s: number) => P(s * 0.012, 0.026, -0.044),
  knee: (s: number) => P(s * 0.0425, 0.034, 0.003),
  ankle: (s: number) => P(s * 0.0295, 0.010, -0.058),
  metatarsalBase: (s: number) => P(s * 0.0415, 0.0046, -0.022),
};

export const MANUS_ANGLES = [-0.44, -0.11, 0.22, 0.56];
export const MANUS_LENS = [0.019, 0.026, 0.023, 0.017];

export const PES_ANGLES = [-0.1, 0.14, 0.36, 0.58, 0.82];
export const PES_LENS = [0.027, 0.039, 0.051, 0.065, 0.047];

export interface FrogSectionSample {
  zWorld: number;
  yc: number;
  hw: number;
  hTop: number;
  hBot: number;
  foldStrength: number;
  snoutMix: number;
}

/**
 * Shared continuous torso-to-snout cross-section profile across zRig in [-0.056, 0.0915].
 * Used by both `frog-skin-body` and `frog-skin-head` so the neck junction is seamlessly
 * continuous with identical contour geometry.
 */
export function sampleUnifiedBodyProfile(zRig: number): FrogSectionSample {
  const zMin = -0.056;
  const zNeck = 0.025;
  const zMax = 0.0915;

  if (zRig <= zNeck) {
    const u = THREE.MathUtils.clamp((zRig - zMin) / (zNeck - zMin), 0, 1);
    const arch = Math.sin(u * Math.PI * 0.92);
    const hump = Math.exp(-Math.pow((u - 0.33) / 0.16, 2)); // characteristic sacral angle hump
    const neckBlend = THREE.MathUtils.smoothstep(u, 0.72, 1.0);
    return {
      zWorld: -zRig * S,
      yc: THREE.MathUtils.lerp(0.0205 + 0.0135 * Math.sin(u * Math.PI * 0.75) + 0.004 * hump, 0.0425, neckBlend) * S,
      hw: THREE.MathUtils.lerp(0.0135 + 0.024 * Math.pow(Math.max(0.02, arch), 0.55), 0.0332, neckBlend) * S,
      hTop: THREE.MathUtils.lerp(0.0105 + 0.0125 * Math.pow(Math.max(0.02, arch), 0.58) + 0.0048 * hump, 0.0172, neckBlend) * S,
      hBot: THREE.MathUtils.lerp(0.0085 + 0.0145 * Math.pow(Math.max(0.02, arch), 0.62), 0.0165, neckBlend) * S,
      foldStrength: THREE.MathUtils.smoothstep(u, 0.12, 0.25) * (1 - THREE.MathUtils.smoothstep(u, 0.85, 1.0)) * 0.015,
      snoutMix: 0,
    };
  }

  const u = THREE.MathUtils.clamp((zRig - zNeck) / (zMax - zNeck), 0, 1);
  // Broad jaw-hinge flare near u=0.14, then smooth parabolic snout taper
  const jawFlare = Math.exp(-Math.pow((u - 0.14) / 0.16, 2)) * 0.0035;
  const taper = Math.pow(Math.max(0.004, 1 - Math.pow(u, 1.65) * 0.965), 0.6);
  const yc = THREE.MathUtils.lerp(0.0425, 0.0475, Math.pow(u, 0.75)) * S;
  const hw = (0.0332 * taper + jawFlare) * S;
  const hTop = 0.0172 * Math.pow(Math.max(0.004, 1 - Math.pow(u, 1.75) * 0.95), 0.62) * S;
  const hBot = 0.0165 * Math.pow(Math.max(0.004, 1 - Math.pow(u, 1.6) * 0.95), 0.62) * S;

  return {
    zWorld: -zRig * S,
    yc,
    hw,
    hTop,
    hBot,
    foldStrength: (1 - THREE.MathUtils.smoothstep(u, 0, 0.45)) * 0.008,
    snoutMix: u,
  };
}
