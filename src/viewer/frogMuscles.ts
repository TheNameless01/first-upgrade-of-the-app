import * as THREE from 'three';
import type { TissueMaterialCache } from './materials';
import { FROG_J, P, S, type SegConfig, addFrogMesh, sampleUnifiedBodyProfile } from './frogLandmarks';
import {
  mergeSculptedGeometries,
  sculptContouredSheet,
  sculptLoftAlongCurve,
} from './frogSculpt';

const C_DEEP = new THREE.Color('#8E2B26');
const C_MID = new THREE.Color('#A83D34');
const C_LIGHT = new THREE.Color('#BE564B');
const C_FASCIA = new THREE.Color('#DDD2C6');
const C_BUCCAL = new THREE.Color('#C47566');

/** Sculpts a fusiform anatomical muscle belly along a curved path with fibre striations and pearl origin/insertion tendons. */
function buildFibreMuscleBelly(
  points: [number, number, number][],
  opts: {
    rMax: number;
    flatten?: number;
    peakAt?: number;
    tendonStart?: number;
    tendonEnd?: number;
    baseColor: THREE.Color;
    tSegs: number;
    rSegs: number;
    upHint?: THREE.Vector3;
    asymY?: number;
  },
): THREE.BufferGeometry {
  const {
    rMax,
    flatten = 0.82,
    peakAt = 0.44,
    tendonStart = 0.14,
    tendonEnd = 0.18,
    baseColor,
    tSegs,
    rSegs,
    upHint = new THREE.Vector3(0, 1, 0),
    asymY = 0,
  } = opts;

  const tmpCol = new THREE.Color();
  const tendonAmt = (u: number) => {
    const a = tendonStart > 0 ? 1 - THREE.MathUtils.smoothstep(u, 0, tendonStart) : 0;
    const b = tendonEnd > 0 ? THREE.MathUtils.smoothstep(u, 1 - tendonEnd, 1) : 0;
    return Math.max(a, b);
  };

  return sculptLoftAlongCurve(points, {
    tubularSegments: tSegs,
    radialSegments: rSegs,
    upHint,
    profile: (u, _t, cosT, sinT) => {
      const shapedU = Math.pow(THREE.MathUtils.clamp(u, 0, 1), peakAt / 0.5);
      const env = Math.max(0.16, Math.sin(shapedU * Math.PI));
      const rx = rMax * env;
      const ry = rMax * flatten * env;
      const asym = sinT > 0 ? 1 + asymY * env : 1;
      return [rx * cosT, ry * asym * sinT];
    },
    colorFn: (u, _t, _pos, _cosT, sinT) => {
      const tend = tendonAmt(u);
      const shade = 0.88 + 0.14 * sinT;
      tmpCol.copy(baseColor).multiplyScalar(shade).lerp(C_FASCIA, tend * 0.78);
      return tmpCol;
    },
    fibre: {
      mode: 'along',
      tendonFn: (u) => tendonAmt(u),
    },
    capDome: 0.42,
  });
}

/** Builds the complete Frog muscular system (`layer-muscles`) with GLSL `_fibre` striated fascicles & tendons. */
export function buildFrogMuscles(
  root: THREE.Group,
  cache: TissueMaterialCache,
  seg: SegConfig,
): void {
  const musc = new THREE.Group();
  musc.name = 'layer-muscles';
  root.add(musc);

  const tSegs = Math.max(10, Math.round(seg.tubular * 0.75));
  const rSegs = Math.max(8, Math.round(seg.radial * 0.85));

  // 1. Masticatory Muscles (M. levator & depressor mandibulae) (frog-musc-masticatory)
  const mastParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    // Levator mandibulae wrapping from otic/frontoparietal down onto coronoid mandible
    mastParts.push(
      buildFibreMuscleBelly(
        [P(s * 0.02, 0.052, 0.036), P(s * 0.025, 0.046, 0.041), P(s * 0.024, 0.039, 0.044)],
        { rMax: 0.03, flatten: 0.62, peakAt: 0.38, baseColor: C_MID, tSegs: 10, rSegs },
      ),
    );
    // Depressor mandibulae fan behind tympanum to retroarticular process
    mastParts.push(
      buildFibreMuscleBelly(
        [P(s * 0.017, 0.052, 0.031), P(s * 0.023, 0.046, 0.03), FROG_J.jawHinge(s)],
        { rMax: 0.024, flatten: 0.58, peakAt: 0.42, baseColor: C_LIGHT, tSegs: 10, rSegs },
      ),
    );
  }
  addFrogMesh(
    musc,
    mergeSculptedGeometries(mastParts),
    cache,
    'muscle',
    '#FFFFFF',
    true,
    true,
    'default',
    'frog-musc-masticatory',
    'muscles',
  );

  // 2. Buccal Pump Sheet (M. mylohyoideus with median fibrous raphe) (frog-musc-buccal)
  const colTmp = new THREE.Color();
  const buccalGeo = sculptContouredSheet(
    14,
    18,
    (u, v, outPos, outN) => {
      const zRig = THREE.MathUtils.lerp(0.031, 0.078, u);
      const prof = sampleUnifiedBodyProfile(zRig);
      const xNorm = v * 2 - 1;
      const maxX = prof.hw * 0.66 * (1 - 0.12 * u * u);
      const x = xNorm * maxX;
      // Curved submandibular sling cradling hyoid and tongue floor
      const sling = (1 - xNorm * xNorm * 0.8) * 0.008 * (1 - u * 0.35);
      const y = prof.yc - prof.hBot * 0.72 - sling + 0.018;
      outPos.set(x, y, -zRig * S);
      outN.set(xNorm * 0.35, -0.94, 0).normalize();
      return 0.0085 * (1 - 0.25 * Math.abs(xNorm));
    },
    (u, v) => {
      const xNorm = Math.abs(v * 2 - 1);
      const raphe = Math.exp(-Math.pow(xNorm / 0.09, 2));
      const shade = 0.92 + 0.08 * Math.sin(u * Math.PI);
      colTmp.copy(C_BUCCAL).multiplyScalar(shade).lerp(C_FASCIA, raphe * 0.85);
      return colTmp;
    },
    (_u, v, _pos, outDir) => {
      const xNorm = Math.abs(v * 2 - 1);
      const raphe = Math.exp(-Math.pow(xNorm / 0.09, 2));
      outDir.set(v < 0.5 ? -1 : 1, 0.08, 0.18).normalize(); // transverse muscle fibers!
      return raphe * 0.82;
    },
  );
  addFrogMesh(musc, buccalGeo, cache, 'muscle', '#FFFFFF', true, true, 'default', 'frog-musc-buccal', 'muscles');

  // 3. Dorsal Trunk Musculature (Longissimus dorsi + Dorsalis scapulae fan) (frog-musc-dorsal)
  const dorsalParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    // Epaxial longissimus dorsi flanking neural spines
    dorsalParts.push(
      buildFibreMuscleBelly(
        [P(s * 0.01, 0.049, 0.021), P(s * 0.011, 0.045, -0.004), P(s * 0.011, 0.036, -0.032)],
        { rMax: 0.046, flatten: 0.6, peakAt: 0.45, baseColor: C_DEEP, tSegs: 14, rSegs },
      ),
    );
    // Dorsalis scapulae / latissimus dorsi fan sweeping toward shoulder
    dorsalParts.push(
      sculptContouredSheet(
        10,
        10,
        (u, v, outPos, outN) => {
          const zOrig = THREE.MathUtils.lerp(-0.008, 0.018, v);
          const p0 = new THREE.Vector3(...P(s * 0.011, 0.05, zOrig));
          const p1 = new THREE.Vector3(...FROG_J.shoulder(s));
          const p = p0.clone().lerp(p1, u);
          p.x -= s * Math.sin(u * Math.PI) * 0.022;
          p.y += Math.sin(u * Math.PI) * 0.018;
          outPos.copy(p);
          outN.set(-s * 0.65, 0.76, 0).normalize();
          return 0.011 * Math.sin(Math.max(0.15, u) * Math.PI * 0.85);
        },
        (u) => colTmp.copy(C_LIGHT).lerp(C_FASCIA, Math.max(0, (u - 0.72) / 0.28) * 0.75).clone(),
        (u, _v, _p, outDir) => {
          outDir.set(-s * 0.65, -0.72, 0.1).normalize();
          return Math.max(0, (u - 0.76) / 0.24);
        },
      ),
    );
  }
  addFrogMesh(
    musc,
    mergeSculptedGeometries(dorsalParts),
    cache,
    'muscle',
    '#FFFFFF',
    true,
    true,
    'default',
    'frog-musc-dorsal',
    'muscles',
  );

  // 4. Abdominal Wall: Segmented Rectus Abdominis (with Linea Alba & Tendinous Inscriptions) + External Oblique (frog-musc-abdominal)
  const abdGeo = sculptContouredSheet(
    22,
    24,
    (u, v, outPos, outN) => {
      const zRig = THREE.MathUtils.lerp(-0.044, 0.016, u);
      const prof = sampleUnifiedBodyProfile(zRig);
      // Wrap around ventral & lateral flanks inside skin profile (theta from -PI/2 to +PI/2 around belly!)
      const alpha = (v * 2 - 1) * Math.PI * 0.52;
      const sinA = Math.sin(alpha);
      const cosA = Math.cos(alpha);
      const shrink = 0.87;
      const x = sinA * prof.hw * shrink;
      // Subtle 6-pack rectus segmentation bumps near midline
      const isRectus = Math.abs(sinA) < 0.38;
      const segBump = isRectus ? Math.abs(Math.sin(u * Math.PI * 4)) * 0.004 : 0;
      const y = prof.yc - Math.pow(Math.max(0, cosA), 0.78) * prof.hBot * shrink - segBump;
      outPos.set(x, y, prof.zWorld);
      outN.set(sinA * 0.8, -cosA, 0).normalize();
      return 0.011 * (1 - 0.22 * Math.abs(v * 2 - 1));
    },
    (u, v) => {
      const alpha = Math.abs(v * 2 - 1);
      const lineaAlba = Math.exp(-Math.pow(alpha / 0.045, 2));
      const inscription =
        alpha < 0.36 ? Math.pow(Math.max(0, Math.cos(u * Math.PI * 4)), 14) : 0;
      const fascia = Math.max(lineaAlba, inscription * 0.85);
      const base = alpha < 0.36 ? C_LIGHT : C_MID;
      colTmp.copy(base).lerp(C_FASCIA, fascia * 0.85);
      return colTmp;
    },
    (u, v, _p, outDir) => {
      const alpha = v * 2 - 1;
      const absA = Math.abs(alpha);
      if (absA < 0.36) {
        outDir.set(0, 0.06, -1).normalize(); // longitudinal rectus fibers!
      } else {
        outDir.set(alpha > 0 ? 0.45 : -0.45, -0.58, -0.68).normalize(); // oblique fibers!
      }
      const lineaAlba = Math.exp(-Math.pow(absA / 0.045, 2));
      const inscription =
        absA < 0.36 ? Math.pow(Math.max(0, Math.cos(u * Math.PI * 4)), 14) : 0;
      return Math.max(lineaAlba, inscription * 0.85);
    },
  );
  addFrogMesh(musc, abdGeo, cache, 'muscle', '#FFFFFF', true, true, 'default', 'frog-musc-abdominal', 'muscles');

  // 5. Pectoral & Deltoid Complex (frog-musc-pectoral)
  const pectParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    pectParts.push(
      buildFibreMuscleBelly(
        [P(s * 0.003, 0.0295, 0.02), P(s * 0.011, 0.0305, 0.018), FROG_J.shoulder(s)],
        { rMax: 0.034, flatten: 0.54, peakAt: 0.35, baseColor: C_MID, tSegs: 10, rSegs },
      ),
      buildFibreMuscleBelly(
        [P(s * 0.004, 0.0265, 0.006), P(s * 0.012, 0.028, 0.011), FROG_J.shoulder(s)],
        { rMax: 0.034, flatten: 0.54, peakAt: 0.35, baseColor: C_DEEP, tSegs: 10, rSegs },
      ),
    );
  }
  addFrogMesh(
    musc,
    mergeSculptedGeometries(pectParts),
    cache,
    'muscle',
    '#FFFFFF',
    true,
    true,
    'default',
    'frog-musc-pectoral',
    'muscles',
  );

  // 6. Forelimb Musculature (Triceps brachii + Flexor/Extensor antebrachii) (frog-musc-forelimb)
  for (const s of [-1, 1]) {
    const flParts = [
      buildFibreMuscleBelly([FROG_J.shoulder(s), FROG_J.elbow(s)], {
        rMax: 0.036,
        flatten: 0.82,
        peakAt: 0.42,
        baseColor: C_MID,
        tSegs: 10,
        rSegs,
      }),
      buildFibreMuscleBelly([FROG_J.elbow(s), FROG_J.wrist(s)], {
        rMax: 0.024,
        flatten: 0.78,
        peakAt: 0.34,
        tendonEnd: 0.28,
        baseColor: C_LIGHT,
        tSegs: 10,
        rSegs,
      }),
    ];
    addFrogMesh(
      musc,
      mergeSculptedGeometries(flParts),
      cache,
      'muscle',
      '#FFFFFF',
      true,
      true,
      'default',
      'frog-musc-forelimb',
      'muscles',
    );
  }

  // 7. Massive Jumping Thigh Complex (Triceps femoris lateral/dorsal + Semimembranosus/Gracilis medial) (frog-musc-thigh)
  for (const s of [-1, 1]) {
    const hip = FROG_J.hip(s);
    const knee = FROG_J.knee(s);
    const midFemur = [
      (hip[0] + knee[0]) * 0.5,
      (hip[1] + knee[1]) * 0.5 + 0.015,
      (hip[2] + knee[2]) * 0.5,
    ] as [number, number, number];
    const thighParts = [
      // Vastus externus / Triceps femoris (massive lateral-dorsal jumping extensor)
      buildFibreMuscleBelly(
        [
          [hip[0], hip[1] + 0.012, hip[2]],
          [midFemur[0] - s * 0.01, midFemur[1] + 0.01, midFemur[2]],
          knee,
        ],
        {
          rMax: 0.068,
          flatten: 0.86,
          peakAt: 0.38,
          tendonStart: 0.16,
          tendonEnd: 0.2,
          baseColor: C_MID,
          tSegs,
          rSegs,
          asymY: 0.14,
        },
      ),
      // Semimembranosus & Gracilis major (posterior-medial adductors & hip extensors)
      buildFibreMuscleBelly(
        [
          P(s * 0.013, 0.022, -0.047),
          P(s * 0.026, 0.024, -0.024),
          [knee[0] + s * 0.014, knee[1] - 0.01, knee[2] + 0.014],
        ],
        {
          rMax: 0.056,
          flatten: 0.82,
          peakAt: 0.45,
          tendonStart: 0.14,
          tendonEnd: 0.16,
          baseColor: C_DEEP,
          tSegs,
          rSegs,
        },
      ),
      // Sartorius slender anterior-ventral strap
      buildFibreMuscleBelly(
        [
          P(s * 0.013, 0.024, -0.041),
          P(s * 0.028, 0.03, -0.016),
          [knee[0] + s * 0.008, knee[1] - 0.006, knee[2] - 0.005],
        ],
        {
          rMax: 0.024,
          flatten: 0.65,
          peakAt: 0.46,
          baseColor: C_LIGHT,
          tSegs: 10,
          rSegs: Math.max(8, rSegs - 2),
        },
      ),
    ];
    addFrogMesh(
      musc,
      mergeSculptedGeometries(thighParts),
      cache,
      'muscle',
      '#FFFFFF',
      true,
      true,
      'default',
      'frog-musc-thigh',
      'muscles',
    );
  }

  // 8. Gastrocnemius (Plantaris longus) + Flat Pearl Achilles Tendon (frog-musc-gastrocnemius)
  for (const s of [-1, 1]) {
    const knee = FROG_J.knee(s);
    const ankle = FROG_J.ankle(s);
    const heel = P(s * 0.035, 0.007, -0.042);

    const gastroGeo = sculptLoftAlongCurve(
      [
        [knee[0], knee[1] - 0.004, knee[2] + 0.008],
        [(knee[0] + ankle[0]) * 0.5 - s * 0.008, (knee[1] + ankle[1]) * 0.5 - 0.006, (knee[2] + ankle[2]) * 0.5 + 0.014],
        ankle,
        heel,
      ],
      {
        tubularSegments: tSegs + 4,
        radialSegments: rSegs,
        upHint: new THREE.Vector3(0, 1, 0),
        profile: (u, _t, cosT, sinT) => {
          // Massive proximal belly peaking at u=0.28, smoothly narrowing into flat Achilles tendon (u > 0.68)
          const belly =
            u < 0.72
              ? Math.sin(Math.pow(u / 0.72, 0.72) * Math.PI) * 0.056 + 0.014
              : THREE.MathUtils.lerp(0.016, 0.009, (u - 0.72) / 0.28);
          const flat = u > 0.66 ? THREE.MathUtils.lerp(0.84, 0.48, (u - 0.66) / 0.34) : 0.84;
          return [belly * cosT, belly * flat * sinT];
        },
        colorFn: (u, _t, _p, _cosT, sinT) => {
          const tendon = THREE.MathUtils.smoothstep(u, 0.58, 0.78);
          const shade = 0.88 + 0.14 * sinT;
          colTmp.copy(C_DEEP).multiplyScalar(shade).lerp(C_FASCIA, tendon * 0.9);
          return colTmp;
        },
        fibre: {
          mode: 'along',
          tendonFn: (u) => THREE.MathUtils.smoothstep(u, 0.56, 0.78),
        },
        capDome: 0.38,
      },
    );
    addFrogMesh(musc, gastroGeo, cache, 'muscle', '#FFFFFF', true, true, 'default', 'frog-musc-gastrocnemius', 'muscles');
  }

  // 9. Tibialis Anticus Longus & Peroneus (frog-musc-tibialis)
  for (const s of [-1, 1]) {
    const tibGeo = buildFibreMuscleBelly(
      [
        P(s * 0.0435, 0.0365, 0.001),
        P(s * 0.039, 0.029, -0.028),
        P(s * 0.032, 0.013, -0.054),
      ],
      {
        rMax: 0.025,
        flatten: 0.72,
        peakAt: 0.38,
        tendonStart: 0.14,
        tendonEnd: 0.24,
        baseColor: C_LIGHT,
        tSegs: 12,
        rSegs: Math.max(8, rSegs - 2),
      },
    );
    addFrogMesh(musc, tibGeo, cache, 'muscle', '#FFFFFF', true, true, 'default', 'frog-musc-tibialis', 'muscles');
  }
}
