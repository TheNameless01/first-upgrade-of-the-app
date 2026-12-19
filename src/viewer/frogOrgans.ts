import * as THREE from 'three';
import type { TissueMaterialCache } from './materials';
import { FROG_J, P, S, type SegConfig, addFrogMesh } from './frogLandmarks';
import {
  fbm3,
  mergeSculptedGeometries,
  sculptContouredSheet,
  sculptLoftAlongCurve,
  sculptOrganicBlob,
} from './frogSculpt';

/** Builds the complete scientifically accurate internal organs of Rana temporaria (`layer-organs`). */
export function buildFrogOrgans(
  root: THREE.Group,
  cache: TissueMaterialCache,
  seg: SegConfig,
): void {
  const org = new THREE.Group();
  org.name = 'layer-organs';
  root.add(org);

  const rSeg = Math.max(8, Math.round(seg.radial * 0.85));
  const tSeg = seg.tubular;

  // ===================================================================
  // A. THREE-CHAMBERED AMPHIBIAN HEART & GREAT VESSELS
  // ===================================================================
  const heartBaseY = 0.033;
  const heartZ = 0.0155;
  const heartCenter = P(0, heartBaseY, heartZ);

  // 1. Single Muscular Conical Ventricle (frog-org-heart-ventricle)
  const ventBase = new THREE.Color('#9E2624');
  const ventSulcus = new THREE.Color('#6F1818');
  const ventApex = new THREE.Color('#B43A34');
  const tmpC = new THREE.Color();

  const ventGeo = sculptOrganicBlob({
    uSegs: seg.sphereU,
    vSegs: seg.sphereV,
    deform: (d, out) => {
      // Conical tapering toward posterior-ventral apex (y < 0), flattened dorsal surface
      const cone = d.y < 0 ? 1 - (-d.y) * 0.62 : 1 - d.y * 0.16;
      const flatDorsal = d.z > 0 ? 0.82 : 1.05;
      const sulcus = Math.exp(-Math.pow((d.y - 0.55) / 0.18, 2)) * 0.08;
      const rx = 0.036 * cone * (1 - sulcus);
      const ry = 0.044;
      const rz = 0.028 * cone * flatDorsal * (1 - sulcus);
      const noise = fbm3(d.x * 4, d.y * 4, d.z * 4) * 0.002;
      // Tilt apex slightly posteriorly (+Z) and ventrally (-Y)
      out.set(
        d.x * rx + d.y * 0.004 + noise,
        d.y * ry,
        d.z * rz - d.y * 0.016 + noise,
      );
    },
    colorFn: (d) => {
      const sulcusMix = Math.exp(-Math.pow((d.y - 0.55) / 0.18, 2));
      const apexMix = Math.max(0, -d.y);
      tmpC.copy(ventBase).lerp(ventApex, apexMix * 0.45).lerp(ventSulcus, sulcusMix * 0.55);
      return tmpC;
    },
  });
  addFrogMesh(
    org,
    ventGeo,
    cache,
    'organ',
    '#FFFFFF',
    true,
    false,
    'wet-organ',
    'frog-org-heart-ventricle',
    'organs',
    [heartCenter[0], heartCenter[1] - 0.018, heartCenter[2] + 0.008],
  );

  // 2. Right Atrium — larger dark-venous auricular crescent (frog-org-heart-atrium-right)
  const rightAtrGeo = sculptOrganicBlob({
    uSegs: seg.sphereU,
    vSegs: seg.sphereV,
    deform: (d, out) => {
      const scallop = 1 + 0.07 * Math.sin(d.x * 7 + d.z * 5);
      const wrap = d.y < 0 ? 1 - (-d.y) * 0.25 : 1;
      out.set(
        d.x * 0.03 * scallop * wrap,
        d.y * 0.026,
        d.z * 0.025 * scallop,
      );
    },
  });
  addFrogMesh(
    org,
    rightAtrGeo,
    cache,
    'organ',
    '#6B2542',
    false,
    false,
    'wet-organ',
    'frog-org-heart-atrium-right',
    'organs',
    P(-0.004, heartBaseY + 0.0038, heartZ + 0.0012),
  );

  // 3. Left Atrium — oxygenated crimson auricle (frog-org-heart-atrium-left)
  const leftAtrGeo = sculptOrganicBlob({
    uSegs: seg.sphereU,
    vSegs: seg.sphereV,
    deform: (d, out) => {
      const scallop = 1 + 0.06 * Math.sin(d.x * 6 - d.z * 6);
      out.set(d.x * 0.026 * scallop, d.y * 0.024, d.z * 0.023 * scallop);
    },
  });
  addFrogMesh(
    org,
    leftAtrGeo,
    cache,
    'organ',
    '#C4383C',
    false,
    false,
    'wet-organ',
    'frog-org-heart-atrium-left',
    'organs',
    P(0.0038, heartBaseY + 0.0036, heartZ + 0.0012),
  );

  // 4. Conus & Truncus Arteriosus — twisted sigmoid arterial trunk + Y-bifurcation (frog-org-conus-arteriosus)
  const conusParts: THREE.BufferGeometry[] = [
    sculptLoftAlongCurve(
      [
        P(-0.0012, heartBaseY + 0.0005, heartZ + 0.0008),
        P(0.0008, heartBaseY + 0.0032, heartZ + 0.0035),
        P(0.0004, heartBaseY + 0.0056, heartZ + 0.0068),
        P(0, heartBaseY + 0.0072, heartZ + 0.0092),
      ],
      {
        tubularSegments: 12,
        radialSegments: rSeg,
        profile: (u, _t, cosT, sinT) => {
          const bulb = 0.0155 + 0.0045 * Math.sin(u * Math.PI) + (u > 0.78 ? 0.004 : 0);
          return [bulb * cosT, bulb * 0.9 * sinT];
        },
        capDome: 0.35,
      },
    ),
  ];
  for (const s of [-1, 1]) {
    conusParts.push(
      sculptLoftAlongCurve(
        [
          P(0, heartBaseY + 0.0072, heartZ + 0.0092),
          P(s * 0.0032, heartBaseY + 0.0085, heartZ + 0.0112),
        ],
        {
          tubularSegments: 6,
          radialSegments: 8,
          profile: (u, _t, cosT, sinT) => {
            const r = 0.012 - 0.002 * u;
            return [r * cosT, r * sinT];
          },
          capDome: 0.3,
        },
      ),
    );
  }
  addFrogMesh(
    org,
    mergeSculptedGeometries(conusParts),
    cache,
    'organ',
    '#D4564E',
    false,
    false,
    'wet-organ',
    'frog-org-conus-arteriosus',
    'organs',
  );

  // 5. Sinus Venosus — triangular dorsal thin-walled venous sac (frog-org-heart-sinus-venosus)
  const sinusGeo = sculptOrganicBlob({
    uSegs: seg.sphereU,
    vSegs: seg.sphereV,
    deform: (d, out) => {
      // Triangular/winged posterior-dorsal contour receiving caval veins
      const wing = d.y > 0 ? 1 + d.y * 0.35 : 1 - (-d.y) * 0.25;
      out.set(d.x * 0.032 * wing, d.y * 0.02, d.z * 0.016);
    },
  });
  addFrogMesh(
    org,
    sinusGeo,
    cache,
    'organ',
    '#4C2D58',
    false,
    false,
    'wet-organ',
    'frog-org-heart-sinus-venosus',
    'organs',
    P(-0.0022, heartBaseY + 0.0052, heartZ - 0.0038),
  );

  // 6. Paired Great Vessels: Carotid, Systemic Aortic & Pulmocutaneous Arches + Venae Cavae (frog-org-great-vessels)
  const arteryGeos: THREE.BufferGeometry[] = [];
  const veinGeos: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const trunkOut = P(s * 0.0032, heartBaseY + 0.0085, heartZ + 0.0112);
    // Carotid arch ascending forward into head
    arteryGeos.push(
      sculptLoftAlongCurve(
        [
          trunkOut,
          P(s * 0.0055, heartBaseY + 0.0105, heartZ + 0.016),
          P(s * 0.0065, heartBaseY + 0.012, heartZ + 0.026),
        ],
        {
          tubularSegments: 10,
          radialSegments: 8,
          profile: (u, _t, cosT, sinT) => {
            const labyrinth = Math.exp(-Math.pow((u - 0.45) / 0.14, 2)) * 0.003;
            const r = 0.0065 * (1 - 0.3 * u) + labyrinth;
            return [r * cosT, r * sinT];
          },
          capDome: 0.3,
        },
      ),
    );
    // Systemic aortic arch sweeping dorsally around esophagus to meet dorsal aorta
    arteryGeos.push(
      sculptLoftAlongCurve(
        [
          trunkOut,
          P(s * 0.007, heartBaseY + 0.0105, heartZ + 0.012),
          P(s * 0.0082, heartBaseY + 0.0102, heartZ + 0.001),
          P(s * 0.0022, heartBaseY + 0.009, -0.008),
        ],
        {
          tubularSegments: 14,
          radialSegments: 8,
          profile: (u, _t, cosT, sinT) => {
            const r = 0.0085 - 0.0012 * u;
            return [r * cosT, r * sinT];
          },
          capDome: 0.3,
        },
      ),
    );
    // Pulmocutaneous artery feeding lung & skin
    veinGeos.push(
      sculptLoftAlongCurve(
        [
          trunkOut,
          P(s * 0.0072, heartBaseY + 0.0075, heartZ + 0.006),
          P(s * 0.011, heartBaseY + 0.0055, heartZ - 0.007),
        ],
        {
          tubularSegments: 10,
          radialSegments: 8,
          profile: (u, _t, cosT, sinT) => {
            const r = 0.0072 - 0.0012 * u;
            return [r * cosT, r * sinT];
          },
          capDome: 0.3,
        },
      ),
    );
    // Anterior Vena Cava entering sinus venosus
    veinGeos.push(
      sculptLoftAlongCurve(
        [
          P(s * 0.011, heartBaseY + 0.009, heartZ + 0.009),
          P(s * 0.006, heartBaseY + 0.007, heartZ + 0.001),
          P(-0.0022 + s * 0.002, heartBaseY + 0.0052, heartZ - 0.0038),
        ],
        {
          tubularSegments: 8,
          radialSegments: 7,
          profile: (_u, _t, cosT, sinT) => [0.0065 * cosT, 0.0065 * sinT],
          capDome: 0.3,
        },
      ),
    );
  }
  // Midline Dorsal Aorta
  arteryGeos.push(
    sculptLoftAlongCurve(
      [P(0, heartBaseY + 0.009, -0.007), P(0, 0.036, -0.024), P(0, 0.032, -0.04)],
      {
        tubularSegments: 10,
        radialSegments: 8,
        profile: (u, _t, cosT, sinT) => {
          const r = 0.0095 - 0.0025 * u;
          return [r * cosT, r * sinT];
        },
        capDome: 0.3,
      },
    ),
  );
  // Posterior Vena Cava ascending from kidneys/liver to sinus venosus
  veinGeos.push(
    sculptLoftAlongCurve(
      [
        P(-0.0018, 0.031, -0.031),
        P(-0.002, 0.031, -0.009),
        P(-0.0022, heartBaseY + 0.0052, heartZ - 0.0038),
      ],
      {
        tubularSegments: 10,
        radialSegments: 8,
        profile: (_u, _t, cosT, sinT) => [0.0082 * cosT, 0.0082 * sinT],
        capDome: 0.3,
      },
    ),
  );
  addFrogMesh(org, mergeSculptedGeometries(arteryGeos), cache, 'organ', '#BA2F2D', false, false, 'wet-organ', 'frog-org-great-vessels', 'organs');
  addFrogMesh(org, mergeSculptedGeometries(veinGeos), cache, 'organ', '#4B578C', false, false, 'wet-organ', 'frog-org-great-vessels', 'organs');

  // ===================================================================
  // B. RESPIRATORY SYSTEM
  // ===================================================================
  // Glottis & Laryngotracheal Chamber with short primary bronchi (frog-org-glottis-larynx)
  const larynxParts: THREE.BufferGeometry[] = [
    sculptOrganicBlob({
      uSegs: 14,
      vSegs: 10,
      deform: (d, out) => {
        const glottisSlit = d.y > 0.45 ? Math.exp(-Math.pow(d.x / 0.25, 2)) * 0.14 : 0;
        out.set(d.x * 0.022, d.y * 0.017 * (1 - glottisSlit), d.z * 0.026);
      },
    }).translate(...P(0, 0.0415, 0.024)),
  ];
  for (const s of [-1, 1]) {
    larynxParts.push(
      sculptLoftAlongCurve(
        [P(s * 0.0025, 0.041, 0.021), P(s * 0.007, 0.04, 0.016), P(s * 0.0115, 0.039, 0.011)],
        {
          tubularSegments: 6,
          radialSegments: 7,
          profile: (u, _t, cosT, sinT) => {
            const r = 0.011 - 0.002 * u;
            return [r * cosT, r * sinT];
          },
          capDome: 0.3,
        },
      ),
    );
  }
  addFrogMesh(org, mergeSculptedGeometries(larynxParts), cache, 'organ', '#DAC3BF', false, false, 'wet-organ', 'frog-org-glottis-larynx', 'organs');

  // Paired Saccular Honeycomb-Textured Lungs (frog-org-lungs — Cardiac Window compatible!)
  const lungBase = new THREE.Color('#E39A98');
  const lungAlv = new THREE.Color('#C87272');
  for (const s of [-1, 1]) {
    const lungGeo = sculptOrganicBlob({
      uSegs: seg.sphereU + 4,
      vSegs: seg.sphereV + 2,
      deform: (d, out) => {
        // Teardrop pointed posteriorly (+Z in Atlas / -zRig), medial concavity hugging heart/liver
        const pointTaper = d.z > 0 ? 1 - d.z * 0.45 : 1 + d.z * 0.12;
        const medialFlatten = d.x * (-s) < 0 ? 0.72 : 1.05;
        const honey =
          Math.sin(d.x * 16 + d.z * 14) * Math.sin(d.y * 16 - d.z * 12) * 0.0024;
        out.set(
          d.x * 0.039 * pointTaper * medialFlatten + honey,
          d.y * 0.045 * pointTaper + honey,
          d.z * 0.08 + honey,
        );
      },
      colorFn: (d) => {
        const septa = Math.pow(
          Math.max(0, Math.sin(d.x * 16 + d.z * 14) * Math.sin(d.y * 16 - d.z * 12)),
          0.8,
        );
        tmpC.copy(lungBase).lerp(lungAlv, septa * 0.45);
        return tmpC;
      },
    });
    addFrogMesh(
      org,
      lungGeo,
      cache,
      'organ',
      '#FFFFFF',
      true,
      false,
      'wet-organ',
      'frog-org-lungs',
      'organs',
      P(s * 0.0135, 0.039, 0.004),
      [0.12, s * 0.2, s * 0.14],
    );
  }

  // ===================================================================
  // C. DIGESTIVE SYSTEM
  // ===================================================================
  // Protrusible Anteriorly Attached Bifid Tongue (frog-org-tongue)
  const tongueParts: THREE.BufferGeometry[] = [
    sculptContouredSheet(12, 10, (u, v, outPos, outN) => {
      const zRig = THREE.MathUtils.lerp(0.052, 0.079, u);
      const halfW = THREE.MathUtils.lerp(0.0068, 0.0038, Math.pow(u, 1.3)) * S;
      const x = (v * 2 - 1) * halfW;
      const y = THREE.MathUtils.lerp(0.0448, 0.042, u) * S;
      outPos.set(x, y, -zRig * S);
      outN.set(0, 1, 0);
      return 0.0065 * (0.7 + 0.3 * Math.sin(u * Math.PI));
    }),
  ];
  for (const s of [-1, 1]) {
    tongueParts.push(
      sculptLoftAlongCurve(
        [P(s * 0.0018, 0.0446, 0.054), P(s * 0.0036, 0.045, 0.046), P(s * 0.0046, 0.0448, 0.039)],
        {
          tubularSegments: 8,
          radialSegments: 8,
          profile: (u, _t, cosT, sinT) => {
            const w = 0.016 * (1 - 0.58 * u);
            const h = 0.0085 * (1 - 0.45 * u);
            return [w * cosT, h * sinT];
          },
          capDome: 0.45,
        },
      ),
    );
  }
  addFrogMesh(org, mergeSculptedGeometries(tongueParts), cache, 'organ', '#D97B80', false, false, 'wet-organ', 'frog-org-tongue', 'organs');

  // Esophagus (frog-org-esophagus)
  addFrogMesh(
    org,
    sculptLoftAlongCurve(
      [P(0, 0.041, 0.022), P(0.0035, 0.0365, 0.01), P(0.0068, 0.031, -0.001)],
      {
        tubularSegments: 10,
        radialSegments: rSeg,
        profile: (u, theta, cosT, sinT) => {
          const plica = 1 + 0.07 * Math.cos(theta * 6);
          const r = (0.0155 + 0.004 * u) * plica;
          return [r * cosT, r * 0.88 * sinT];
        },
        capDome: 0.3,
      },
    ),
    cache,
    'organ',
    '#C98A7F',
    false,
    false,
    'wet-organ',
    'frog-org-esophagus',
    'organs',
  );

  // Crescentic J-Shaped Stomach on frog's left (-X in Atlas) (frog-org-stomach)
  addFrogMesh(
    org,
    sculptLoftAlongCurve(
      [
        P(0.0068, 0.031, -0.001),
        P(0.0115, 0.026, -0.012),
        P(0.0095, 0.022, -0.024),
        P(0.0032, 0.024, -0.021),
      ],
      {
        tubularSegments: 18,
        radialSegments: rSeg + 2,
        profile: (u, _t, cosT, sinT) => {
          // Fundus/body swell peaking at u=0.45, tapering cleanly to pyloric sphincter at u=1
          const swell = 0.018 + 0.033 * Math.sin(Math.pow(u, 0.82) * Math.PI);
          return [swell * 1.04 * cosT, swell * 0.9 * sinT];
        },
        capDome: 0.4,
      },
    ),
    cache,
    'organ',
    '#C98570',
    false,
    false,
    'wet-organ',
    'frog-org-stomach',
    'organs',
  );

  // Sharp-Edged 3-Lobed Concave Liver (Hepar trilobatum) (frog-org-liver)
  const liverParts: THREE.BufferGeometry[] = [
    // Left crescent hepatic lobe (animal's left -> -X in Atlas -> +x in rig)
    sculptOrganicBlob({
      uSegs: seg.sphereU,
      vSegs: seg.sphereV,
      deform: (d, out) => {
        const edge = d.y < 0 ? 1 - (-d.y) * 0.3 : 1;
        const concaveDorsal = d.y > 0.2 ? 0.65 : 1.0;
        out.set(d.x * 0.046 * edge, d.y * 0.034 * concaveDorsal, d.z * 0.062 * edge);
      },
    })
      .rotateY(0.24)
      .rotateX(0.12)
      .translate(...P(0.0082, 0.024, 0.004)),
    // Right cranial hepatic lobe (animal's right -> +X in Atlas -> -x in rig)
    sculptOrganicBlob({
      uSegs: seg.sphereU,
      vSegs: seg.sphereV,
      deform: (d, out) => {
        const edge = d.y < 0 ? 1 - (-d.y) * 0.28 : 1;
        out.set(d.x * 0.044 * edge, d.y * 0.032, d.z * 0.056 * edge);
      },
    })
      .rotateY(-0.22)
      .rotateX(0.1)
      .translate(...P(-0.0086, 0.024, 0.002)),
    // Median hepatic bridge cradling heart apex
    sculptOrganicBlob({
      uSegs: Math.max(12, seg.sphereU - 4),
      vSegs: Math.max(10, seg.sphereV - 4),
      deform: (d, out) => out.set(d.x * 0.034, d.y * 0.02, d.z * 0.028),
    }).translate(...P(0, 0.0255, 0.0055)),
  ];
  addFrogMesh(org, mergeSculptedGeometries(liverParts), cache, 'organ', '#6B2C21', false, false, 'wet-organ', 'frog-org-liver', 'organs');

  // Pear-Shaped Emerald Gallbladder + Cystic Duct (frog-org-gallbladder)
  const gbGeo = sculptOrganicBlob({
    uSegs: 14,
    vSegs: 12,
    deform: (d, out) => {
      const pear = d.z < 0 ? 1 - (-d.z) * 0.48 : 1 + d.z * 0.08;
      out.set(d.x * 0.02 * pear, d.y * 0.019 * pear, d.z * 0.025);
    },
  });
  addFrogMesh(org, gbGeo, cache, 'organ', '#2B8A56', false, false, 'wet-organ', 'frog-org-gallbladder', 'organs', P(-0.003, 0.021, -0.004));

  // Lobulated Dendritic Pancreas (frog-org-pancreas)
  addFrogMesh(
    org,
    sculptLoftAlongCurve(
      [P(0.0052, 0.0235, -0.016), P(0.0012, 0.022, -0.0135), P(-0.0042, 0.023, -0.0115)],
      {
        tubularSegments: 12,
        radialSegments: 8,
        profile: (u, theta, cosT, sinT) => {
          const lobule = 1 + 0.22 * Math.sin(u * Math.PI * 6) * Math.cos(theta * 3);
          const r = (0.009 + 0.0055 * Math.sin(u * Math.PI)) * lobule;
          return [r * cosT, r * 0.72 * sinT];
        },
        capDome: 0.35,
      },
    ),
    cache,
    'organ',
    '#E0CB8B',
    false,
    false,
    'wet-organ',
    'frog-org-pancreas',
    'organs',
  );

  // Plum-Red Lenticular Spleen (frog-org-spleen)
  addFrogMesh(
    org,
    sculptOrganicBlob({
      uSegs: 12,
      vSegs: 10,
      deform: (d, out) => out.set(d.x * 0.018, d.y * 0.015, d.z * 0.022),
    }),
    cache,
    'organ',
    '#78263C',
    false,
    false,
    'wet-organ',
    'frog-org-spleen',
    'organs',
    P(-0.0022, 0.025, -0.029),
  );

  // Coiled Small Intestine (Duodenum & Ileum) (frog-org-small-intestine)
  const siPts: [number, number, number][] = [
    P(0.0032, 0.024, -0.021),
    P(-0.0075, 0.021, -0.018),
    P(-0.0098, 0.018, -0.027),
    P(0.001, 0.017, -0.032),
    P(0.0078, 0.019, -0.026),
    P(-0.0038, 0.016, -0.022),
    P(-0.006, 0.02, -0.034),
    P(0, 0.022, -0.037),
  ];
  addFrogMesh(
    org,
    sculptLoftAlongCurve(siPts, {
      tubularSegments: tSeg + 18,
      radialSegments: rSeg,
      profile: (u, _t, cosT, sinT) => {
        const r = 0.0168 - 0.0028 * u;
        return [r * cosT, r * 0.94 * sinT];
      },
      capDome: 0.3,
    }),
    cache,
    'organ',
    '#D4A383',
    false,
    false,
    'wet-organ',
    'frog-org-small-intestine',
    'organs',
  );

  // Sacculated Large Intestine / Rectum (frog-org-large-intestine)
  addFrogMesh(
    org,
    sculptLoftAlongCurve(
      [P(0, 0.022, -0.037), P(0, 0.021, -0.043), P(0, 0.0205, -0.0475)],
      {
        tubularSegments: 12,
        radialSegments: rSeg,
        profile: (u, _t, cosT, sinT) => {
          const swell = 0.023 + 0.007 * Math.sin(u * Math.PI) - 0.006 * u;
          return [swell * 1.05 * cosT, swell * 0.9 * sinT];
        },
        capDome: 0.35,
      },
    ),
    cache,
    'organ',
    '#B57E64',
    false,
    false,
    'wet-organ',
    'frog-org-large-intestine',
    'organs',
  );

  // Terminal Muscular Cloaca (frog-org-cloaca)
  addFrogMesh(
    org,
    sculptOrganicBlob({
      uSegs: 14,
      vSegs: 10,
      deform: (d, out) => {
        const ventTaper = d.z > 0 ? 1 - d.z * 0.38 : 1;
        out.set(d.x * 0.024 * ventTaper, d.y * 0.018 * ventTaper, d.z * 0.021);
      },
    }),
    cache,
    'organ',
    '#9E6254',
    false,
    false,
    'wet-organ',
    'frog-org-cloaca',
    'organs',
    P(0, 0.0205, -0.0495),
  );

  // ===================================================================
  // D. URINARY, EXCRETORY & REPRODUCTIVE SYSTEMS
  // ===================================================================
  const kidBase = new THREE.Color('#783126');
  const adrenalGold = new THREE.Color('#D8AD48');

  for (const s of [-1, 1]) {
    // Lobulated Mesonephric Kidneys with Golden Ventral Adrenal Band (frog-org-kidneys)
    const kidGeo = sculptOrganicBlob({
      uSegs: seg.sphereU,
      vSegs: seg.sphereV,
      deform: (d, out) => {
        const lobules = 1 + 0.08 * Math.sin(d.z * 11);
        out.set(d.x * 0.021 * lobules, d.y * 0.014, d.z * 0.058);
      },
      colorFn: (d) => {
        const band = d.y < 0 ? Math.exp(-Math.pow(d.x / 0.28, 2)) : 0;
        tmpC.copy(kidBase).lerp(adrenalGold, band * 0.72);
        return tmpC;
      },
    });
    addFrogMesh(
      org,
      kidGeo,
      cache,
      'organ',
      '#FFFFFF',
      true,
      false,
      'wet-organ',
      'frog-org-kidneys',
      'organs',
      P(s * 0.0065, 0.0335, -0.024),
      [0.08, 0, 0],
    );

    // Palmate Finger-Like Yellow Fat Bodies (Corpora adiposa) (frog-org-fat-bodies)
    const fbParts: THREE.BufferGeometry[] = [];
    for (let f = -1; f <= 1; f++) {
      fbParts.push(
        sculptLoftAlongCurve(
          [
            P(s * 0.007, 0.032, -0.015),
            P(s * (0.0092 + f * 0.0022), 0.033, -0.006),
            P(s * (0.0102 + f * 0.0032), 0.032, 0.0008),
          ],
          {
            tubularSegments: 8,
            radialSegments: 7,
            profile: (u, _t, cosT, sinT) => {
              const r = 0.0125 * (1 - 0.62 * u) + 0.002 * Math.sin(u * Math.PI * 3);
              return [r * cosT, r * 0.72 * sinT];
            },
            capDome: 0.45,
          },
        ),
      );
    }
    addFrogMesh(org, mergeSculptedGeometries(fbParts), cache, 'organ', '#E2BF4D', false, false, 'wet-organ', 'frog-org-fat-bodies', 'organs');

    // Paired Thin Mesonephric Ureters (frog-org-ureters — Advanced)
    addFrogMesh(
      org,
      sculptLoftAlongCurve(
        [P(s * 0.0065, 0.031, -0.033), P(s * 0.0045, 0.026, -0.043), P(s * 0.002, 0.021, -0.05)],
        {
          tubularSegments: 8,
          radialSegments: 6,
          profile: (_u, _t, cosT, sinT) => [0.0058 * cosT, 0.0058 * sinT],
          capDome: 0.3,
        },
      ),
      cache,
      'organ',
      '#D6C9A5',
      false,
      false,
      'wet-organ',
      'frog-org-ureters',
      'organs',
    );

    // Male Ovoid Testes (frog-org-testes)
    addFrogMesh(
      org,
      sculptOrganicBlob({
        uSegs: 12,
        vSegs: 10,
        deform: (d, out) => out.set(d.x * 0.015, d.y * 0.013, d.z * 0.023),
      }),
      cache,
      'organ',
      '#EFE0B8',
      false,
      false,
      'wet-organ',
      'frog-org-testes',
      'organs',
      P(s * 0.0055, 0.0308, -0.02),
    );

    // Female Lobulated Multi-Follicle Ovaries (continuous organic berry-like sac!) (frog-org-ovaries)
    const ovaryBase = new THREE.Color('#645245');
    const ovaryEgg = new THREE.Color('#8A755E');
    const ovGeo = sculptOrganicBlob({
      uSegs: seg.sphereU + 4,
      vSegs: seg.sphereV + 2,
      deform: (d, out) => {
        const eggs =
          0.5 +
          0.5 * Math.sin(d.x * 18) * Math.sin(d.y * 16) * Math.cos(d.z * 16);
        const rBump = 1 + eggs * 0.24;
        out.set(d.x * 0.022 * rBump, d.y * 0.018 * rBump, d.z * 0.036 * rBump);
      },
      colorFn: (d) => {
        const eggs = 0.5 + 0.5 * Math.sin(d.x * 18) * Math.sin(d.y * 16);
        tmpC.copy(ovaryBase).lerp(ovaryEgg, eggs);
        return tmpC;
      },
    });
    addFrogMesh(
      org,
      ovGeo,
      cache,
      'organ',
      '#FFFFFF',
      true,
      false,
      'wet-organ',
      'frog-org-ovaries',
      'organs',
      P(s * 0.014, 0.0275, -0.025),
    );

    // Female Tightly Sinuous Coiled Oviducts & Posterior Ovisacs (frog-org-oviducts — Advanced)
    const ovPts: [number, number, number][] = [
      P(s * 0.016, 0.0355, -0.005),
      P(s * 0.0195, 0.031, -0.011),
      P(s * 0.0155, 0.0285, -0.016),
      P(s * 0.02, 0.0265, -0.022),
      P(s * 0.016, 0.025, -0.028),
      P(s * 0.019, 0.0235, -0.034),
      P(s * 0.014, 0.0215, -0.041),
      P(s * 0.0042, 0.02, -0.05),
    ];
    addFrogMesh(
      org,
      sculptLoftAlongCurve(ovPts, {
        tubularSegments: tSeg + 12,
        radialSegments: 8,
        profile: (u, _t, cosT, sinT) => {
          // Widens caudally into thin-walled ovisac before entering cloaca
          const ovisac = Math.exp(-Math.pow((u - 0.85) / 0.14, 2)) * 0.005;
          const r = 0.0082 + ovisac;
          return [r * cosT, r * 0.9 * sinT];
        },
        capDome: 0.35,
      }),
      cache,
      'organ',
      '#EFE6D8',
      false,
      false,
      'wet-organ',
      'frog-org-oviducts',
      'organs',
    );
  }

  // Bilobed Thin-Walled Urinary Bladder (frog-org-bladder)
  const bladParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    bladParts.push(
      sculptOrganicBlob({
        uSegs: 12,
        vSegs: 10,
        deform: (d, out) => {
          const lobe = 1 + 0.12 * d.z;
          out.set(d.x * 0.029 * lobe, d.y * 0.021, d.z * 0.034);
        },
      }).translate(...P(s * 0.0046, 0.0165, -0.046)),
    );
  }
  addFrogMesh(org, mergeSculptedGeometries(bladParts), cache, 'organ', '#D9CFC0', false, false, 'wet-organ', 'frog-org-bladder', 'organs');

  // ===================================================================
  // E. NERVOUS & SENSORY SYSTEM (Linear Amphibian Brain & Spinal Cord)
  // ===================================================================
  const brainY = 0.0535;
  // Olfactory Lobes (frog-org-olfactory-lobes — Advanced)
  const olfParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    olfParts.push(
      sculptOrganicBlob({
        uSegs: 10,
        vSegs: 8,
        deform: (d, out) => {
          const frontTaper = d.z < 0 ? 1 - (-d.z) * 0.45 : 1;
          out.set(d.x * 0.011 * frontTaper, d.y * 0.009 * frontTaper, d.z * 0.019);
        },
      }).translate(...P(s * 0.002, brainY - 0.0005, 0.0675)),
    );
  }
  addFrogMesh(org, mergeSculptedGeometries(olfParts), cache, 'organ', '#E6C6B8', false, false, 'wet-organ', 'frog-org-olfactory-lobes', 'organs');

  // Paired Teardrop Cerebral Hemispheres (frog-org-cerebrum)
  const cerParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    cerParts.push(
      sculptOrganicBlob({
        uSegs: 14,
        vSegs: 10,
        deform: (d, out) => {
          const frontTaper = d.z < 0 ? 1 - (-d.z) * 0.38 : 1;
          const flatMedial = d.x * (-s) < 0 ? 0.65 : 1.05;
          out.set(d.x * 0.016 * frontTaper * flatMedial, d.y * 0.014, d.z * 0.031);
        },
      }).translate(...P(s * 0.003, brainY + 0.0004, 0.0575)),
    );
  }
  addFrogMesh(org, mergeSculptedGeometries(cerParts), cache, 'organ', '#E0B9AC', false, false, 'wet-organ', 'frog-org-cerebrum', 'organs');

  // Paired Protruding Optic Lobes (Mesencephalon) (frog-org-optic-lobes)
  const optParts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    optParts.push(
      sculptOrganicBlob({
        uSegs: 14,
        vSegs: 10,
        deform: (d, out) => out.set(d.x * 0.017, d.y * 0.016, d.z * 0.019),
      }).translate(...P(s * 0.0036, brainY + 0.0008, 0.047)),
    );
  }
  addFrogMesh(org, mergeSculptedGeometries(optParts), cache, 'organ', '#D6A99C', false, false, 'wet-organ', 'frog-org-optic-lobes', 'organs');

  // Transverse Cerebellum Crest & Medulla Oblongata (frog-org-cerebellum-medulla — Advanced)
  const cbMedParts: THREE.BufferGeometry[] = [
    sculptContouredSheet(6, 10, (u, v, outPos, outN) => {
      const x = (v * 2 - 1) * 0.022;
      const y = (brainY + 0.001) * S + Math.sin(u * Math.PI) * 0.004;
      const z = -0.041 * S + (u - 0.5) * 0.014;
      outPos.set(x, y, z);
      outN.set(0, 1, 0);
      return 0.005 * Math.sin(Math.max(0.15, v) * Math.PI * 0.85);
    }),
    sculptLoftAlongCurve(
      [P(0, brainY, 0.04), P(0, 0.0518, 0.032), P(0, 0.051, 0.028)],
      {
        tubularSegments: 8,
        radialSegments: 8,
        profile: (u, _t, cosT, sinT) => {
          const r = 0.016 - 0.004 * u;
          return [r * 1.15 * cosT, r * 0.8 * sinT];
        },
        capDome: 0.3,
      },
    ),
  ];
  addFrogMesh(org, mergeSculptedGeometries(cbMedParts), cache, 'organ', '#CFA092', false, false, 'wet-organ', 'frog-org-cerebellum-medulla', 'organs');

  // Spinal Cord (inside neural canals!) + Brachial & Sciatic Nerve Plexuses (frog-org-spinal-cord)
  const cordParts: THREE.BufferGeometry[] = [
    sculptLoftAlongCurve(
      [
        P(0, 0.0505, 0.028),
        P(0, 0.0472, 0.008),
        P(0, 0.042, -0.018),
        P(0, 0.037, -0.03),
        P(0, 0.03, -0.044),
      ],
      {
        tubularSegments: 16,
        radialSegments: 8,
        profile: (u, _t, cosT, sinT) => {
          const brachialSwell = Math.exp(-Math.pow((u - 0.22) / 0.1, 2)) * 0.003;
          const lumbarSwell = Math.exp(-Math.pow((u - 0.65) / 0.1, 2)) * 0.0025;
          const filumTaper = u > 0.72 ? 1 - ((u - 0.72) / 0.28) * 0.65 : 1;
          const r = (0.0095 + brachialSwell + lumbarSwell) * filumTaper;
          return [r * 1.15 * cosT, r * 0.88 * sinT];
        },
        capDome: 0.3,
      },
    ),
  ];
  for (const s of [-1, 1]) {
    // Brachial nerve plexus to forelimb
    cordParts.push(
      sculptLoftAlongCurve(
        [P(s * 0.002, 0.047, 0.015), P(s * 0.01, 0.041, 0.016), FROG_J.shoulder(s)],
        {
          tubularSegments: 8,
          radialSegments: 6,
          profile: (u, _t, cosT, sinT) => {
            const r = 0.0045 * (1 - 0.35 * u);
            return [r * cosT, r * sinT];
          },
          capDome: 0.3,
        },
      ),
    );
    // Large paired Sciatic Nerve sweeping along femur toward knee inside thigh musculature
    const kneePt = FROG_J.knee(s);
    cordParts.push(
      sculptLoftAlongCurve(
        [
          P(s * 0.0025, 0.0385, -0.025),
          P(s * 0.012, 0.029, -0.042),
          [kneePt[0] * 0.9, kneePt[1], kneePt[2] + 0.01],
        ],
        {
          tubularSegments: 12,
          radialSegments: 7,
          profile: (u, _t, cosT, sinT) => {
            const r = 0.0062 * (1 - 0.28 * u);
            return [r * cosT, r * sinT];
          },
          capDome: 0.3,
        },
      ),
    );
  }
  addFrogMesh(org, mergeSculptedGeometries(cordParts), cache, 'organ', '#EFE4D3', false, false, 'wet-organ', 'frog-org-spinal-cord', 'organs');
}
