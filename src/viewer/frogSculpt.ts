import * as THREE from 'three';

// =====================================================================
// Organic Biological Mesh Sculpting Toolkit for Anatomia Atlas
// Generates continuous, twist-free Bishop-frame lofts, welded organic
// blobs, osteological long bones, vertebrae, fenestrated skulls, and
// striated fibre-attributed muscle sheets — zero raw boxes/spheres.
// =====================================================================

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _qRot = new THREE.Quaternion();

/** Smooth deterministic hash in [0, 1]. */
export function hash3(ix: number, iy: number, iz: number): number {
  let n = (ix * 374761393 + iy * 668265263 + iz * 1442695041) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

/** Smooth 3D value noise in [0, 1]. */
export function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const n000 = hash3(xi, yi, zi);
  const n100 = hash3(xi + 1, yi, zi);
  const n010 = hash3(xi, yi + 1, zi);
  const n110 = hash3(xi + 1, yi + 1, zi);
  const n001 = hash3(xi, yi, zi + 1);
  const n101 = hash3(xi + 1, yi, zi + 1);
  const n011 = hash3(xi, yi + 1, zi + 1);
  const n111 = hash3(xi + 1, yi + 1, zi + 1);

  const x00 = n000 + (n100 - n000) * u;
  const x10 = n010 + (n110 - n010) * u;
  const x01 = n001 + (n101 - n001) * u;
  const x11 = n011 + (n111 - n011) * u;

  const y0 = x00 + (x10 - x00) * v;
  const y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}

/** 3-octave FBM noise centered around 0 (range ~ [-0.5, 0.5]). */
export function fbm3(x: number, y: number, z: number): number {
  const a = noise3(x, y, z) - 0.5;
  const b = noise3(x * 2.07 + 11.3, y * 2.07 + 5.7, z * 2.07 + 17.1) - 0.5;
  const c = noise3(x * 4.31 + 29.4, y * 4.31 + 19.2, z * 4.31 + 7.8) - 0.5;
  return a * 0.56 + b * 0.29 + c * 0.15;
}

export interface BishopFrame {
  pos: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3;
  binormal: THREE.Vector3;
}

/** Computes twist-free Parallel Transport (Bishop) frames along any 3D curve. */
export function computeBishopFrames(
  curve: THREE.Curve<THREE.Vector3>,
  steps: number,
  upHint: THREE.Vector3 = new THREE.Vector3(0, 1, 0),
): BishopFrame[] {
  const frames: BishopFrame[] = [];
  const t0 = curve.getTangentAt(0).normalize();

  // Pick initial normal orthogonal to t0 using upHint (fallback to X axis if parallel)
  const ref = Math.abs(t0.dot(upHint)) > 0.92 ? new THREE.Vector3(1, 0, 0) : upHint;
  const n0 = new THREE.Vector3().crossVectors(ref, t0).normalize();
  const b0 = new THREE.Vector3().crossVectors(t0, n0).normalize();

  frames.push({
    pos: curve.getPointAt(0),
    tangent: t0,
    normal: n0,
    binormal: b0,
  });

  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const prev = frames[i - 1];
    const t = curve.getTangentAt(u).normalize();
    _qRot.setFromUnitVectors(prev.tangent, t);
    const n = prev.normal.clone().applyQuaternion(_qRot).normalize();
    const b = new THREE.Vector3().crossVectors(t, n).normalize();
    frames.push({
      pos: curve.getPointAt(u),
      tangent: t,
      normal: n,
      binormal: b,
    });
  }
  return frames;
}

/** Averages normals across coincident seam vertices on closed ring meshes (eliminates UV seam lines). */
export function weldLoopNormals(
  geo: THREE.BufferGeometry,
  rings: number,
  segs: number,
): void {
  const norm = geo.attributes.normal;
  if (!norm) return;
  const row = segs + 1;
  for (let i = 0; i <= rings; i++) {
    const a = i * row;
    const b = i * row + segs;
    const nx = norm.getX(a) + norm.getX(b);
    const ny = norm.getY(a) + norm.getY(b);
    const nz = norm.getZ(a) + norm.getZ(b);
    const len = Math.hypot(nx, ny, nz) || 1;
    norm.setXYZ(a, nx / len, ny / len, nz / len);
    norm.setXYZ(b, nx / len, ny / len, nz / len);
  }
  norm.needsUpdate = true;
}

export interface LoftCurveOptions {
  tubularSegments: number;
  radialSegments: number;
  upHint?: THREE.Vector3;
  /** Returns local (normalOffset, binormalOffset) given u in [0,1] and theta in [0, 2*PI). */
  profile: (
    u: number,
    theta: number,
    cosT: number,
    sinT: number,
  ) => [number, number];
  capStart?: boolean;
  capEnd?: boolean;
  /** Rounded dome cap protrusion as fraction of end radius (default 0.38). */
  capDome?: number;
  colorFn?: (
    u: number,
    theta: number,
    worldPos: THREE.Vector3,
    cosT: number,
    sinT: number,
  ) => THREE.Color;
  /** Optional fibre attribute; direction defaults to curve tangent if fibreMode='along'. */
  fibre?: {
    mode: 'along' | 'circumferential' | 'custom';
    tendonFn?: (u: number, theta: number, cosT: number, sinT: number) => number;
    customDirFn?: (
      u: number,
      theta: number,
      frame: BishopFrame,
      target: THREE.Vector3,
    ) => void;
  };
  uvScale?: [number, number];
}

/**
 * Sculpts a continuous closed or open tubular biological mesh along a smooth 3D curve
 * using twist-free Bishop frames, rounded dome end-caps, optional vertex colors, and
 * optional `_fibre` fascicle/tendon attributes.
 */
export function sculptLoftAlongCurve(
  points: [number, number, number][],
  opts: LoftCurveOptions,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    false,
    'catmullrom',
    0.5,
  );
  const {
    tubularSegments: tSegs,
    radialSegments: rSegs,
    upHint,
    profile,
    capStart = true,
    capEnd = true,
    capDome = 0.36,
    colorFn,
    fibre,
    uvScale = [1, 1],
  } = opts;

  const frames = computeBishopFrames(curve, tSegs, upHint);
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const fibres: number[] = [];
  const indices: number[] = [];

  const tmpPos = new THREE.Vector3();
  const tmpFibre = new THREE.Vector3();

  // Build ring helper (shrink scales cross-section for smooth rounded dome caps)
  const ringEntries: {
    u: number;
    frame: BishopFrame;
    axialOffset: number;
    shrink: number;
  }[] = [];

  if (capStart) {
    // 2 smooth dome taper rings before u=0
    const f0 = frames[0];
    const rEst = Math.max(0.002, Math.hypot(...profile(0, 0, 1, 0)));
    ringEntries.push({ u: 0, frame: f0, axialOffset: -rEst * capDome, shrink: 0.08 });
    ringEntries.push({ u: 0, frame: f0, axialOffset: -rEst * capDome * 0.55, shrink: 0.62 });
  }

  for (let i = 0; i <= tSegs; i++) {
    ringEntries.push({
      u: i / tSegs,
      frame: frames[i],
      axialOffset: 0,
      shrink: 1,
    });
  }

  if (capEnd) {
    const f1 = frames[tSegs];
    const rEst = Math.max(0.002, Math.hypot(...profile(1, 0, 1, 0)));
    ringEntries.push({ u: 1, frame: f1, axialOffset: rEst * capDome * 0.55, shrink: 0.62 });
    ringEntries.push({ u: 1, frame: f1, axialOffset: rEst * capDome, shrink: 0.08 });
  }

  const totalRings = ringEntries.length - 1;
  const row = rSegs + 1;

  for (let i = 0; i <= totalRings; i++) {
    const entry = ringEntries[i];
    const { u, frame, axialOffset, shrink } = entry;
    for (let j = 0; j <= rSegs; j++) {
      const v = j / rSegs;
      const theta = v * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const [dn, db] = profile(u, theta, cosT, sinT);
      tmpPos
        .copy(frame.pos)
        .addScaledVector(frame.tangent, axialOffset)
        .addScaledVector(frame.normal, dn * shrink)
        .addScaledVector(frame.binormal, db * shrink);

      positions.push(tmpPos.x, tmpPos.y, tmpPos.z);
      uvs.push(u * uvScale[0], v * uvScale[1]);

      if (colorFn) {
        const col = colorFn(u, theta, tmpPos, cosT, sinT);
        colors.push(col.r, col.g, col.b);
      }

      if (fibre) {
        if (fibre.mode === 'along') {
          tmpFibre.copy(frame.tangent);
        } else if (fibre.mode === 'circumferential') {
          tmpFibre
            .copy(frame.normal)
            .multiplyScalar(-sinT)
            .addScaledVector(frame.binormal, cosT)
            .normalize();
        } else if (fibre.customDirFn) {
          fibre.customDirFn(u, theta, frame, tmpFibre);
          if (tmpFibre.lengthSq() > 1e-6) tmpFibre.normalize();
        } else {
          tmpFibre.copy(frame.tangent);
        }
        const tendon = fibre.tendonFn ? fibre.tendonFn(u, theta, cosT, sinT) : 0;
        fibres.push(tmpFibre.x, tmpFibre.y, tmpFibre.z, THREE.MathUtils.clamp(tendon, 0, 1));
      }
    }
  }

  for (let i = 0; i < totalRings; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + j + 1;
      const d = i * row + j + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  // Close tiny polar apex if capped
  if (capStart) {
    const f0 = frames[0];
    const rEst = Math.max(0.002, Math.hypot(...profile(0, 0, 1, 0)));
    const pole = f0.pos.clone().addScaledVector(f0.tangent, -rEst * capDome * 1.04);
    const poleIdx = positions.length / 3;
    positions.push(pole.x, pole.y, pole.z);
    uvs.push(0, 0.5);
    if (colorFn) {
      const c = colorFn(0, 0, pole, 1, 0);
      colors.push(c.r, c.g, c.b);
    }
    if (fibre) {
      const t = fibre.tendonFn ? fibre.tendonFn(0, 0, 1, 0) : 0;
      fibres.push(f0.tangent.x, f0.tangent.y, f0.tangent.z, THREE.MathUtils.clamp(t, 0, 1));
    }
    for (let j = 0; j < rSegs; j++) {
      indices.push(poleIdx, j + 1, j);
    }
  }

  if (capEnd) {
    const f1 = frames[tSegs];
    const rEst = Math.max(0.002, Math.hypot(...profile(1, 0, 1, 0)));
    const pole = f1.pos.clone().addScaledVector(f1.tangent, rEst * capDome * 1.04);
    const poleIdx = positions.length / 3;
    positions.push(pole.x, pole.y, pole.z);
    uvs.push(uvScale[0], 0.5);
    if (colorFn) {
      const c = colorFn(1, 0, pole, 1, 0);
      colors.push(c.r, c.g, c.b);
    }
    if (fibre) {
      const t = fibre.tendonFn ? fibre.tendonFn(1, 0, 1, 0) : 0;
      fibres.push(f1.tangent.x, f1.tangent.y, f1.tangent.z, THREE.MathUtils.clamp(t, 0, 1));
    }
    const base = totalRings * row;
    for (let j = 0; j < rSegs; j++) {
      indices.push(poleIdx, base + j, base + j + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (colorFn) geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  if (fibre) geo.setAttribute('_fibre', new THREE.Float32BufferAttribute(fibres, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  weldLoopNormals(geo, totalRings, rSegs);
  return geo;
}

export interface SculptBlobOptions {
  uSegs: number;
  vSegs: number;
  /** Deforms unit direction vector `(nx, ny, nz)` into final local point. */
  deform: (dir: THREE.Vector3, out: THREE.Vector3) => void;
  colorFn?: (dir: THREE.Vector3, pos: THREE.Vector3) => THREE.Color;
  fibre?: {
    dirFn: (dir: THREE.Vector3, pos: THREE.Vector3, out: THREE.Vector3) => number;
  };
}

/**
 * Sculpts a seamless closed organic solid (organ, heart chamber, liver lobe, muscle belly,
 * articular head) from a high-resolution spherical parameterization with welded seam normals.
 */
export function sculptOrganicBlob(opts: SculptBlobOptions): THREE.BufferGeometry {
  const { uSegs, vSegs, deform, colorFn, fibre } = opts;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const fibres: number[] = [];
  const indices: number[] = [];

  const dir = new THREE.Vector3();
  const out = new THREE.Vector3();
  const fOut = new THREE.Vector3();

  for (let iy = 0; iy <= vSegs; iy++) {
    const v = iy / vSegs;
    const phi = v * Math.PI; // 0 (top) .. PI (bottom)
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);

    for (let ix = 0; ix <= uSegs; ix++) {
      const u = ix / uSegs;
      const theta = u * Math.PI * 2;
      dir.set(sinP * Math.cos(theta), cosP, sinP * Math.sin(theta));
      deform(dir, out);
      positions.push(out.x, out.y, out.z);
      uvs.push(u, 1 - v);

      if (colorFn) {
        const c = colorFn(dir, out);
        colors.push(c.r, c.g, c.b);
      }
      if (fibre) {
        const tendon = fibre.dirFn(dir, out, fOut);
        if (fOut.lengthSq() > 1e-6) fOut.normalize();
        fibres.push(fOut.x, fOut.y, fOut.z, THREE.MathUtils.clamp(tendon, 0, 1));
      }
    }
  }

  const row = uSegs + 1;
  for (let iy = 0; iy < vSegs; iy++) {
    for (let ix = 0; ix < uSegs; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = (iy + 1) * row + ix;
      const d = c + 1;
      if (iy !== 0) indices.push(a, c, b);
      if (iy !== vSegs - 1) indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (colorFn) geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  if (fibre) geo.setAttribute('_fibre', new THREE.Float32BufferAttribute(fibres, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  weldLoopNormals(geo, vSegs, uSegs);
  return geo;
}

/**
 * Sculpts a planar contoured sheet with thickness (e.g. suprascapula, hyoid plate,
 * sternum, abdominal wall, webbing membrane) with smooth rounded edges.
 */
export function sculptContouredSheet(
  uSegs: number,
  vSegs: number,
  samplePoint: (
    u: number,
    v: number,
    outPos: THREE.Vector3,
    outNormal: THREE.Vector3,
  ) => number, // returns half-thickness at (u, v)
  colorFn?: (u: number, v: number, pos: THREE.Vector3, sideSign: number) => THREE.Color,
  fibreFn?: (
    u: number,
    v: number,
    pos: THREE.Vector3,
    outDir: THREE.Vector3,
  ) => number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const fibres: number[] = [];
  const indices: number[] = [];

  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const f = new THREE.Vector3();
  const row = vSegs + 1;

  const pushSide = (sideSign: 1 | -1, flipWind: boolean) => {
    const startIdx = positions.length / 3;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      for (let iv = 0; iv <= vSegs; iv++) {
        const v = iv / vSegs;
        const halfT = Math.max(0.0006, samplePoint(u, v, p, n));
        n.normalize();
        const edgeU = Math.min(u, 1 - u);
        const edgeV = Math.min(v, 1 - v);
        const edgeTaper = THREE.MathUtils.smoothstep(Math.min(edgeU, edgeV), 0, 0.08);
        const offset = sideSign * halfT * (0.25 + 0.75 * edgeTaper);
        const vx = p.x + n.x * offset;
        const vy = p.y + n.y * offset;
        const vz = p.z + n.z * offset;
        positions.push(vx, vy, vz);
        uvs.push(u, v);

        if (colorFn) {
          _vA.set(vx, vy, vz);
          const col = colorFn(u, v, _vA, sideSign);
          colors.push(col.r, col.g, col.b);
        }
        if (fibreFn) {
          _vA.set(vx, vy, vz);
          const tendon = fibreFn(u, v, _vA, f);
          if (f.lengthSq() > 1e-6) f.normalize();
          fibres.push(f.x, f.y, f.z, THREE.MathUtils.clamp(tendon, 0, 1));
        }
      }
    }

    for (let iu = 0; iu < uSegs; iu++) {
      for (let iv = 0; iv < vSegs; iv++) {
        const a = startIdx + iu * row + iv;
        const b = a + 1;
        const c = startIdx + (iu + 1) * row + iv;
        const d = c + 1;
        if (flipWind) {
          indices.push(a, c, b, b, c, d);
        } else {
          indices.push(a, b, c, b, d, c);
        }
      }
    }
    return startIdx;
  };

  const topIdx = pushSide(1, false);
  const botIdx = pushSide(-1, true);

  // Stitch perimeter border cleanly so sheet is watertight
  for (let iu = 0; iu < uSegs; iu++) {
    const t0 = topIdx + iu * row;
    const t1 = topIdx + (iu + 1) * row;
    const b0 = botIdx + iu * row;
    const b1 = botIdx + (iu + 1) * row;
    indices.push(t0, b0, t1, t1, b0, b1);

    const te0 = t0 + vSegs;
    const te1 = t1 + vSegs;
    const be0 = b0 + vSegs;
    const be1 = b1 + vSegs;
    indices.push(te0, te1, be0, te1, be1, be0);
  }
  for (let iv = 0; iv < vSegs; iv++) {
    const t0 = topIdx + iv;
    const t1 = t0 + 1;
    const b0 = botIdx + iv;
    const b1 = b0 + 1;
    indices.push(t0, t1, b0, t1, b1, b0);

    const tr0 = topIdx + uSegs * row + iv;
    const tr1 = tr0 + 1;
    const br0 = botIdx + uSegs * row + iv;
    const br1 = br0 + 1;
    indices.push(tr0, br0, tr1, tr1, br0, br1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (colorFn) geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  if (fibreFn) geo.setAttribute('_fibre', new THREE.Float32BufferAttribute(fibres, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a single anatomically realistic osteological long bone between `a` and `b`
 * with natural shaft bowing, flared proximal head, diaphyseal waist, optionally bilobed
 * fused-bone sulcus (for radioulna / tibiofibula), and distal bicondylar epiphysis.
 */
export function sculptLongBone(
  a: [number, number, number],
  b: [number, number, number],
  opts: {
    rProx: number;
    rShaft: number;
    rDist: number;
    bowAmp?: number;
    bowDir?: [number, number, number];
    fusedSulcus?: number; // >0 creates double-shaft furrow (radius+ulna or tibia+fibula)
    tubularSegments?: number;
    radialSegments?: number;
  },
): THREE.BufferGeometry {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const mid = va.clone().lerp(vb, 0.5);
  if (opts.bowAmp && opts.bowDir) {
    mid.addScaledVector(new THREE.Vector3(...opts.bowDir).normalize(), opts.bowAmp);
  } else {
    mid.y += (opts.bowAmp ?? 0);
  }

  const tSegs = opts.tubularSegments ?? 14;
  const rSegs = opts.radialSegments ?? 14;
  const sulcus = opts.fusedSulcus ?? 0;

  return sculptLoftAlongCurve(
    [
      [va.x, va.y, va.z],
      [mid.x, mid.y, mid.z],
      [vb.x, vb.y, vb.z],
    ],
    {
      tubularSegments: tSegs,
      radialSegments: rSegs,
      profile: (u, theta, cosT, sinT) => {
        // Hourglass shaft + flared proximal head & bicondylar distal end
        const proxFlare = Math.exp(-Math.pow(u / 0.14, 2));
        const distFlare = Math.exp(-Math.pow((1 - u) / 0.14, 2));
        const baseR =
          opts.rShaft +
          (opts.rProx - opts.rShaft) * proxFlare +
          (opts.rDist - opts.rShaft) * distFlare;

        // Bicondylar widening near distal end + slight fused sulcus groove along shaft
        const condyle = 1 + distFlare * 0.28 * Math.cos(theta * 2);
        const midFade = Math.sin(u * Math.PI);
        const furrow = sulcus > 0 ? 1 - sulcus * midFade * Math.pow(Math.cos(theta), 2) : 1;
        const r = baseR * condyle * furrow;

        // Slight flattening in normal direction on fused bones
        const flatN = sulcus > 0 ? 1.15 : 1.0;
        const flatB = sulcus > 0 ? 0.78 : 0.94;
        return [r * flatN * cosT, r * flatB * sinT];
      },
      capStart: true,
      capEnd: true,
      capDome: 0.45,
    },
  );
}

/**
 * Sculpts an articulated eye sphere whose UV center (0.5, 0.5) faces along `outwardDir`
 * so the golden iris + horizontal elliptical pupil texture maps naturally outward.
 */
export function sculptFrogEyeball(
  radius: number,
  outwardDir: THREE.Vector3,
  uSegs: number,
  vSegs: number,
): THREE.BufferGeometry {
  const fwd = outwardDir.clone().normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(up, fwd).normalize();
  const trueUp = new THREE.Vector3().crossVectors(fwd, right).normalize();

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();

  for (let iy = 0; iy <= vSegs; iy++) {
    const v = iy / vSegs;
    const phi = v * Math.PI; // 0 = outward pupil center, PI = rear optic stalk
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);

    for (let ix = 0; ix <= uSegs; ix++) {
      const u = ix / uSegs;
      const theta = u * Math.PI * 2;
      const lx = sinP * Math.cos(theta);
      const ly = sinP * Math.sin(theta);
      const lz = cosP;

      // Slight corneal bulge around pupil center (lz > 0.65)
      const corneaBulge = lz > 0.62 ? 1 + Math.pow((lz - 0.62) / 0.38, 1.5) * 0.08 : 1;
      const rx = radius * 1.04 * corneaBulge;
      const ry = radius * 0.96 * corneaBulge;
      const rz = radius * 0.98 * corneaBulge;

      p.set(0, 0, 0)
        .addScaledVector(right, lx * rx)
        .addScaledVector(trueUp, ly * ry)
        .addScaledVector(fwd, lz * rz);

      positions.push(p.x, p.y, p.z);

      // Planar azimuthal projection centered at (0.5, 0.5) on front hemisphere (lz >= 0)
      const projR = lz >= 0 ? sinP * 0.48 : 0.48 + (1 - lz) * 0.02;
      const uvX = 0.5 + Math.cos(theta) * projR;
      const uvY = 0.5 + Math.sin(theta) * projR;
      uvs.push(THREE.MathUtils.clamp(uvX, 0.01, 0.99), THREE.MathUtils.clamp(uvY, 0.01, 0.99));
    }
  }

  const row = uSegs + 1;
  for (let iy = 0; iy < vSegs; iy++) {
    for (let ix = 0; ix < uSegs; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = (iy + 1) * row + ix;
      const d = c + 1;
      if (iy !== 0) indices.push(a, b, c);
      if (iy !== vSegs - 1) indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  weldLoopNormals(geo, vSegs, uSegs);
  return geo;
}

/** Merges multiple compatible BufferGeometries cleanly into a single draw-call geometry. */
export function mergeSculptedGeometries(
  geos: THREE.BufferGeometry[],
): THREE.BufferGeometry {
  if (geos.length === 1) return geos[0];

  const hasColor = geos.every((g) => Boolean(g.attributes.color));
  const hasFibre = geos.every((g) => Boolean(g.attributes._fibre));
  const hasUv = geos.every((g) => Boolean(g.attributes.uv));

  let totalVerts = 0;
  let totalIndices = 0;
  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    totalIndices += g.index ? g.index.count : g.attributes.position.count;
  }

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = hasUv ? new Float32Array(totalVerts * 2) : null;
  const col = hasColor ? new Float32Array(totalVerts * 3) : null;
  const fib = hasFibre ? new Float32Array(totalVerts * 4) : null;
  const idx = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  for (const g of geos) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    pos.set(p.array as Float32Array, vOffset * 3);
    if (n) norm.set(n.array as Float32Array, vOffset * 3);
    if (uv && g.attributes.uv) uv.set(g.attributes.uv.array as Float32Array, vOffset * 2);
    if (col && g.attributes.color) col.set(g.attributes.color.array as Float32Array, vOffset * 3);
    if (fib && g.attributes._fibre) fib.set(g.attributes._fibre.array as Float32Array, vOffset * 4);

    if (g.index) {
      const srcIdx = g.index.array;
      for (let k = 0; k < srcIdx.length; k++) {
        idx[iOffset + k] = srcIdx[k] + vOffset;
      }
      iOffset += srcIdx.length;
    } else {
      for (let k = 0; k < p.count; k++) {
        idx[iOffset + k] = vOffset + k;
      }
      iOffset += p.count;
    }
    vOffset += p.count;
    g.dispose();
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  if (uv) out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (fib) out.setAttribute('_fibre', new THREE.BufferAttribute(fib, 4));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
