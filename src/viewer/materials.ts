import * as THREE from 'three';
import type { AnatomicalSystemId, LearningLevel } from '../types/anatomy';

export type SemanticMaterialKey =
  | 'bone'
  | 'cartilage'
  | 'muscle'
  | 'muscleTendon'
  | 'brain'
  | 'lungs'
  | 'heart'
  | 'liver'
  | 'stomach'
  | 'intestines'
  | 'kidneys'
  | 'gills'
  | 'swimBladder'
  | 'dogCoat'
  | 'dogNose'
  | 'dogEye'
  | 'dogPawPad'
  | 'fishHeadSkin'
  | 'fishBodySkin'
  | 'fishFinMembrane';

function createProceduralCanvasTexture(
  kind: 'bone' | 'muscle' | 'fur' | 'scales',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (kind === 'bone') {
    ctx.fillStyle = '#EAE2D6';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 8 + Math.random() * 24;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(175, 160, 140, 0.16)' : 'rgba(255, 252, 245, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + (Math.random() - 0.5) * 3);
      ctx.stroke();
    }
  } else if (kind === 'muscle') {
    ctx.fillStyle = '#A8383B';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 3) {
      const shade = y % 6 === 0 ? 'rgba(120, 22, 28, 0.28)' : 'rgba(220, 105, 100, 0.18)';
      ctx.strokeStyle = shade;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 32) {
        ctx.lineTo(x, y + Math.sin(x * 0.05 + y * 0.1) * 1.6);
      }
      ctx.stroke();
    }
  } else if (kind === 'fur') {
    ctx.fillStyle = '#C99B67';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 6 + Math.random() * 10;
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(145, 98, 52, 0.26)'
          : i % 3 === 1
            ? 'rgba(235, 200, 155, 0.22)'
            : 'rgba(180, 130, 78, 0.2)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + (Math.random() - 0.3) * 2.5);
      ctx.stroke();
    }
  } else {
    // fish scales
    ctx.fillStyle = '#7393A7';
    ctx.fillRect(0, 0, size, size);
    const step = 16;
    for (let row = 0; row < size / step + 1; row++) {
      for (let col = 0; col < size / step + 1; col++) {
        const cx = col * step + (row % 2 === 0 ? 0 : step / 2);
        const cy = row * step * 0.8;
        ctx.strokeStyle = 'rgba(226, 240, 248, 0.32)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, step * 0.55, -Math.PI * 0.1, Math.PI * 1.1);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export class SharedAnatomyMaterialPool {
  private materials = new Map<SemanticMaterialKey, THREE.MeshStandardMaterial>();
  private textures: THREE.Texture[] = [];

  constructor(maxAnisotropy: number, level: LearningLevel) {
    const boneTex = createProceduralCanvasTexture('bone', maxAnisotropy);
    const muscleTex = createProceduralCanvasTexture('muscle', maxAnisotropy);
    const furTex = createProceduralCanvasTexture('fur', maxAnisotropy);
    const scaleTex = createProceduralCanvasTexture('scales', maxAnisotropy);
    this.textures.push(boneTex, muscleTex, furTex, scaleTex);

    const isBeginner = level === 'beginner';

    this.materials.set(
      'bone',
      new THREE.MeshStandardMaterial({
        color: isBeginner ? 0xf2eadc : 0xe5dccb,
        map: boneTex,
        roughness: 0.62,
        metalness: 0.04,
      }),
    );

    this.materials.set(
      'cartilage',
      new THREE.MeshStandardMaterial({
        color: 0xcbd8e0,
        roughness: 0.4,
        metalness: 0.02,
      }),
    );

    this.materials.set(
      'muscle',
      new THREE.MeshStandardMaterial({
        color: isBeginner ? 0xc85555 : 0xb23b3e,
        map: muscleTex,
        roughness: 0.48,
        metalness: 0.05,
      }),
    );

    this.materials.set(
      'muscleTendon',
      new THREE.MeshStandardMaterial({
        color: 0xd9c2b8,
        roughness: 0.42,
        metalness: 0.05,
      }),
    );

    this.materials.set(
      'brain',
      new THREE.MeshStandardMaterial({
        color: 0xe3a8b0,
        roughness: 0.38,
        metalness: 0.02,
      }),
    );

    this.materials.set(
      'lungs',
      new THREE.MeshStandardMaterial({
        color: 0xd97d85,
        roughness: 0.46,
        metalness: 0.02,
      }),
    );

    this.materials.set(
      'heart',
      new THREE.MeshStandardMaterial({
        color: 0xa61e2b,
        roughness: 0.32,
        metalness: 0.06,
      }),
    );

    this.materials.set(
      'liver',
      new THREE.MeshStandardMaterial({
        color: 0x73322c,
        roughness: 0.35,
        metalness: 0.04,
      }),
    );

    this.materials.set(
      'stomach',
      new THREE.MeshStandardMaterial({
        color: 0xd48e6a,
        roughness: 0.44,
        metalness: 0.02,
      }),
    );

    this.materials.set(
      'intestines',
      new THREE.MeshStandardMaterial({
        color: 0xd9a78b,
        roughness: 0.46,
        metalness: 0.02,
      }),
    );

    this.materials.set(
      'kidneys',
      new THREE.MeshStandardMaterial({
        color: 0x82363c,
        roughness: 0.34,
        metalness: 0.04,
      }),
    );

    this.materials.set(
      'gills',
      new THREE.MeshStandardMaterial({
        color: 0xc22b38,
        roughness: 0.4,
        metalness: 0.04,
      }),
    );

    this.materials.set(
      'swimBladder',
      new THREE.MeshStandardMaterial({
        color: 0xdfe9ef,
        roughness: 0.25,
        metalness: 0.12,
      }),
    );

    this.materials.set(
      'dogCoat',
      new THREE.MeshStandardMaterial({
        color: isBeginner ? 0xd9ad77 : 0xc7965d,
        map: furTex,
        roughness: 0.84,
        metalness: 0.02,
      }),
    );

    this.materials.set(
      'dogNose',
      new THREE.MeshStandardMaterial({
        color: 0x262629,
        roughness: 0.28,
        metalness: 0.08,
      }),
    );

    this.materials.set(
      'dogEye',
      new THREE.MeshStandardMaterial({
        color: 0x291c12,
        roughness: 0.15,
        metalness: 0.1,
      }),
    );

    this.materials.set(
      'dogPawPad',
      new THREE.MeshStandardMaterial({
        color: 0x3b3532,
        roughness: 0.72,
        metalness: 0.02,
      }),
    );

    this.materials.set(
      'fishHeadSkin',
      new THREE.MeshStandardMaterial({
        color: 0x627c8c,
        roughness: 0.3,
        metalness: 0.22,
      }),
    );

    this.materials.set(
      'fishBodySkin',
      new THREE.MeshStandardMaterial({
        color: 0x8fb0c4,
        map: scaleTex,
        roughness: 0.28,
        metalness: 0.28,
      }),
    );

    this.materials.set(
      'fishFinMembrane',
      new THREE.MeshStandardMaterial({
        color: 0x6f8896,
        roughness: 0.45,
        metalness: 0.08,
        side: THREE.DoubleSide,
      }),
    );
  }

  get(key: SemanticMaterialKey): THREE.MeshStandardMaterial {
    return this.materials.get(key) ?? this.materials.get('bone')!;
  }

  updateForLevel(level: LearningLevel) {
    const isBeginner = level === 'beginner';
    this.get('bone').color.setHex(isBeginner ? 0xf2eadc : 0xe5dccb);
    this.get('muscle').color.setHex(isBeginner ? 0xc85555 : 0xb23b3e);
    this.get('dogCoat').color.setHex(isBeginner ? 0xd9ad77 : 0xc7965d);
  }

  dispose() {
    for (const mat of this.materials.values()) {
      mat.dispose();
    }
    this.materials.clear();
    for (const tex of this.textures) {
      tex.dispose();
    }
    this.textures = [];
  }
}

export function getSystemFallbackColor(system: AnatomicalSystemId): number {
  switch (system) {
    case 'skeleton':
      return 0xf0e6d2;
    case 'muscles':
      return 0xa3433a;
    case 'organs':
      return 0xc27d72;
    case 'skin':
      return 0xc29b78;
  }
}

export type TissueKind = 'bone' | 'muscle' | 'organ' | 'skin';

const TISSUE_FINISHES: Record<TissueKind, THREE.MeshPhysicalMaterialParameters> = {
  bone: { roughness: 0.86 },
  muscle: { roughness: 0.72, sheen: 0.25, sheenRoughness: 0.6 },
  organ: { roughness: 0.6, clearcoat: 0.06, clearcoatRoughness: 0.7 },
  skin: { roughness: 0.9, sheen: 0.3, sheenRoughness: 0.9 },
};

const FIBRE_VERTEX = `attribute vec4 _fibre;
varying vec4 vFibre;
varying vec3 vFibrePos;
void main() {`;

const FIBRE_FRAGMENT = `varying vec4 vFibre;
varying vec3 vFibrePos;
float fibreHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float fibreNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(fibreHash(i), fibreHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(fibreHash(i + vec3(0.0, 1.0, 0.0)), fibreHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(fibreHash(i + vec3(0.0, 0.0, 1.0)), fibreHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(fibreHash(i + vec3(0.0, 1.0, 1.0)), fibreHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z
  );
}
`;

const FIBRE_SURFACE = `{
  vec3 f = vFibre.xyz;
  float len = length(f);
  float tendon = smoothstep(0.15, 0.85, clamp(vFibre.w, 0.0, 1.0));
  if (len > 0.2) {
    f /= len;
    vec3 a = normalize(cross(f, abs(f.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 q = vec3(dot(vFibrePos, a), dot(vFibrePos, cross(f, a)), dot(vFibrePos, f));
    float px = length(fwidth(vFibrePos));
    float coarse = fibreNoise(q * vec3(190.0, 190.0, 7.0)) * (1.0 - smoothstep(0.0018, 0.0045, px));
    float fine = fibreNoise(q * vec3(760.0, 760.0, 24.0)) * (1.0 - smoothstep(0.0005, 0.0012, px));
    float h = 0.65 * coarse + 0.35 * fine;
    vec3 dpdx = dFdx(-vViewPosition);
    vec3 dpdy = dFdy(-vViewPosition);
    vec3 r1 = cross(dpdy, normal);
    vec3 r2 = cross(normal, dpdx);
    float det = dot(dpdx, r1);
    float amp = mix(0.0004, 0.0001, tendon);
    vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * amp;
    normal = normalize(abs(det) * normal - grad);
    diffuseColor.rgb *= mix(0.78, 1.1, mix(h, 0.5, tendon));
  }
  vec3 pearl = vec3(0.56, 0.51, 0.45);
  #ifdef USE_COLOR
  pearl *= vColor.rgb;
  #endif
  diffuseColor.rgb = mix(diffuseColor.rgb, pearl, tendon * 0.85);
  roughnessFactor = mix(roughnessFactor, 0.5, tendon);
}
#include <lights_physical_fragment>`;

export type TissueSurfaceVariant =
  | 'default'
  | 'fish-scales'
  | 'fish-fin'
  | 'fish-eye'
  | 'frog-skin'
  | 'frog-eye'
  | 'frog-membrane'
  | 'wet-organ'
  | 'human-skin';

export interface TissueMaterialTextures {
  map?: THREE.Texture | null;
  bumpMap?: THREE.Texture | null;
  bumpScale?: number;
  roughnessMap?: THREE.Texture | null;
}

export interface TissueMaterialMetadata {
  tissueKind: TissueKind;
  baseHex: string;
  hasVertexColor: boolean;
  hasFibre: boolean;
  surfaceVariant: TissueSurfaceVariant;
  textures?: TissueMaterialTextures;
  ghost: { value: number };
  rim: { value: number };
}

function hash2D(ix: number, iy: number, seed: number): number {
  let n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function smoothNoise2D(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((yi % period) + period) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2D(x0, y0, seed);
  const b = hash2D(x1, y0, seed);
  const c = hash2D(x0, y1, seed);
  const d = hash2D(x1, y1, seed);

  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, u), THREE.MathUtils.lerp(c, d, u), v);
}

function worleyCell2D(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let minD = 9;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = (((xi + dx) % period) + period) % period;
      const cy = (((yi + dy) % period) + period) % period;
      const px = xi + dx + 0.18 + 0.64 * hash2D(cx, cy, seed);
      const py = yi + dy + 0.18 + 0.64 * hash2D(cx, cy, seed + 71);
      const dist = Math.hypot(x - px, y - py);
      if (dist < minD) minD = dist;
    }
  }
  return Math.min(1, minD);
}

function createFrogSkinMaps(): {
  bumpMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
} {
  const size = 256;
  const bumpData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Dermal glandular tubercles (Worley bumps) + fine micro-granulation
      const warts = Math.pow(Math.max(0, 1 - worleyCell2D(u * 12, v * 12, 12, 11) * 1.42), 1.65);
      const microCell = 1 - worleyCell2D(u * 42, v * 42, 42, 37);
      const fbm =
        0.55 * smoothNoise2D(u * 16, v * 16, 16, 5) +
        0.3 * smoothNoise2D(u * 32, v * 32, 32, 19) +
        0.15 * smoothNoise2D(u * 64, v * 64, 64, 43);

      const heightVal = THREE.MathUtils.clamp(0.32 * fbm + 0.28 * microCell + 0.55 * warts, 0, 1);
      const b = Math.round(heightVal * 255);
      // Gland crests slightly glossier (lower roughness), pore creases slightly higher roughness
      const r = Math.round(THREE.MathUtils.clamp(0.76 - heightVal * 0.34, 0.34, 0.84) * 255);

      const idx = (y * size + x) * 4;
      bumpData[idx] = b;
      bumpData[idx + 1] = b;
      bumpData[idx + 2] = b;
      bumpData[idx + 3] = 255;

      roughData[idx] = r;
      roughData[idx + 1] = r;
      roughData[idx + 2] = r;
      roughData[idx + 3] = 255;
    }
  }

  const bumpMap = new THREE.DataTexture(bumpData, size, size, THREE.RGBAFormat);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.minFilter = THREE.LinearMipmapLinearFilter;
  bumpMap.magFilter = THREE.LinearFilter;
  bumpMap.generateMipmaps = true;
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);
  roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  roughnessMap.magFilter = THREE.LinearFilter;
  roughnessMap.generateMipmaps = true;
  roughnessMap.needsUpdate = true;

  return { bumpMap, roughnessMap };
}

function createWetOrganBumpMap(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const cell = 1 - worleyCell2D(u * 14, v * 14, 14, 91);
      const n = smoothNoise2D(u * 24, v * 24, 24, 103);
      const val = Math.round(THREE.MathUtils.clamp(0.55 * n + 0.45 * cell, 0, 1) * 255);
      const idx = (y * size + x) * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function createFrogEyeIrisTexture(): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const ny = (y / (size - 1)) * 2 - 1; // -1..1
    for (let x = 0; x < size; x++) {
      const nx = (x / (size - 1)) * 2 - 1; // -1..1
      const r = Math.hypot(nx, ny);
      const angle = Math.atan2(ny, nx);

      // Horizontal elliptical frog pupil
      const pupilDist = Math.hypot(nx / 0.34, ny / 0.165);
      let R = 28;
      let G = 22;
      let B = 14;

      if (pupilDist < 0.94) {
        // Deep velvet black pupil with tiny soft edge
        R = 8;
        G = 9;
        B = 11;
      } else if (pupilDist < 1.06) {
        // Bright golden-amber pupillary rim
        const t = (pupilDist - 0.94) / 0.12;
        R = Math.round(THREE.MathUtils.lerp(12, 224, t));
        G = Math.round(THREE.MathUtils.lerp(12, 182, t));
        B = Math.round(THREE.MathUtils.lerp(14, 72, t));
      } else if (r < 0.72) {
        // Speckled golden-copper amphibian iris with radial striations
        const radial =
          0.5 +
          0.5 * Math.sin(angle * 28 + smoothNoise2D((nx + 1) * 6, (ny + 1) * 6, 12, 7) * 5);
        const fleck = hash2D(Math.floor(x * 0.65), Math.floor(y * 0.65), 211);
        const limbal = 1 - THREE.MathUtils.smoothstep(r, 0.56, 0.72);
        const dorsalGold = THREE.MathUtils.clamp(0.55 - ny * 0.35, 0.25, 0.95);
        const gold = THREE.MathUtils.clamp(0.45 * radial + 0.55 * (fleck > 0.52 ? 1 : 0.38), 0, 1);

        const baseR = THREE.MathUtils.lerp(108, 228, gold) * dorsalGold + 42;
        const baseG = THREE.MathUtils.lerp(76, 184, gold) * dorsalGold + 28;
        const baseB = THREE.MathUtils.lerp(28, 62, gold) * dorsalGold + 10;

        R = Math.round(THREE.MathUtils.clamp(baseR * (0.28 + 0.72 * limbal), 0, 255));
        G = Math.round(THREE.MathUtils.clamp(baseG * (0.24 + 0.76 * limbal), 0, 255));
        B = Math.round(THREE.MathUtils.clamp(baseB * (0.24 + 0.76 * limbal), 0, 255));
      } else {
        // Dark pigmented sclera border blending into eyelid
        const edge = 1 - THREE.MathUtils.smoothstep(r, 0.72, 0.95);
        R = Math.round(24 + 14 * edge);
        G = Math.round(21 + 11 * edge);
        B = Math.round(16 + 7 * edge);
      }

      const idx = (y * size + x) * 4;
      data[idx] = R;
      data[idx + 1] = G;
      data[idx + 2] = B;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

export function createTissueMaterial(
  kind: TissueKind,
  hexColor: string,
  hasVertexColor: boolean,
  hasFibre: boolean,
  surfaceVariant: TissueSurfaceVariant = 'default',
  textures?: TissueMaterialTextures,
): THREE.MeshPhysicalMaterial {
  const base = new THREE.Color(hexColor);
  const finish: THREE.MeshPhysicalMaterialParameters = { ...TISSUE_FINISHES[kind] };
  let metalness = 0;
  let side: THREE.Side = THREE.FrontSide;

  if (surfaceVariant === 'fish-scales') {
    finish.roughness = 0.28;
    finish.clearcoat = 0.42;
    finish.clearcoatRoughness = 0.16;
    finish.sheen = 0.18;
    finish.sheenRoughness = 0.55;
    metalness = 0.2;
  } else if (surfaceVariant === 'fish-fin') {
    finish.roughness = 0.42;
    finish.clearcoat = 0.22;
    finish.clearcoatRoughness = 0.28;
    finish.sheen = 0.1;
    metalness = 0.04;
    side = THREE.DoubleSide;
  } else if (surfaceVariant === 'fish-eye') {
    finish.roughness = 0.1;
    finish.clearcoat = 0.85;
    finish.clearcoatRoughness = 0.05;
    finish.sheen = 0;
    metalness = 0.08;
  } else if (surfaceVariant === 'frog-skin') {
    finish.roughness = 0.62;
    finish.clearcoat = 0.36;
    finish.clearcoatRoughness = 0.24;
    finish.sheen = 0.14;
    finish.sheenRoughness = 0.65;
  } else if (surfaceVariant === 'frog-eye') {
    finish.roughness = 0.08;
    finish.clearcoat = 0.94;
    finish.clearcoatRoughness = 0.04;
    finish.sheen = 0;
    metalness = 0.06;
  } else if (surfaceVariant === 'frog-membrane') {
    finish.roughness = 0.4;
    finish.clearcoat = 0.24;
    finish.clearcoatRoughness = 0.26;
    finish.sheen = 0.12;
    finish.sheenRoughness = 0.6;
    side = THREE.DoubleSide;
  } else if (surfaceVariant === 'human-skin') {
    finish.roughness = 0.68;
    finish.clearcoat = 0.08;
    finish.clearcoatRoughness = 0.52;
    finish.sheen = 0.18;
    finish.sheenRoughness = 0.7;
  } else if (surfaceVariant === 'wet-organ') {
    finish.roughness = 0.42;
    finish.clearcoat = 0.26;
    finish.clearcoatRoughness = 0.24;
    finish.sheen = 0.12;
    finish.sheenRoughness = 0.55;
  }

  if (textures?.map) finish.map = textures.map;
  if (textures?.bumpMap) {
    finish.bumpMap = textures.bumpMap;
    finish.bumpScale = textures.bumpScale ?? 0.008;
  }
  if (textures?.roughnessMap) finish.roughnessMap = textures.roughnessMap;

  const material = new THREE.MeshPhysicalMaterial({
    color: base,
    metalness,
    side,
    vertexColors: hasVertexColor,
    ...finish,
  });

  if (hasFibre) {
    material.defines = { FIBRE: '' };
  }
  if ((material.sheen ?? 0) > 0) {
    material.sheenColor = base.clone().lerp(new THREE.Color('#ffffff'), 0.25);
  }

  const ghost = { value: 0 };
  const rim = { value: 0 };

  const meta: TissueMaterialMetadata = {
    tissueKind: kind,
    baseHex: hexColor,
    hasVertexColor,
    hasFibre,
    surfaceVariant,
    textures,
    ghost,
    rim,
  };
  material.userData.tissueMeta = meta;
  material.userData.baseColor = base.clone();

  material.customProgramCacheKey = () =>
    hasFibre ? 'anatomia-tissue-fibre-v1' : 'anatomia-tissue-v1';

  material.onBeforeCompile = (shader) => {
    shader.uniforms.ghost = ghost;
    shader.uniforms.rim = rim;

    if (hasFibre) {
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', FIBRE_VERTEX)
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvFibre = vec4(length(_fibre.xyz) > 0.5 ? normalize(mat3(modelMatrix) * _fibre.xyz) : vec3(0.0), _fibre.w);\nvFibrePos = mat3(modelMatrix) * transformed;',
        );
      shader.fragmentShader = (FIBRE_FRAGMENT + shader.fragmentShader).replace(
        '#include <lights_physical_fragment>',
        FIBRE_SURFACE,
      );
    }

    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform float ghost;\nuniform float rim;\nvoid main() {')
      .replace(
        '#include <opaque_fragment>',
        `float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
        if (ghost > 0.5) {
          diffuseColor.a *= mix(1.0, 0.16, pow(facing, 1.45));
          outgoingLight = mix(outgoingLight, diffuseColor.rgb * 0.88 + 0.08, pow(1.0 - facing, 2.0) * 0.6);
        }
        outgoingLight = mix(outgoingLight, vec3(0.10, 0.72, 0.66), rim * pow(1.0 - facing, 2.3) * 0.82);
        #include <opaque_fragment>`,
      );
  };

  return material;
}

export function cloneTissueMaterial(
  base: THREE.MeshPhysicalMaterial,
): THREE.MeshPhysicalMaterial {
  const meta = base.userData.tissueMeta as TissueMaterialMetadata | undefined;
  if (!meta) {
    return base.clone();
  }
  return createTissueMaterial(
    meta.tissueKind,
    meta.baseHex,
    meta.hasVertexColor,
    meta.hasFibre,
    meta.surfaceVariant ?? 'default',
    meta.textures,
  );
}

export function setTissueOpacity(material: THREE.Material, opacity: number) {
  const phys = material as THREE.MeshPhysicalMaterial;
  phys.transparent = opacity < 1;
  phys.opacity = opacity;
  phys.depthWrite = opacity >= 1;
  const meta = phys.userData.tissueMeta as TissueMaterialMetadata | undefined;
  if (meta) {
    meta.ghost.value = opacity < 1 ? 1 : 0;
  }
}

export function setTissueSelected(material: THREE.Material, selected: boolean) {
  const phys = material as THREE.MeshPhysicalMaterial;
  const meta = phys.userData.tissueMeta as TissueMaterialMetadata | undefined;
  if (meta) {
    meta.rim.value = selected ? 1 : 0;
  }
}

export class TissueMaterialCache {
  private cache = new Map<string, THREE.MeshPhysicalMaterial>();
  private frogSkinMaps: { bumpMap: THREE.DataTexture; roughnessMap: THREE.DataTexture } | null = null;
  private frogIrisMap: THREE.DataTexture | null = null;
  private wetOrganBumpMap: THREE.DataTexture | null = null;

  private getTexturesForVariant(
    variant: TissueSurfaceVariant,
  ): TissueMaterialTextures | undefined {
    if (variant === 'frog-skin') {
      if (!this.frogSkinMaps) {
        this.frogSkinMaps = createFrogSkinMaps();
      }
      return {
        bumpMap: this.frogSkinMaps.bumpMap,
        bumpScale: 0.011,
        roughnessMap: this.frogSkinMaps.roughnessMap,
      };
    }
    if (variant === 'frog-eye') {
      if (!this.frogIrisMap) {
        this.frogIrisMap = createFrogEyeIrisTexture();
      }
      return {
        map: this.frogIrisMap,
      };
    }
    if (variant === 'wet-organ') {
      if (!this.wetOrganBumpMap) {
        this.wetOrganBumpMap = createWetOrganBumpMap();
      }
      return {
        bumpMap: this.wetOrganBumpMap,
        bumpScale: 0.0045,
      };
    }
    return undefined;
  }

  get(
    kind: TissueKind,
    hexColor: string,
    hasVertexColor: boolean,
    hasFibre: boolean,
    surfaceVariant: TissueSurfaceVariant = 'default',
  ): THREE.MeshPhysicalMaterial {
    const key = `${kind}|${hexColor.toUpperCase()}|${hasVertexColor ? 1 : 0}|${hasFibre ? 1 : 0}|${surfaceVariant}`;
    let mat = this.cache.get(key);
    if (!mat) {
      const textures = this.getTexturesForVariant(surfaceVariant);
      mat = createTissueMaterial(
        kind,
        hexColor,
        hasVertexColor,
        hasFibre,
        surfaceVariant,
        textures,
      );
      this.cache.set(key, mat);
    }
    return mat;
  }

  dispose() {
    for (const mat of this.cache.values()) {
      mat.dispose();
    }
    this.cache.clear();
    if (this.frogSkinMaps) {
      this.frogSkinMaps.bumpMap.dispose();
      this.frogSkinMaps.roughnessMap.dispose();
      this.frogSkinMaps = null;
    }
    if (this.frogIrisMap) {
      this.frogIrisMap.dispose();
      this.frogIrisMap = null;
    }
    if (this.wetOrganBumpMap) {
      this.wetOrganBumpMap.dispose();
      this.wetOrganBumpMap = null;
    }
  }
}

