import * as THREE from 'three';
import type { TissueMaterialCache } from './materials';
import {
  FROG_J,
  MANUS_ANGLES,
  MANUS_LENS,
  P,
  PES_ANGLES,
  PES_LENS,
  S,
  type SegConfig,
  addFrogMesh,
} from './frogLandmarks';
import {
  mergeSculptedGeometries,
  sculptContouredSheet,
  sculptLoftAlongCurve,
  sculptLongBone,
  sculptOrganicBlob,
} from './frogSculpt';

const BONE = '#EFE6D2';
const BONE_DARK = '#DECFA8';
const CARTILAGE = '#C8DCE6';

/** Builds a sculpted vertebra with spool centrum, open neural arch canal, spine, and flat transverse processes. */
function buildSculptedVertebra(
  pos: [number, number, number],
  tpLen: number,
  tpSweepZ: number,
  isSacral: boolean,
  seg: SegConfig,
): THREE.BufferGeometry {
  const rSeg = Math.max(8, Math.round(seg.radial * 0.75));
  const parts: THREE.BufferGeometry[] = [];

  // 1. Procoelous spool-shaped centrum
  const cLen = isSacral ? 0.021 : 0.017;
  parts.push(
    sculptLoftAlongCurve(
      [
        [pos[0], pos[1], pos[2] - cLen],
        [pos[0], pos[1], pos[2]],
        [pos[0], pos[1], pos[2] + cLen],
      ],
      {
        tubularSegments: 6,
        radialSegments: rSeg,
        upHint: new THREE.Vector3(0, 1, 0),
        profile: (u, _t, cosT, sinT) => {
          const flare = 1 + 0.24 * Math.pow(Math.abs(u - 0.5) * 2, 1.5);
          const rx = (isSacral ? 0.026 : 0.022) * flare;
          const ry = (isSacral ? 0.021 : 0.018) * flare;
          return [rx * cosT, ry * sinT];
        },
        capDome: 0.25,
      },
    ),
  );

  // 2. Arched neural pedicles + lamina enclosing a real neural canal
  const archR = isSacral ? 0.028 : 0.025;
  parts.push(
    sculptLoftAlongCurve(
      [
        [pos[0] - archR * 0.85, pos[1] + 0.004, pos[2]],
        [pos[0] - archR * 0.75, pos[1] + 0.026, pos[2] + 0.002],
        [pos[0], pos[1] + 0.036, pos[2] + 0.005],
        [pos[0] + archR * 0.75, pos[1] + 0.026, pos[2] + 0.002],
        [pos[0] + archR * 0.85, pos[1] + 0.004, pos[2]],
      ],
      {
        tubularSegments: 10,
        radialSegments: Math.max(6, rSeg - 2),
        upHint: new THREE.Vector3(0, 0, -1),
        profile: (u, _t, cosT, sinT) => {
          const crown = 1 + 0.22 * Math.exp(-Math.pow((u - 0.5) / 0.18, 2));
          return [0.0085 * cosT, 0.012 * crown * sinT];
        },
        capDome: 0.3,
      },
    ),
  );

  // 3. Caudally sloped spinous process
  parts.push(
    sculptLongBone(
      [pos[0], pos[1] + 0.028, pos[2] + 0.004],
      [pos[0], pos[1] + (isSacral ? 0.038 : 0.043), pos[2] + 0.016],
      { rProx: 0.0085, rShaft: 0.0055, rDist: 0.0065, tubularSegments: 6, radialSegments: 6 },
    ),
  );

  // 4. Swept flattened blade-like transverse processes (or wide sacral diapophyses)
  for (const s of [-1, 1]) {
    const start: [number, number, number] = [pos[0] - s * 0.016, pos[1] + 0.013, pos[2]];
    const mid: [number, number, number] = [
      pos[0] - s * tpLen * S * 0.55,
      pos[1] + 0.007,
      pos[2] + tpSweepZ * 0.45,
    ];
    const tip: [number, number, number] = [
      pos[0] - s * tpLen * S,
      pos[1] - (isSacral ? 0.005 : 0.009),
      pos[2] + tpSweepZ,
    ];
    parts.push(
      sculptLoftAlongCurve([start, mid, tip], {
        tubularSegments: 7,
        radialSegments: Math.max(6, rSeg - 2),
        upHint: new THREE.Vector3(0, 1, 0),
        profile: (u, _t, cosT, sinT) => {
          const width = isSacral ? 0.011 + 0.012 * u : 0.0095 - 0.0025 * u;
          const thick = isSacral ? 0.009 - 0.002 * u : 0.0065 - 0.0022 * u;
          return [thick * cosT, width * sinT];
        },
        capDome: 0.35,
      }),
    );
  }

  return mergeSculptedGeometries(parts);
}

/** Builds a fenestrated ranid cranium with orbital windows, frontoparietal table, nasal capsules, squamosal T-braces, and occipital condyles. */
function buildSculptedCranium(seg: SegConfig): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const rSeg = Math.max(8, Math.round(seg.radial * 0.8));

  // 1. Horseshoe Premaxilla–Maxilla–Quadratojugal upper jaw arcade
  const jawPts: [number, number, number][] = [
    P(-0.0245, 0.042, 0.0315),
    P(-0.0205, 0.0435, 0.056),
    P(-0.0115, 0.045, 0.077),
    P(0, 0.0462, 0.083),
    P(0.0115, 0.045, 0.077),
    P(0.0205, 0.0435, 0.056),
    P(0.0245, 0.042, 0.0315),
  ];
  parts.push(
    sculptLoftAlongCurve(jawPts, {
      tubularSegments: seg.tubular + 6,
      radialSegments: rSeg,
      upHint: new THREE.Vector3(0, 1, 0),
      profile: (u, _t, cosT, sinT) => {
        const arch = Math.sin(u * Math.PI);
        const h = 0.013 + 0.008 * arch;
        const w = 0.01 + 0.004 * arch;
        return [h * cosT, w * sinT];
      },
      capDome: 0.35,
    }),
  );

  // 2. Frontoparietal dorsal cranial table (curved flat plate with sagittal sulcus)
  parts.push(
    sculptContouredSheet(
      14,
      10,
      (u, v, outPos, outN) => {
        const zRig = THREE.MathUtils.lerp(0.03, 0.072, u);
        const halfSpan = THREE.MathUtils.lerp(0.012, 0.0068, Math.pow(u, 0.85)) * S;
        const xNorm = v * 2 - 1;
        const x = xNorm * halfSpan;
        const sagittalGroove = -0.0045 * Math.exp(-Math.pow(xNorm / 0.22, 2));
        const supraCrest = 0.005 * Math.exp(-Math.pow((Math.abs(xNorm) - 0.85) / 0.18, 2));
        const y = THREE.MathUtils.lerp(0.0565, 0.054, u) * S + sagittalGroove + supraCrest;
        outPos.set(x, y, -zRig * S);
        outN.set(0, 1, 0);
        return 0.0065 * (1 - 0.25 * Math.abs(xNorm));
      },
    ),
  );

  // 3. Ventral Sphenethmoid & Parasphenoid dagger keel (leaving true open orbits!)
  parts.push(
    sculptContouredSheet(
      12,
      8,
      (u, v, outPos, outN) => {
        const zRig = THREE.MathUtils.lerp(0.031, 0.075, u);
        const oticCross = Math.exp(-Math.pow((u - 0.18) / 0.12, 2)) * 0.014;
        const halfSpan = (0.0055 + oticCross) * S * (1 - u * 0.25);
        const x = (v * 2 - 1) * halfSpan;
        const y = THREE.MathUtils.lerp(0.0475, 0.0485, u) * S;
        outPos.set(x, y, -zRig * S);
        outN.set(0, 1, 0);
        return 0.0055;
      },
    ),
  );

  // 4. Lateral cranial braincase walls + Paired Nasal Bones + Otic Capsules + T-Squamosal Braces + Occipital Condyles
  for (const s of [-1, 1]) {
    // Braincase sidewall bridging frontoparietal down to parasphenoid
    parts.push(
      sculptLoftAlongCurve(
        [P(s * 0.0065, 0.052, 0.033), P(s * 0.0055, 0.052, 0.052), P(s * 0.0048, 0.051, 0.07)],
        {
          tubularSegments: 8,
          radialSegments: rSeg,
          upHint: new THREE.Vector3(0, 1, 0),
          profile: (u, _t, cosT, sinT) => {
            const h = 0.022 * (1 - 0.2 * u);
            const w = 0.011;
            return [h * cosT, w * sinT];
          },
          capDome: 0.3,
        },
      ),
    );

    // Paired triangular Nasal bone roofing narial capsule & preorbital rim
    parts.push(
      sculptLoftAlongCurve(
        [P(s * 0.003, 0.0535, 0.072), P(s * 0.0095, 0.051, 0.077), P(s * 0.016, 0.046, 0.07)],
        {
          tubularSegments: 6,
          radialSegments: 6,
          profile: (u, _t, cosT, sinT) => {
            const r = 0.013 * (1 - 0.3 * u);
            return [r * 0.55 * cosT, r * 1.15 * sinT];
          },
          capDome: 0.35,
        },
      ),
    );

    // Prootic / Exoccipital Otic Wing extending laterally behind orbit
    parts.push(
      sculptLoftAlongCurve(
        [P(s * 0.007, 0.0515, 0.034), P(s * 0.016, 0.052, 0.035), P(s * 0.023, 0.0505, 0.034)],
        {
          tubularSegments: 6,
          radialSegments: rSeg,
          upHint: new THREE.Vector3(0, 1, 0),
          profile: (u, _t, cosT, sinT) => {
            const swell = 1 + 0.25 * Math.sin(u * Math.PI);
            return [0.018 * swell * cosT, 0.016 * swell * sinT];
          },
          capDome: 0.38,
        },
      ),
    );

    // T-shaped Squamosal descending ramus + Pterygoid strut to quadrate jaw hinge
    parts.push(
      sculptLongBone(P(s * 0.0225, 0.051, 0.035), FROG_J.jawHinge(s), {
        rProx: 0.012,
        rShaft: 0.0085,
        rDist: 0.012,
        bowAmp: 0.008,
        bowDir: [-s, 0.2, 0.4],
        tubularSegments: 8,
        radialSegments: 8,
      }),
    );
    // Pterygoid ventral arch bridging maxilla to jaw hinge & otic base
    parts.push(
      sculptLoftAlongCurve(
        [P(s * 0.018, 0.0445, 0.056), P(s * 0.013, 0.0465, 0.042), FROG_J.jawHinge(s)],
        {
          tubularSegments: 8,
          radialSegments: 6,
          profile: (_u, _t, cosT, sinT) => [0.0065 * cosT, 0.009 * sinT],
          capDome: 0.3,
        },
      ),
    );

    // Paired Occipital Condyles (dicondylic atlanto-occipital joint)
    parts.push(
      sculptOrganicBlob({
        uSegs: 10,
        vSegs: 8,
        deform: (d, out) => out.set(d.x * 0.015, d.y * 0.013, d.z * 0.018),
      }).translate(...P(s * 0.0046, 0.05, 0.0288)),
    );
  }

  return mergeSculptedGeometries(parts);
}

/** Builds the complete articulated Frog skeletal layer (`layer-skeleton`). */
export function buildFrogSkeleton(
  root: THREE.Group,
  cache: TissueMaterialCache,
  seg: SegConfig,
): void {
  const skel = new THREE.Group();
  skel.name = 'layer-skeleton';
  root.add(skel);

  // 1. Fenestrated Cranium (frog-skel-skull)
  addFrogMesh(skel, buildSculptedCranium(seg), cache, 'bone', BONE, false, false, 'default', 'frog-skel-skull', 'skeleton');

  // 2. Toothless Mandibular Arch (frog-skel-mandible)
  const mandPts: [number, number, number][] = [
    FROG_J.jawHinge(-1),
    P(-0.0195, 0.0405, 0.055),
    P(-0.0105, 0.041, 0.074),
    FROG_J.jawTip,
    P(0.0105, 0.041, 0.074),
    P(0.0195, 0.0405, 0.055),
    FROG_J.jawHinge(1),
  ];
  const mandGeo = sculptLoftAlongCurve(mandPts, {
    tubularSegments: seg.tubular + 4,
    radialSegments: seg.radial,
    upHint: new THREE.Vector3(0, 1, 0),
    profile: (u, _t, cosT, sinT) => {
      const arch = Math.sin(u * Math.PI);
      const flare = 1 + 0.35 * (1 - arch); // wider retroarticular hinge
      return [0.0095 * flare * cosT, 0.0085 * (0.9 + 0.25 * arch) * sinT];
    },
    capDome: 0.4,
  });
  addFrogMesh(skel, mandGeo, cache, 'bone', BONE_DARK, false, false, 'default', 'frog-skel-mandible', 'skeleton');

  // 3. Y-Shaped Hyoid Apparatus (frog-skel-hyoid — Advanced)
  const hyoidParts: THREE.BufferGeometry[] = [];
  hyoidParts.push(
    sculptContouredSheet(10, 10, (u, v, outPos, outN) => {
      const zRig = THREE.MathUtils.lerp(0.034, 0.056, u);
      // Concave waisted shield plate with alary wing flare at u ~ 0.65
      const alary = Math.exp(-Math.pow((u - 0.62) / 0.22, 2)) * 0.0035;
      const halfW = (0.0072 + alary - 0.002 * Math.sin(u * Math.PI)) * S;
      const x = (v * 2 - 1) * halfW;
      const y = (0.0355 + 0.0012 * Math.sin(u * Math.PI)) * S;
      outPos.set(x, y, -zRig * S);
      outN.set(0, 1, 0);
      return 0.0045;
    }),
  );
  for (const s of [-1, 1]) {
    // Slender anterior curved hyalia horns sweeping toward otic capsules
    hyoidParts.push(
      sculptLoftAlongCurve(
        [P(s * 0.006, 0.036, 0.054), P(s * 0.011, 0.039, 0.044), P(s * 0.012, 0.048, 0.032)],
        {
          tubularSegments: 8,
          radialSegments: 6,
          profile: (u, _t, cosT, sinT) => {
            const r = 0.0052 * (1 - 0.32 * u);
            return [r * cosT, r * sinT];
          },
          capDome: 0.35,
        },
      ),
    );
    // Divergent bony posteromedial processes (thyrohyals) flanking glottis
    hyoidParts.push(
      sculptLongBone(P(s * 0.0042, 0.035, 0.035), P(s * 0.0085, 0.037, 0.024), {
        rProx: 0.0068,
        rShaft: 0.0046,
        rDist: 0.0075,
        tubularSegments: 6,
        radialSegments: 6,
      }),
    );
  }
  addFrogMesh(
    skel,
    mergeSculptedGeometries(hyoidParts),
    cache,
    'bone',
    CARTILAGE,
    false,
    false,
    'default',
    'frog-skel-hyoid',
    'skeleton',
  );

  // 4. Atlas Cervical Vertebra I (frog-skel-atlas)
  const atlasParts: THREE.BufferGeometry[] = [];
  atlasParts.push(
    sculptLoftAlongCurve(
      [
        [FROG_J.atlas[0] - 0.024, FROG_J.atlas[1] - 0.006, FROG_J.atlas[2]],
        [FROG_J.atlas[0] - 0.025, FROG_J.atlas[1] + 0.018, FROG_J.atlas[2]],
        [FROG_J.atlas[0], FROG_J.atlas[1] + 0.029, FROG_J.atlas[2] + 0.002],
        [FROG_J.atlas[0] + 0.025, FROG_J.atlas[1] + 0.018, FROG_J.atlas[2]],
        [FROG_J.atlas[0] + 0.024, FROG_J.atlas[1] - 0.006, FROG_J.atlas[2]],
        [FROG_J.atlas[0], FROG_J.atlas[1] - 0.016, FROG_J.atlas[2]],
        [FROG_J.atlas[0] - 0.024, FROG_J.atlas[1] - 0.006, FROG_J.atlas[2]],
      ],
      {
        tubularSegments: 12,
        radialSegments: 8,
        upHint: new THREE.Vector3(0, 0, -1),
        profile: (_u, _t, cosT, sinT) => [0.0095 * cosT, 0.011 * sinT],
        capStart: false,
        capEnd: false,
      },
    ),
  );
  addFrogMesh(
    skel,
    mergeSculptedGeometries(atlasParts),
    cache,
    'bone',
    BONE_DARK,
    false,
    false,
    'default',
    'frog-skel-atlas',
    'skeleton',
  );

  // 5. Trunk Vertebrae II–VIII with Neural Canals & Blade Transverse Processes (frog-skel-vertebrae)
  const trunkSpecs = [
    { pos: FROG_J.v2, tpLen: 0.012, sweep: 0.004 },
    { pos: FROG_J.v3, tpLen: 0.0185, sweep: 0.01 },
    { pos: FROG_J.v4, tpLen: 0.0215, sweep: 0.012 },
    { pos: FROG_J.v5, tpLen: 0.0165, sweep: 0.008 },
    { pos: FROG_J.v6, tpLen: 0.015, sweep: 0.006 },
    { pos: FROG_J.v7, tpLen: 0.014, sweep: 0.002 },
    { pos: P(0, 0.0385, -0.024), tpLen: 0.0135, sweep: -0.004 }, // v8
  ];
  const trunkVertGeos = trunkSpecs.map((v) =>
    buildSculptedVertebra(v.pos, v.tpLen, v.sweep, false, seg),
  );
  addFrogMesh(
    skel,
    mergeSculptedGeometries(trunkVertGeos),
    cache,
    'bone',
    BONE,
    false,
    false,
    'default',
    'frog-skel-vertebrae',
    'skeleton',
  );

  // 6. Sacral Vertebra IX with Wide Sacral Diapophyses (frog-skel-sacrum)
  addFrogMesh(
    skel,
    buildSculptedVertebra(FROG_J.sacrum, 0.016, 0.012, true, seg),
    cache,
    'bone',
    BONE_DARK,
    false,
    false,
    'default',
    'frog-skel-sacrum',
    'skeleton',
  );

  // 7. Keeled Urostyle (frog-skel-urostyle)
  const uroGeo = sculptLoftAlongCurve(
    [
      FROG_J.sacrum,
      P(0, 0.029, -0.041),
      FROG_J.vent,
    ],
    {
      tubularSegments: 12,
      radialSegments: seg.radial,
      upHint: new THREE.Vector3(0, 1, 0),
      profile: (u, theta, cosT, sinT) => {
        const taper = 1 - 0.62 * u;
        // Sharp dorsal keel crest at top (cosT > 0 -> cos(theta) = +1 along normal if upHint=+Y -> check binormal vs normal)
        const dorsalKeel = Math.max(0, -sinT) * 0.016 * (1 - u * 0.72);
        const crest = Math.pow(Math.max(0, Math.sin(theta * 0.5)), 2) * 0.002;
        return [
          (0.015 * taper + crest) * cosT,
          (0.016 * taper + dorsalKeel) * sinT,
        ];
      },
      capDome: 0.4,
    },
  );
  addFrogMesh(skel, uroGeo, cache, 'bone', BONE, false, false, 'default', 'frog-skel-urostyle', 'skeleton');

  // 8. Firmisternal Pectoral Girdle: Sternum + Clavicles + Coracoids + Scapulae + Suprascapulae (frog-skel-pectoral)
  const pectParts: THREE.BufferGeometry[] = [];
  // Omosternum + Epicoracoid + Fan-shaped Xiphisternum sternal plate
  pectParts.push(
    sculptContouredSheet(14, 8, (u, v, outPos, outN) => {
      const zRig = THREE.MathUtils.lerp(0.003, 0.027, u);
      const xiphFlare = u < 0.25 ? 0.009 * (1 - u / 0.25) : 0;
      const omoTaper = u > 0.72 ? 0.004 * (1 - (u - 0.72) / 0.28) : 0.0055;
      const halfW = (omoTaper + xiphFlare) * S;
      const x = (v * 2 - 1) * halfW;
      const y = THREE.MathUtils.lerp(0.0255, 0.0305, u) * S;
      outPos.set(x, y, -zRig * S);
      outN.set(0, 1, 0);
      return 0.005;
    }),
  );
  for (const s of [-1, 1]) {
    // Curved anterior Clavicle
    pectParts.push(
      sculptLongBone(P(s * 0.003, 0.0295, 0.022), FROG_J.shoulder(s), {
        rProx: 0.0085,
        rShaft: 0.0068,
        rDist: 0.011,
        bowAmp: 0.012,
        bowDir: [0, -0.3, -1],
        tubularSegments: 8,
        radialSegments: 8,
      }),
    );
    // Stout hourglass Coracoid
    pectParts.push(
      sculptLongBone(P(s * 0.004, 0.0245, 0.011), FROG_J.shoulder(s), {
        rProx: 0.014,
        rShaft: 0.0095,
        rDist: 0.015,
        bowAmp: 0.006,
        bowDir: [0, -1, 0.2],
        tubularSegments: 8,
        radialSegments: 8,
      }),
    );
    // Waisted Scapula blade ascending to dorsal trunk
    pectParts.push(
      sculptLongBone(FROG_J.shoulder(s), FROG_J.scapTop(s), {
        rProx: 0.017,
        rShaft: 0.012,
        rDist: 0.021,
        bowAmp: 0.015,
        bowDir: [-s, 0.3, 0],
        tubularSegments: 8,
        radialSegments: 8,
      }),
    );
    // Curved fan-shaped cartilaginous Suprascapula hugging dorsal ribless space
    pectParts.push(
      sculptContouredSheet(8, 8, (u, v, outPos, outN) => {
        const scapA = new THREE.Vector3(...FROG_J.scapTop(s));
        const dorsalMid = new THREE.Vector3(...P(s * 0.007, 0.05, 0.01));
        const pCenter = scapA.clone().lerp(dorsalMid, u);
        pCenter.y += Math.sin(u * Math.PI) * 0.006 - 0.01;
        const zSpan = (0.034 + 0.022 * u) * (v - 0.5);
        outPos.set(pCenter.x, pCenter.y, pCenter.z + zSpan);
        outN.set(-s * 0.45, 0.88, 0).normalize();
        return 0.005 * (1 - 0.3 * u);
      }),
    );
  }
  addFrogMesh(
    skel,
    mergeSculptedGeometries(pectParts),
    cache,
    'bone',
    BONE,
    false,
    false,
    'default',
    'frog-skel-pectoral',
    'skeleton',
  );

  // 9. Forelimbs (Humerus, fused Radioulna with double-shaft sulcus, 4-finger Manus)
  for (const s of [-1, 1]) {
    addFrogMesh(
      skel,
      sculptLongBone(FROG_J.shoulder(s), FROG_J.elbow(s), {
        rProx: 0.019,
        rShaft: 0.012,
        rDist: 0.017,
        bowAmp: 0.01,
        bowDir: [0, 0.3, -1],
        tubularSegments: 10,
        radialSegments: seg.radial,
      }),
      cache,
      'bone',
      BONE,
      false,
      false,
      'default',
      'frog-skel-humerus',
      'skeleton',
    );
    addFrogMesh(
      skel,
      sculptLongBone(FROG_J.elbow(s), FROG_J.wrist(s), {
        rProx: 0.016,
        rShaft: 0.011,
        rDist: 0.014,
        fusedSulcus: 0.28,
        bowAmp: 0.007,
        bowDir: [-s * 0.4, 0.6, 0.4],
        tubularSegments: 10,
        radialSegments: seg.radial,
      }),
      cache,
      'bone',
      BONE,
      false,
      false,
      'default',
      'frog-skel-radio-ulna',
      'skeleton',
    );

    const manusParts: THREE.BufferGeometry[] = [];
    manusParts.push(
      sculptOrganicBlob({
        uSegs: 10,
        vSegs: 8,
        deform: (d, out) => out.set(d.x * 0.019, d.y * 0.013, d.z * 0.017),
      }).translate(...FROG_J.wrist(s)),
    );
    const w = FROG_J.wrist(s);
    for (let d = 0; d < 4; d++) {
      const ang = MANUS_ANGLES[d] * s;
      const dLen = MANUS_LENS[d] * S * 0.92;
      const p1: [number, number, number] = [
        w[0] - Math.sin(ang) * dLen * 0.52,
        w[1] - 0.016,
        w[2] - Math.cos(ang) * dLen * 0.52,
      ];
      const p2: [number, number, number] = [
        w[0] - Math.sin(ang) * dLen,
        0.012,
        w[2] - Math.cos(ang) * dLen,
      ];
      manusParts.push(
        sculptLongBone(w, p1, { rProx: 0.0072, rShaft: 0.005, rDist: 0.0068, tubularSegments: 6, radialSegments: 6 }),
        sculptLongBone(p1, p2, { rProx: 0.0062, rShaft: 0.0042, rDist: 0.0055, tubularSegments: 6, radialSegments: 6 }),
      );
    }
    addFrogMesh(
      skel,
      mergeSculptedGeometries(manusParts),
      cache,
      'bone',
      BONE_DARK,
      false,
      false,
      'default',
      'frog-skel-manus',
      'skeleton',
    );
  }

  // 10. Pelvic Girdle — Elongated Curved V-Shaped Ilia + Acetabular Cup (frog-skel-pelvis)
  const pelvisParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    pelvisParts.push(
      sculptLoftAlongCurve(
        [P(s * 0.0145, 0.036, -0.029), P(s * 0.014, 0.032, -0.038), FROG_J.hip(s)],
        {
          tubularSegments: 10,
          radialSegments: seg.radial,
          upHint: new THREE.Vector3(0, 1, 0),
          profile: (u, _t, cosT, sinT) => {
            const crest = 1 + 0.35 * Math.sin(u * Math.PI);
            return [0.011 * cosT, 0.0165 * crest * sinT];
          },
          capDome: 0.35,
        },
      ),
    );
  }
  // Fused Ischiopubic disc with concave acetabular hip cups
  pelvisParts.push(
    sculptOrganicBlob({
      uSegs: seg.sphereU,
      vSegs: seg.sphereV,
      deform: (d, out) => {
        const cup = Math.exp(-Math.pow((Math.abs(d.x) - 0.85) / 0.3, 2)) * 0.16;
        out.set(d.x * 0.072, d.y * 0.036 * (1 - cup), d.z * 0.044);
      },
    }).translate(...P(0, 0.025, -0.0445)),
  );
  addFrogMesh(
    skel,
    mergeSculptedGeometries(pelvisParts),
    cache,
    'bone',
    BONE,
    false,
    false,
    'default',
    'frog-skel-pelvis',
    'skeleton',
  );

  // 11. Hindlimbs — Femur, Fused Tibiofibula, Elongated Astragalus + Calcaneus, 5-Digit Pes
  for (const s of [-1, 1]) {
    addFrogMesh(
      skel,
      sculptLongBone(FROG_J.hip(s), FROG_J.knee(s), {
        rProx: 0.024,
        rShaft: 0.016,
        rDist: 0.023,
        bowAmp: 0.018,
        bowDir: [-s * 0.4, 0.9, 0],
        tubularSegments: 14,
        radialSegments: seg.radial,
      }),
      cache,
      'bone',
      BONE,
      false,
      false,
      'default',
      'frog-skel-femur',
      'skeleton',
    );
    addFrogMesh(
      skel,
      sculptLongBone(FROG_J.knee(s), FROG_J.ankle(s), {
        rProx: 0.022,
        rShaft: 0.0145,
        rDist: 0.0195,
        fusedSulcus: 0.3,
        bowAmp: 0.014,
        bowDir: [0, 0.9, -0.3],
        tubularSegments: 14,
        radialSegments: seg.radial,
      }),
      cache,
      'bone',
      BONE,
      false,
      false,
      'default',
      'frog-skel-tibiofibula',
      'skeleton',
    );

    // Parallel curved Astragalus & Calcaneus fused at ends (frog-skel-tarsals)
    const a0 = FROG_J.ankle(s);
    const m0 = FROG_J.metatarsalBase(s);
    const offX = 0.017 * s;
    const tarsalGeos = [
      sculptLongBone([a0[0] - offX, a0[1], a0[2]], [m0[0] - offX, m0[1], m0[2]], {
        rProx: 0.012,
        rShaft: 0.0082,
        rDist: 0.0115,
        bowAmp: 0.01,
        bowDir: [-s, 0.3, 0],
        tubularSegments: 10,
        radialSegments: Math.max(8, seg.radial - 2),
      }),
      sculptLongBone([a0[0] + offX, a0[1], a0[2]], [m0[0] + offX, m0[1], m0[2]], {
        rProx: 0.012,
        rShaft: 0.0082,
        rDist: 0.0115,
        bowAmp: 0.01,
        bowDir: [s, 0.3, 0],
        tubularSegments: 10,
        radialSegments: Math.max(8, seg.radial - 2),
      }),
    ];
    addFrogMesh(
      skel,
      mergeSculptedGeometries(tarsalGeos),
      cache,
      'bone',
      BONE,
      false,
      false,
      'default',
      'frog-skel-tarsals',
      'skeleton',
    );

    // 5 hindlimb metatarsals + proximal/distal phalanges (frog-skel-pes)
    const pesParts: THREE.BufferGeometry[] = [];
    for (let d = 0; d < 5; d++) {
      const ang = PES_ANGLES[d] * s;
      const dLen = PES_LENS[d] * S * 0.94;
      const p1: [number, number, number] = [
        m0[0] - Math.sin(ang) * dLen * 0.44,
        0.02,
        m0[2] - Math.cos(ang) * dLen * 0.44,
      ];
      const p2: [number, number, number] = [
        m0[0] - Math.sin(ang) * dLen * 0.74,
        0.015,
        m0[2] - Math.cos(ang) * dLen * 0.74,
      ];
      const p3: [number, number, number] = [
        m0[0] - Math.sin(ang) * dLen,
        0.011,
        m0[2] - Math.cos(ang) * dLen,
      ];
      pesParts.push(
        sculptLongBone(m0, p1, { rProx: 0.0078, rShaft: 0.005, rDist: 0.0068, tubularSegments: 6, radialSegments: 6 }),
        sculptLongBone(p1, p2, { rProx: 0.0065, rShaft: 0.0044, rDist: 0.0058, tubularSegments: 5, radialSegments: 6 }),
        sculptLongBone(p2, p3, { rProx: 0.0054, rShaft: 0.0036, rDist: 0.0048, tubularSegments: 5, radialSegments: 6 }),
      );
    }
    addFrogMesh(
      skel,
      mergeSculptedGeometries(pesParts),
      cache,
      'bone',
      BONE_DARK,
      false,
      false,
      'default',
      'frog-skel-pes',
      'skeleton',
    );
  }
}
