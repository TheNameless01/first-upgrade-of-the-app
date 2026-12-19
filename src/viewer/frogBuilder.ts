import * as THREE from 'three';
import type { QualityLevel } from '../types/anatomy';
import type { TissueMaterialCache } from './materials';
import {
  FROG_J,
  MANUS_ANGLES,
  MANUS_LENS,
  PES_ANGLES,
  PES_LENS,
  P,
  S,
  type SegConfig,
  addFrogMesh,
  getSegs,
  sampleUnifiedBodyProfile,
} from './frogLandmarks';
import { buildFrogMuscles } from './frogMuscles';
import { buildFrogOrgans } from './frogOrgans';
import {
  fbm3,
  mergeSculptedGeometries,
  sculptContouredSheet,
  sculptFrogEyeball,
  sculptLoftAlongCurve,
  sculptOrganicBlob,
  weldLoopNormals,
} from './frogSculpt';
import { buildFrogSkeleton } from './frogSkeleton';

// Natural European Common Frog (Rana temporaria) pigment palette
const C_DORSAL = new THREE.Color('#6C683D');
const C_BLOTCH = new THREE.Color('#30251A');
const C_FOLD = new THREE.Color('#9E8F50');
const C_FLANK = new THREE.Color('#8D824E');
const C_BELLY = new THREE.Color('#EAE3CA');
const C_TEMPORAL = new THREE.Color('#251D15');
const C_WEB = new THREE.Color('#B5A572');
const C_WEB_EDGE = new THREE.Color('#8D7F52');

function sampleSkinColor(
  u: number,
  x: number,
  y: number,
  z: number,
  e: number,
  absS: number,
  isHead: boolean,
  out: THREE.Color,
): THREE.Color {
  const n = fbm3(x * 3.8, y * 2.5, z * 3.6);
  const fine = fbm3(x * 11.5, y * 9.0, z * 11.5);

  if (e < -0.14) {
    const bellyMix = THREE.MathUtils.clamp((-e - 0.14) / 0.52, 0, 1);
    out.copy(C_FLANK).lerp(C_BELLY, bellyMix);
    if (n > 0.11 && (!isHead || u < 0.72)) {
      out.lerp(C_BLOTCH, THREE.MathUtils.clamp((n - 0.11) * 1.6, 0, 0.25));
    }
    return out;
  }

  out.copy(C_DORSAL);
  // Dark dorsal marbling blotches + chevron pattern
  const chevron = Math.sin(z * 14 - Math.abs(x) * 8) * 0.14;
  const blotchSignal = n + chevron * 0.35 + fine * 0.2;
  if (blotchSignal > 0.08) {
    out.lerp(C_BLOTCH, THREE.MathUtils.clamp((blotchSignal - 0.08) * 3.1, 0, 0.88));
  }

  // Warm golden-ochre dorsolateral glandular folds
  if (!isHead && e > 0.34 && absS > 0.42 && absS < 0.68) {
    const foldMask = Math.exp(-Math.pow((absS - 0.55) / 0.09, 2));
    out.lerp(C_FOLD, foldMask * 0.72);
  }

  // Flank olive-tan gradient
  if (e < 0.28) {
    out.lerp(C_FLANK, ((0.28 - e) / 0.42) * 0.65);
  }

  if (isHead) {
    // Signature dark temporal mask (macula temporalis) surrounding tympanum behind eye
    if (u > 0.06 && u < 0.44 && e > -0.12 && e < 0.56 && absS > 0.64) {
      const maskStrength =
        Math.sin(((u - 0.06) / 0.38) * Math.PI) *
        THREE.MathUtils.smoothstep(absS, 0.64, 0.86);
      out.lerp(C_TEMPORAL, THREE.MathUtils.clamp(maskStrength * 0.92, 0, 0.92));
    }
    // Pale maxillary upper lip stripe (classic Rana temporaria trait!)
    if (u > 0.1 && u < 0.92 && e > -0.2 && e < 0.04 && absS > 0.75) {
      out.lerp(C_BELLY, 0.58);
    }
  }

  return out;
}

/**
 * Sculpts either the seamless trunk shell (`isHead = false`) or the sculpted head/snout shell (`isHead = true`)
 * from a shared cross-section profile with closed polar caps, brow ridges, nostrils, mouth cleft, and warts.
 */
function buildSculptedTorsoOrHead(
  isHead: boolean,
  rings: number,
  segs: number,
): THREE.BufferGeometry {
  const zMin = isHead ? 0.0245 : -0.056;
  const zMax = isHead ? 0.0915 : 0.0258;

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const col = new THREE.Color();

  const eyeL = FROG_J.eye(1);
  const tympL = FROG_J.tympanum(1);
  const narisL = FROG_J.naris(1);

  for (let i = 0; i <= rings; i++) {
    const u = i / rings;
    const zRig = THREE.MathUtils.lerp(zMin, zMax, u);
    const sec = sampleUnifiedBodyProfile(zRig);

    // Subtle hidden bevel at the internal overlap lip so head & body fit flush without z-fighting
    let collarScale = 1;
    if (!isHead && zRig > 0.025) {
      collarScale = THREE.MathUtils.lerp(1.0, 0.975, (zRig - 0.025) / 0.0008);
    }

    // Smooth dome cap taper at posterior vent (u -> 0 on body) & rounded snout tip (u -> 1 on head)
    let endTaper = 1;
    if (!isHead && u < 0.06) {
      endTaper = Math.max(0.04, Math.sin((u / 0.06) * (Math.PI / 2)));
    }
    if (isHead && u > 0.92) {
      endTaper = Math.max(0.03, Math.cos(((u - 0.92) / 0.08) * (Math.PI / 2)));
    }

    for (let j = 0; j <= segs; j++) {
      const v = j / segs;
      const theta = v * Math.PI * 2;
      const e = Math.cos(theta); // +1 dorsal, -1 ventral
      const s = Math.sin(theta); // -1 left (-X), +1 right (+X)
      const absS = Math.abs(s);

      // Slight parabolic snout flattening dorsally & broader jaw shelf on head
      const dorsalPow = isHead ? THREE.MathUtils.lerp(0.88, 1.12, u) : 0.88;
      const vertShape =
        e >= 0 ? sec.hTop * Math.pow(e, dorsalPow) : -sec.hBot * Math.pow(-e, 0.68);
      const widthMod = e < 0 ? 1.0 + 0.08 * (1 + e) : 1.0 - 0.14 * e * e;

      let y = sec.yc + vertShape * collarScale * endTaper;
      let x = s * sec.hw * widthMod * collarScale * endTaper;
      const z = sec.zWorld;

      // Paired dorsolateral glandular folds along trunk back
      if (sec.foldStrength > 0 && e > 0.34 && absS > 0.38 && absS < 0.72) {
        const ridge = Math.exp(-Math.pow((absS - 0.55) / 0.095, 2));
        y += sec.foldStrength * ridge;
      }

      // Scattered organic dorsal warts & subtle skin micro-sculpture
      if (!isHead && e > 0.12 && u > 0.08 && u < 0.94) {
        const wart = Math.max(0, fbm3(x * 18, y * 18, z * 18) - 0.12);
        y += wart * 0.018;
      }

      if (isHead) {
        const ax = Math.abs(x);
        // Sculpted overhanging supraorbital brow & fleshy orbital cradle around bulging eyes
        const dEye = Math.hypot(ax - Math.abs(eyeL[0]), z - eyeL[2]);
        if (e > 0.15 && dEye < 0.095) {
          const browRing = Math.exp(-Math.pow((dEye - 0.056) / 0.028, 2)) * 0.018;
          const socketDip = Math.exp(-Math.pow(dEye / 0.044, 2)) * -0.012;
          y += browRing + socketDip;
        }

        // Raised narial mounds + recessed nostril dimple near snout
        const dNaris = Math.hypot(ax - Math.abs(narisL[0]), z - narisL[2]);
        if (e > 0.15 && dNaris < 0.032) {
          const rim = Math.exp(-Math.pow((dNaris - 0.013) / 0.008, 2)) * 0.007;
          const pit = Math.exp(-Math.pow(dNaris / 0.006, 2)) * -0.006;
          y += rim + pit;
        }

        // Recessed circular tympanic pit behind eye
        const dTymp = Math.hypot(y - tympL[1], z - tympL[2]);
        if (absS > 0.65 && dTymp < 0.068) {
          const pit = Math.exp(-Math.pow(dTymp / 0.048, 2)) * 0.011;
          x -= Math.sign(x) * pit;
        }

        // Mouth cleft sulcus & subtle labial lip ridge wrapping around jaw margin
        if (u > 0.08 && u < 0.96 && e > -0.25 && e < 0.14) {
          const cleft = Math.exp(-Math.pow((e + 0.08) / 0.055, 2));
          const upperLip = Math.exp(-Math.pow((e - 0.02) / 0.05, 2)) * 0.006;
          x += Math.sign(x) * (upperLip - cleft * 0.007);
        }
      }

      positions.push(x, y, z);
      sampleSkinColor(u, x, y, z, e, absS, isHead, col);
      // Darken nostril pits slightly inside vertex color
      if (isHead && e > 0.2 && Math.hypot(Math.abs(x) - Math.abs(narisL[0]), z - narisL[2]) < 0.008) {
        col.lerp(C_TEMPORAL, 0.72);
      }
      colors.push(col.r, col.g, col.b);
      uvs.push(u * 2.2, v * 2.2);
    }
  }

  const row = segs + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + j + 1;
      const d = i * row + j + 1;
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  weldLoopNormals(geo, rings, segs);
  return geo;
}

/** Builds a continuous sculpted hindlimb sleeve from hip pocket through thigh, flexed knee, muscular calf, ankle, and tarsus. */
function buildContinuousHindlimb(s: number, seg: SegConfig): THREE.BufferGeometry {
  const hip = FROG_J.hip(s);
  const knee = FROG_J.knee(s);
  const ankle = FROG_J.ankle(s);
  const meta = FROG_J.metatarsalBase(s);

  const hipMid: [number, number, number] = [
    hip[0] - s * 0.014,
    hip[1] + 0.008,
    hip[2] - 0.012,
  ];
  const kneePre: [number, number, number] = [
    knee[0] + s * 0.016,
    knee[1] + 0.004,
    knee[2] + 0.036,
  ];
  const kneePost: [number, number, number] = [
    knee[0] + s * 0.012,
    knee[1] - 0.006,
    knee[2] + 0.044,
  ];
  const calfMid: [number, number, number] = [
    (knee[0] + ankle[0]) * 0.5 - s * 0.006,
    (knee[1] + ankle[1]) * 0.5 + 0.006,
    (knee[2] + ankle[2]) * 0.5,
  ];
  const heel: [number, number, number] = [
    ankle[0] + s * 0.004,
    ankle[1] + 0.002,
    ankle[2] - 0.014,
  ];

  const col = new THREE.Color();

  return sculptLoftAlongCurve(
    [hip, hipMid, kneePre, knee, kneePost, calfMid, ankle, heel, meta],
    {
      tubularSegments: seg.bodyRings + 6,
      radialSegments: Math.max(10, seg.radial + 2),
      upHint: new THREE.Vector3(0, 1, 0),
      uvScale: [2.4, 1.2],
      profile: (u, _t, cosT, sinT) => {
        // Broad muscular hip root fairing into trunk (u=0..0.14), thick thigh (0.14..0.38),
        // slightly pinched knee flexure (0.42), massive gastrocnemius calf (0.58), tapered ankle/tarsus (0.8..1.0)
        let r: number;
        if (u < 0.36) {
          const f = u / 0.36;
          r = THREE.MathUtils.lerp(0.112, 0.072, f) + 0.016 * Math.sin(f * Math.PI);
        } else if (u < 0.48) {
          // Smooth flexed knee patellar contour
          r = THREE.MathUtils.lerp(0.072, 0.068, (u - 0.36) / 0.12);
        } else if (u < 0.8) {
          // Swollen muscular gastrocnemius belly peaking near u=0.58 then tapering to ankle
          const f = (u - 0.48) / 0.32;
          r = 0.068 * (1 - f * 0.46) + 0.02 * Math.sin(f * Math.PI);
        } else {
          // Ankle heel -> elongated tarsus
          const f = (u - 0.8) / 0.2;
          r = THREE.MathUtils.lerp(0.042, 0.031, f);
        }
        return [r * 1.04 * cosT, r * 0.88 * sinT];
      },
      colorFn: (u, _t, pos, _cosT, sinT) => {
        // Dorsal leg barring (classic dark transverse bands across Rana temporaria thighs & calves!)
        const ventral = sinT < -0.25 ? (-sinT - 0.25) / 0.75 : 0;
        col.copy(C_DORSAL);
        const barPhase = Math.sin(u * Math.PI * 11 + fbm3(pos.x * 12, pos.y * 8, pos.z * 12) * 1.5);
        if (barPhase > 0.35 && sinT > -0.15) {
          col.lerp(C_BLOTCH, THREE.MathUtils.clamp((barPhase - 0.35) * 1.45, 0, 0.82));
        }
        if (ventral > 0) {
          col.lerp(C_BELLY, ventral * 0.85);
        }
        return col;
      },
      capDome: 0.38,
    },
  );
}

/** Builds a continuous sculpted forelimb sleeve from flared shoulder cuff through arm, flexed elbow, and wrist. */
function buildContinuousForelimb(s: number, seg: SegConfig): THREE.BufferGeometry {
  const sh = FROG_J.shoulder(s);
  const el = FROG_J.elbow(s);
  const wr = FROG_J.wrist(s);
  const col = new THREE.Color();

  return sculptLoftAlongCurve(
    [
      [sh[0] + s * 0.02, sh[1] + 0.012, sh[2]],
      sh,
      [(sh[0] + el[0]) * 0.5, (sh[1] + el[1]) * 0.5, (sh[2] + el[2]) * 0.5],
      el,
      [(el[0] + wr[0]) * 0.5, (el[1] + wr[1]) * 0.5 + 0.004, (el[2] + wr[2]) * 0.5],
      wr,
    ],
    {
      tubularSegments: seg.tubular + 6,
      radialSegments: Math.max(8, seg.radial),
      upHint: new THREE.Vector3(0, 1, 0),
      uvScale: [1.6, 1.0],
      profile: (u, _t, cosT, sinT) => {
        const cuff = u < 0.2 ? 0.016 * (1 - u / 0.2) : 0;
        const forearmSwell = Math.exp(-Math.pow((u - 0.65) / 0.14, 2)) * 0.008;
        const r = THREE.MathUtils.lerp(0.056, 0.031, u) + cuff + forearmSwell;
        return [r * cosT, r * 0.9 * sinT];
      },
      colorFn: (u, _t, pos, _cosT, sinT) => {
        col.copy(C_DORSAL);
        const bar = Math.sin(u * Math.PI * 7 + fbm3(pos.x * 10, pos.y * 10, pos.z * 10));
        if (bar > 0.35 && sinT > -0.1) {
          col.lerp(C_BLOTCH, 0.72);
        }
        if (sinT < -0.25) {
          col.lerp(C_BELLY, ((-sinT - 0.25) / 0.75) * 0.85);
        }
        return col;
      },
      capDome: 0.4,
    },
  );
}

/** Builds scalloped veined interdigital webbing membranes between adjacent hind toes. */
function buildSculptedWebbing(toeCurves: [number, number, number][][], webReach = 0.82): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const c = new THREE.Color();
  let vIdx = 0;

  for (let t = 0; t < toeCurves.length - 1; t++) {
    const cA = new THREE.CatmullRomCurve3(toeCurves[t].map((p) => new THREE.Vector3(...p)));
    const cB = new THREE.CatmullRomCurve3(toeCurves[t + 1].map((p) => new THREE.Vector3(...p)));
    const steps = 8;
    const cols = 4; // cross-span strips for smooth concave scalloped curve!
    const base = vIdx;

    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const pA = cA.getPointAt(f * webReach);
      const pB = cB.getPointAt(f * webReach);
      // Concave scallop deepens toward distal margin (f -> 1)
      const scallopDepth = Math.pow(f, 1.8) * 0.24;
      const pMidPull = cA
        .getPointAt(Math.max(0, f * webReach * (1 - scallopDepth)))
        .lerp(cB.getPointAt(Math.max(0, f * webReach * (1 - scallopDepth))), 0.5);

      for (let j = 0; j <= cols; j++) {
        const s = j / cols;
        const arch = Math.sin(s * Math.PI);
        const pos = pA.clone().lerp(pB, s).lerp(pMidPull, arch * 0.85);
        pos.y += arch * 0.0025;
        positions.push(pos.x, pos.y, pos.z);
        uvs.push(s, f);
        c.copy(C_WEB).lerp(C_WEB_EDGE, f * 0.55);
        colors.push(c.r, c.g, c.b);
        vIdx++;
      }
    }

    const row = cols + 1;
    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < cols; j++) {
        const a = base + i * row + j;
        const b = a + 1;
        const cV = base + (i + 1) * row + j;
        const d = cV + 1;
        indices.push(a, cV, b, b, cV, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the complete museum-specimen Common Frog (Rana temporaria) multi-layer 3D anatomy:
 *   1. Skeleton (frogSkeleton.ts — 16 leaf structures)
 *   2. Muscles (frogMuscles.ts — 9 leaf structures with GLSL _fibre striations & tendons)
 *   3. Internal Organs (frogOrgans.ts — 30 leaf structures incl. 3-chambered heart)
 *   4. Skin & External Morphology (7 leaf structures — total 62 leaf structures)
 */
export function buildProceduralFrog(
  cache: TissueMaterialCache,
  quality: QualityLevel,
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'creature-frog';
  const seg = getSegs(quality);

  // Build Internal Anatomical Layers
  buildFrogSkeleton(root, cache, seg);
  buildFrogMuscles(root, cache, seg);
  buildFrogOrgans(root, cache, seg);

  // Build External Skin & Sensory Layer (layer-skin)
  const skin = new THREE.Group();
  skin.name = 'layer-skin';
  root.add(skin);

  // 1. Trunk Skin (frog-skin-body)
  addFrogMesh(
    skin,
    buildSculptedTorsoOrHead(false, seg.bodyRings, seg.bodySegs),
    cache,
    'skin',
    '#FFFFFF',
    true,
    false,
    'frog-skin',
    'frog-skin-body',
    'skin',
  );

  // 2. Broad Sculpted Head, Supraorbital Brows, Nares & Temporal Mask (frog-skin-head)
  addFrogMesh(
    skin,
    buildSculptedTorsoOrHead(true, Math.max(18, Math.round(seg.bodyRings * 0.8)), seg.bodySegs),
    cache,
    'skin',
    '#FFFFFF',
    true,
    false,
    'frog-skin',
    'frog-skin-head',
    'skin',
  );

  // 3. Bulging Dorsolateral Eyes — Single Azimuth-Mapped Golden Iris & Horizontal Pupil + Fleshy Eyelid Collar (frog-skin-eyes)
  for (const s of [-1, 1]) {
    const ec = FROG_J.eye(s);
    const outDir = new THREE.Vector3(-s * 0.86, 0.36, -0.34).normalize();

    // Fleshy upper & lower eyelid cup hugging eyeball
    const lidGeo = sculptOrganicBlob({
      uSegs: seg.sphereU,
      vSegs: seg.sphereV,
      deform: (d, out) => {
        out.set(d.x * 0.056, d.y * 0.048, d.z * 0.06);
      },
    });
    addFrogMesh(
      skin,
      lidGeo,
      cache,
      'skin',
      '#585332',
      false,
      false,
      'frog-skin',
      'frog-skin-eyes',
      'skin',
      [ec[0] + s * 0.008, ec[1] - 0.006, ec[2] + 0.004],
    );

    // Glossy textured golden-iris eyeball with horizontal elliptical pupil
    const eyeGeo = sculptFrogEyeball(0.049, outDir, seg.sphereU, seg.sphereV);
    addFrogMesh(
      skin,
      eyeGeo,
      cache,
      'skin',
      '#FFFFFF',
      false,
      false,
      'frog-eye',
      'frog-skin-eyes',
      'skin',
      [ec[0] - s * 0.01, ec[1] + 0.005, ec[2] - 0.006],
    );
  }

  // 4. Flush Circular Tympanic Membranes with Peripheral Annulus & Umbo (frog-skin-tympanum)
  for (const s of [-1, 1]) {
    const tc = FROG_J.tympanum(s);
    const tympGeo = sculptOrganicBlob({
      uSegs: seg.sphereU,
      vSegs: Math.max(8, seg.sphereV - 2),
      deform: (d, out) => {
        // Disc oriented facing laterally (-s * X) with raised annular rim & subtle umbo bump
        const radial = Math.hypot(d.y, d.z);
        const umbo = Math.exp(-Math.pow(radial / 0.25, 2)) * 0.005;
        const rim = Math.exp(-Math.pow((radial - 0.85) / 0.14, 2)) * 0.004;
        out.set(d.x * 0.009 + Math.sign(d.x) * (umbo + rim), d.y * 0.048, d.z * 0.052);
      },
    });
    addFrogMesh(
      skin,
      tympGeo,
      cache,
      'skin',
      '#5C452E',
      false,
      false,
      'frog-skin',
      'frog-skin-tympanum',
      'skin',
      tc,
      [0.08, -s * 0.24, s * 0.14],
    );
  }

  // 5. Gular Vocal Sac Floor with Natural Throat Pleats (frog-skin-vocal-sac)
  const vocalCol = new THREE.Color('#E8DFC2');
  const vocalDark = new THREE.Color('#C5BA98');
  const tmpVCol = new THREE.Color();
  const vocalGeo = sculptContouredSheet(
    14,
    18,
    (u, v, outPos, outN) => {
      const zRig = THREE.MathUtils.lerp(0.028, 0.078, u);
      const prof = sampleUnifiedBodyProfile(zRig);
      const xNorm = v * 2 - 1;
      const x = xNorm * prof.hw * 0.84;
      const dome = Math.sin(u * Math.PI) * (1 - xNorm * xNorm * 0.78);
      const pleats = Math.cos(xNorm * Math.PI * 5) * 0.003 * dome;
      const y = prof.yc - prof.hBot * 0.9 - dome * 0.014 + pleats;
      outPos.set(x, y, -zRig * S);
      outN.set(xNorm * 0.3, -0.95, 0).normalize();
      return 0.007 * (1 - 0.2 * Math.abs(xNorm));
    },
    (u, v) => {
      const xNorm = v * 2 - 1;
      const crease = 0.5 + 0.5 * Math.cos(xNorm * Math.PI * 5);
      tmpVCol.copy(vocalCol).lerp(vocalDark, (1 - crease) * 0.32 * Math.sin(u * Math.PI));
      return tmpVCol;
    },
  );
  addFrogMesh(skin, vocalGeo, cache, 'skin', '#FFFFFF', true, false, 'frog-skin', 'frog-skin-vocal-sac', 'skin');

  // 6. Forelimb Skin, Articulated 4-Finger Hands & Male Nuptial Pads
  for (const s of [-1, 1]) {
    addFrogMesh(
      skin,
      buildContinuousForelimb(s, seg),
      cache,
      'skin',
      '#FFFFFF',
      true,
      false,
      'frog-skin',
      'frog-skin-body',
      'skin',
    );

    const w = FROG_J.wrist(s);
    const handGeos: THREE.BufferGeometry[] = [];
    // Broad sculpted palm cushion
    handGeos.push(
      sculptOrganicBlob({
        uSegs: 10,
        vSegs: 8,
        deform: (d, out) => out.set(d.x * 0.032, d.y * 0.015, d.z * 0.034),
      }).translate(w[0] - s * 0.002, w[1] - 0.01, w[2] - 0.016),
    );
    for (let d = 0; d < 4; d++) {
      const ang = MANUS_ANGLES[d] * s;
      const dLen = MANUS_LENS[d] * S;
      const mid: [number, number, number] = [
        w[0] - Math.sin(ang) * dLen * 0.52,
        w[1] - 0.015,
        w[2] - Math.cos(ang) * dLen * 0.52,
      ];
      const tip: [number, number, number] = [
        w[0] - Math.sin(ang) * dLen,
        0.011,
        w[2] - Math.cos(ang) * dLen,
      ];
      handGeos.push(
        sculptLoftAlongCurve([w, mid, tip], {
          tubularSegments: 10,
          radialSegments: 8,
          profile: (u, _t, cosT, sinT) => {
            // Subarticular tubercle swell at u=0.52 + rounded distal toe pad at u=0.92
            const jointSwell = Math.exp(-Math.pow((u - 0.52) / 0.1, 2)) * 0.0035;
            const pad = Math.exp(-Math.pow((u - 0.92) / 0.1, 2)) * 0.004;
            const r = THREE.MathUtils.lerp(0.0145, 0.0095, u) + jointSwell + pad;
            return [r * cosT, r * 0.8 * sinT];
          },
          capDome: 0.48,
        }),
      );
    }
    addFrogMesh(
      skin,
      mergeSculptedGeometries(handGeos),
      cache,
      'skin',
      '#7B7447',
      false,
      false,
      'frog-skin',
      'frog-skin-webbed-feet',
      'skin',
    );

    // Male Nuptial Thumb Pad (Callus nuptialis) sculpted flush along inner digit I (frog-skin-nuptial-pads — Advanced)
    const ang0 = MANUS_ANGLES[0] * s;
    const nupGeo = sculptOrganicBlob({
      uSegs: 12,
      vSegs: 10,
      deform: (d, out) => {
        const gran = 1 + 0.08 * Math.sin(d.x * 20) * Math.cos(d.z * 20);
        out.set(d.x * 0.019 * gran, d.y * 0.013 * gran, d.z * 0.028 * gran);
      },
    });
    addFrogMesh(
      skin,
      nupGeo,
      cache,
      'skin',
      '#2B231B',
      false,
      false,
      'frog-skin',
      'frog-skin-nuptial-pads',
      'skin',
      [w[0] - Math.sin(ang0) * 0.056, 0.024, w[2] - Math.cos(ang0) * 0.056],
      [0, ang0, 0],
    );
  }

  // 7. Continuous Sculpted Hindlimbs & 5-Toed Webbed Feet
  for (const s of [-1, 1]) {
    addFrogMesh(
      skin,
      buildContinuousHindlimb(s, seg),
      cache,
      'skin',
      '#FFFFFF',
      true,
      false,
      'frog-skin',
      'frog-skin-body',
      'skin',
    );

    const m0 = FROG_J.metatarsalBase(s);
    const footToeGeos: THREE.BufferGeometry[] = [];
    const toeCurves: [number, number, number][][] = [];

    for (let d = 0; d < 5; d++) {
      const ang = PES_ANGLES[d] * s;
      const dLen = PES_LENS[d] * S;
      const mid: [number, number, number] = [
        m0[0] - Math.sin(ang) * dLen * 0.5,
        0.018,
        m0[2] - Math.cos(ang) * dLen * 0.5,
      ];
      const tip: [number, number, number] = [
        m0[0] - Math.sin(ang) * dLen,
        0.01,
        m0[2] - Math.cos(ang) * dLen,
      ];
      toeCurves.push([m0, mid, tip]);

      footToeGeos.push(
        sculptLoftAlongCurve([m0, mid, tip], {
          tubularSegments: 10,
          radialSegments: 8,
          profile: (u, _t, cosT, sinT) => {
            const j1 = Math.exp(-Math.pow((u - 0.38) / 0.08, 2)) * 0.003;
            const j2 = Math.exp(-Math.pow((u - 0.72) / 0.08, 2)) * 0.0025;
            const pad = Math.exp(-Math.pow((u - 0.94) / 0.08, 2)) * 0.004;
            const r = THREE.MathUtils.lerp(0.014, 0.0085, u) + j1 + j2 + pad;
            return [r * cosT, r * 0.78 * sinT];
          },
          capDome: 0.48,
        }),
      );
    }

    addFrogMesh(
      skin,
      mergeSculptedGeometries(footToeGeos),
      cache,
      'skin',
      '#787043',
      false,
      false,
      'frog-skin',
      'frog-skin-webbed-feet',
      'skin',
    );
    addFrogMesh(
      skin,
      buildSculptedWebbing(toeCurves, 0.84),
      cache,
      'skin',
      '#FFFFFF',
      true,
      false,
      'frog-membrane',
      'frog-skin-webbed-feet',
      'skin',
    );
  }

  return root;
}
