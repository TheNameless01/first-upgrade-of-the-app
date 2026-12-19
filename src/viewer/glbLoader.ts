import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type {
  AnatomicalSystemId,
  HumanSubSystemId,
  HumanVariant,
  TissueKind,
} from '../types/anatomy';
import { TissueMaterialCache, type TissueSurfaceVariant } from './materials';

export interface ResolvedMeshMeta {
  structureId: string;
  system: AnatomicalSystemId;
  subSystem?: HumanSubSystemId;
  sexVariant?: HumanVariant;
  tissueKind?: TissueKind;
  colorHex?: string;
  surfaceVariant?: TissueSurfaceVariant;
}

export type MeshMetaResolver = (
  meshName: string,
  defaultSystem: AnatomicalSystemId,
  mesh: THREE.Mesh,
) => ResolvedMeshMeta;

// Shared singleton loaders avoid repeatedly tearing down and recreating Draco WASM workers.
let sharedDracoLoader: DRACOLoader | null = null;
let sharedGltfLoader: GLTFLoader | null = null;

function getSharedGLTFLoader(): GLTFLoader {
  if (!sharedDracoLoader) {
    sharedDracoLoader = new DRACOLoader();
    // Local offline-capable Draco decoder bundled under public/draco/
    sharedDracoLoader.setDecoderPath('/draco/');
  }
  if (!sharedGltfLoader) {
    sharedGltfLoader = new GLTFLoader();
    sharedGltfLoader.setDRACOLoader(sharedDracoLoader);
    sharedGltfLoader.setMeshoptDecoder(MeshoptDecoder);
  }
  return sharedGltfLoader;
}

// Bounded LRU cache of raw compressed GLB bytes (GPU geometries are still disposed cleanly on species switch).
let maxGlbCacheBytes = 24 * 1024 * 1024;
let cachedGlbBytes = 0;
const glbBufferCache = new Map<string, ArrayBuffer>();
const inFlightBufferRequests = new Map<string, Promise<ArrayBuffer>>();

function evictOverflowEntries(): void {
  while (cachedGlbBytes > maxGlbCacheBytes && glbBufferCache.size > 0) {
    const oldestKey = glbBufferCache.keys().next().value;
    if (oldestKey === undefined) break;
    const oldestBuf = glbBufferCache.get(oldestKey);
    glbBufferCache.delete(oldestKey);
    if (oldestBuf) {
      cachedGlbBytes -= oldestBuf.byteLength;
    }
  }
}

export function setGlbCacheBudgetBytes(bytes: number): void {
  maxGlbCacheBytes = Math.max(0, bytes);
  if (maxGlbCacheBytes === 0) {
    clearGlbCache();
    return;
  }
  evictOverflowEntries();
}

export function clearGlbCache(): void {
  glbBufferCache.clear();
  cachedGlbBytes = 0;
}

export function getGlbCacheStats(): { entries: number; bytes: number; budgetBytes: number } {
  return {
    entries: glbBufferCache.size,
    bytes: cachedGlbBytes,
    budgetBytes: maxGlbCacheBytes,
  };
}

async function fetchGlbBuffer(url: string): Promise<ArrayBuffer> {
  const cached = glbBufferCache.get(url);
  if (cached) {
    // Refresh recency order for LRU eviction
    glbBufferCache.delete(url);
    glbBufferCache.set(url, cached);
    return cached;
  }

  const pending = inFlightBufferRequests.get(url);
  if (pending) return pending;

  const request = fetch(url)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch GLB ${url}: ${res.status} ${res.statusText}`);
      }
      return res.arrayBuffer();
    })
    .then((buffer) => {
      if (maxGlbCacheBytes > 0 && buffer.byteLength <= maxGlbCacheBytes) {
        const existing = glbBufferCache.get(url);
        if (existing) {
          cachedGlbBytes -= existing.byteLength;
          glbBufferCache.delete(url);
        }
        glbBufferCache.set(url, buffer);
        cachedGlbBytes += buffer.byteLength;
        evictOverflowEntries();
      }
      return buffer;
    })
    .finally(() => {
      inFlightBufferRequests.delete(url);
    });

  inFlightBufferRequests.set(url, request);
  return request;
}

async function loadGltfFromUrl(url: string): Promise<GLTF> {
  const loader = getSharedGLTFLoader();
  const buffer = await fetchGlbBuffer(url);
  const slashIdx = url.lastIndexOf('/');
  const resourcePath = slashIdx >= 0 ? url.slice(0, slashIdx + 1) : '';
  return new Promise<GLTF>((resolve, reject) => {
    // Always parse a detached copy (slice) so worker transfers cannot neuter the cached ArrayBuffer.
    loader.parse(buffer.slice(0), resourcePath, resolve, reject);
  });
}

function appendLoadedSceneMeshes(
  gltfScene: THREE.Group,
  targetRoot: THREE.Group,
  defaultSystem: AnatomicalSystemId,
  materialCache: TissueMaterialCache,
  pooledGlbMaterials: Map<string, THREE.Material>,
  resolver?: MeshMetaResolver,
  options?: { rotateY180?: boolean },
) {
  const collectedMeshes: { mesh: THREE.Mesh; worldMatrix: THREE.Matrix4 }[] = [];
  const rotY180 = options?.rotateY180
    ? new THREE.Matrix4().makeRotationY(Math.PI)
    : null;
  gltfScene.updateMatrixWorld(true);

  gltfScene.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;

    const rawName = (child.userData?.za_name as string | undefined) || child.name || '';
    if (rawName.endsWith('.j') || rawName.endsWith('.g')) {
      return;
    }

    const posAttr = child.geometry?.getAttribute('position');
    if (posAttr && posAttr.count <= 3) {
      return;
    }

    const wm = rotY180
      ? rotY180.clone().multiply(child.matrixWorld)
      : child.matrixWorld.clone();
    collectedMeshes.push({ mesh: child, worldMatrix: wm });
  });

  for (const { mesh, worldMatrix } of collectedMeshes) {
    const rawName =
      (mesh.userData?.structureId as string | undefined) ||
      (mesh.userData?.za_name as string | undefined) ||
      mesh.name ||
      'unknown';

    const resolved = resolver
      ? resolver(rawName, defaultSystem, mesh)
      : { structureId: rawName, system: defaultSystem };

    const hasVertexColor = Boolean(mesh.geometry?.hasAttribute('color'));
    const hasFibre = Boolean(mesh.geometry?.hasAttribute('_fibre'));

    if (resolved.tissueKind && resolved.colorHex) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else if (mesh.material) {
        mesh.material.dispose();
      }

      mesh.material = materialCache.get(
        resolved.tissueKind,
        resolved.colorHex,
        hasVertexColor,
        hasFibre,
        resolved.surfaceVariant ?? 'default',
      );
    } else if (!Array.isArray(mesh.material) && mesh.material) {
      const matKey = mesh.material.name || mesh.material.uuid;
      if (pooledGlbMaterials.has(matKey)) {
        mesh.material.dispose();
        mesh.material = pooledGlbMaterials.get(matKey)!;
      } else {
        mesh.material.userData = { ...mesh.material.userData, ownedByGlbLoader: true };
        pooledGlbMaterials.set(matKey, mesh.material);
      }
    }

    // Flatten hierarchy while preserving world position/rotation/scale cleanly
    // so custom vertex attributes like `_fibre` remain in local space and
    // `mat3(modelMatrix)` transforms them accurately in the shader.
    mesh.removeFromParent();
    worldMatrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.layers.enable(1); // Raycastable layer
    mesh.userData.meshName = rawName;
    mesh.userData.structureId = resolved.structureId;
    mesh.userData.system = resolved.system;
    if (resolved.subSystem) mesh.userData.subSystem = resolved.subSystem;
    if (resolved.sexVariant) mesh.userData.sexVariant = resolved.sexVariant;
    mesh.userData.tissueKind = resolved.tissueKind;
    mesh.userData.baseColorHex = resolved.colorHex;
    mesh.userData.hasVertexColor = hasVertexColor;
    mesh.userData.hasFibre = hasFibre;
    mesh.userData.surfaceVariant = resolved.surfaceVariant ?? 'default';
    mesh.userData.baseMaterial = mesh.material;
    targetRoot.add(mesh);
  }
}

/**
 * Load a single GLB file (backward compatible).
 */
export async function loadAnatomicalGLB(
  url: string,
  defaultSystem: AnatomicalSystemId = 'skeleton',
  materialCache: TissueMaterialCache = new TissueMaterialCache(),
  resolver?: MeshMetaResolver,
): Promise<THREE.Group> {
  const gltf = await loadGltfFromUrl(url);
  const root = new THREE.Group();
  root.name = 'glb-flattened-root';
  const pooledGlbMaterials = new Map<string, THREE.Material>();
  appendLoadedSceneMeshes(
    gltf.scene,
    root,
    defaultSystem,
    materialCache,
    pooledGlbMaterials,
    resolver,
  );
  return root;
}

/**
 * Load a single anatomical system GLB for lazy per-system streaming.
 */
export async function loadSystemLayerGLB(
  system: AnatomicalSystemId,
  url: string,
  materialCache: TissueMaterialCache,
  resolver?: MeshMetaResolver,
  options?: { rotateY180?: boolean; groupName?: string },
): Promise<THREE.Group> {
  const gltf = await loadGltfFromUrl(url);
  const sysGroup = new THREE.Group();
  sysGroup.name = options?.groupName ?? `layer-${system}`;
  const pooledGlbMaterials = new Map<string, THREE.Material>();
  appendLoadedSceneMeshes(
    gltf.scene,
    sysGroup,
    system,
    materialCache,
    pooledGlbMaterials,
    resolver,
    options,
  );
  return sysGroup;
}

/**
 * Load multiple per-system GLB files concurrently into one aligned specimen root.
 */
export async function loadMultiSystemGLBs(
  systemUrls: Partial<Record<AnatomicalSystemId, string>>,
  materialCache: TissueMaterialCache,
  resolver?: MeshMetaResolver,
): Promise<THREE.Group> {
  const root = new THREE.Group();
  root.name = 'multi-glb-specimen';
  const pooledGlbMaterials = new Map<string, THREE.Material>();

  const entries = Object.entries(systemUrls) as [AnatomicalSystemId, string][];

  const loaded = await Promise.all(
    entries.map(async ([system, url]) => {
      const gltf = await loadGltfFromUrl(url);
      return { system, scene: gltf.scene };
    }),
  );

  for (const { system, scene } of loaded) {
    const sysGroup = new THREE.Group();
    sysGroup.name = `layer-${system}`;
    appendLoadedSceneMeshes(
      scene,
      sysGroup,
      system,
      materialCache,
      pooledGlbMaterials,
      resolver,
    );
    root.add(sysGroup);
  }

  return root;
}
