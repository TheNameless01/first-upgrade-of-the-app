import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { resolveCatMeshInfo } from '../anatomy/catAssetMapping';
import { resolveCowMeshInfo } from '../anatomy/cowAssetMapping';
import { resolveDogMeshInfo } from '../anatomy/dogAssetMapping';
import { resolveHorseMeshInfo } from '../anatomy/horseAssetMapping';
import { resolveHumanMeshInfo } from '../anatomy/humanAssetMapping';
import {
  getBeginnerGroupColor,
  getStructureById,
  getStructuresBySpecies,
  isLevelAtLeast,
  resolveStructureForLevel,
} from '../anatomy/structures';
import { getCreatureById } from '../creatures/registry';
import {
  PERFORMANCE_PROFILES,
  type PerformanceProfile,
} from '../services/performanceProfile';
import type {
  AnatomicalStructureMeta,
  AnatomicalSystemId,
  CameraPreset,
  ClippingAxis,
  HumanGlbModuleKey,
  HumanSubSystemId,
  HumanVariant,
  LayerState,
  LearningLevel,
  ProjectedAnnotation,
  QualityLevel,
} from '../types/anatomy';
import {
  loadAnatomicalGLB,
  loadMultiSystemGLBs,
  loadSystemLayerGLB,
  setGlbCacheBudgetBytes,
  type MeshMetaResolver,
} from './glbLoader';
import {
  SharedAnatomyMaterialPool,
  TissueMaterialCache,
  cloneTissueMaterial,
  setTissueOpacity,
  setTissueSelected,
  type TissueKind,
  type TissueSurfaceVariant,
} from './materials';
import { buildProceduralFrog } from './frogBuilder';
import {
  buildHumanFemaleReproductiveSupplement,
  buildHumanSkinSupplement,
} from './humanSupplementBuilder';
import { buildProceduralDog, buildProceduralSalmon } from './proceduralCreatures';

// Reusable math temporaries (zero per-frame GC allocation)
const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _tmpBox = new THREE.Box3();
const _projVec = new THREE.Vector3();
const HOVER_MARK = new THREE.Color('#E2B86B');

interface EngineCallbacks {
  onSelectStructure?: (structureId: string | null) => void;
  onHoverStructure?: (structureId: string | null) => void;
  onUserInteraction?: () => void;
  onLoadingChange?: (loading: boolean) => void;
  onError?: (errorMessage: string | null) => void;
  onAnnotationsChange?: (annotations: ProjectedAnnotation[]) => void;
}

interface MeshEntry {
  mesh: THREE.Mesh;
  leafStructureId: string;
  structureId: string;
  system: AnatomicalSystemId;
  subSystem?: HumanSubSystemId;
  sexVariant?: HumanVariant;
  minMeshLevel?: LearningLevel;
  basePosition: THREE.Vector3;
  worldCenter: THREE.Vector3;
  explodeVector: THREE.Vector3;
  detailedMaterial: THREE.Material;
  beginnerMaterial: THREE.Material | null;
  overrideMaterial: THREE.Material | null;
}

const HUMAN_MODULE_DEFAULT_SYSTEM: Record<HumanGlbModuleKey, AnatomicalSystemId> = {
  skeletal: 'skeleton',
  joints: 'skeleton',
  muscular: 'muscles',
  cardiovascular: 'organs',
  lymphatic: 'organs',
  nervous: 'organs',
  visceral: 'organs',
};

const HUMAN_SUBSYSTEM_TO_MODULE: Record<HumanSubSystemId, HumanGlbModuleKey | null> = {
  skeletal: 'skeletal',
  joints: 'joints',
  muscular: 'muscular',
  cardiovascular: 'cardiovascular',
  lymphatic: 'lymphatic',
  nervous: 'nervous',
  sensory: 'nervous',
  respiratory: 'visceral',
  digestive: 'visceral',
  urinary: 'visceral',
  endocrine: 'visceral',
  reproductive: 'visceral',
  integumentary: null,
};

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
  grad.addColorStop(0.52, 'rgba(0, 0, 0, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class AnatomyViewerEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private materialPool!: SharedAnatomyMaterialPool;
  private tissueCache = new TissueMaterialCache();
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private groundShadowMesh: THREE.Mesh | null = null;
  private groundShadowTex: THREE.CanvasTexture | null = null;
  private gridHelper: THREE.GridHelper | null = null;
  private keyLight: THREE.DirectionalLight | null = null;

  private activeSpeciesGroup: THREE.Group | null = null;
  private activeSpeciesId: string | null = null;
  private quality: QualityLevel = 'medium';
  private learningLevel: LearningLevel = 'beginner';
  private performanceProfile: PerformanceProfile = 'balanced';
  private hoverThrottleMs = PERFORMANCE_PROFILES.balanced.hoverThrottleMs;
  private humanModuleConcurrency = PERFORMANCE_PROFILES.balanced.humanModuleConcurrency;

  private loadedSystems = new Set<AnatomicalSystemId>();
  private loadingSystems = new Set<AnatomicalSystemId>();
  private loadedHumanModules = new Set<HumanGlbModuleKey>();
  private loadingHumanModules = new Set<HumanGlbModuleKey>();
  private humanVariant: HumanVariant = 'male';
  private humanSubSystemFilter: 'all' | HumanSubSystemId = 'all';
  private clippingAxis: ClippingAxis = 'none';
  private clippingPosition = 0.5;
  private clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  private clipFrameLine: THREE.LineLoop | null = null;
  private specimenBox = new THREE.Box3(
    new THREE.Vector3(-0.35, 0, -0.25),
    new THREE.Vector3(0.35, 1.75, 0.25),
  );
  private salmonAdvancedLoaded = false;
  private salmonAdvancedLoading = false;

  private meshEntries: MeshEntry[] = [];
  private structureMeshesMap = new Map<string, MeshEntry[]>();
  private visiblePickMeshes: THREE.Mesh[] = [];
  private structureMetaMap = new Map<string, AnatomicalStructureMeta>();
  private specimenCenter = new THREE.Vector3(0, 0.4, 0);
  private specimenDiagonal = 1.2;

  private layerState: LayerState = {
    skeleton: 'visible',
    muscles: 'visible',
    organs: 'visible',
    skin: 'visible',
  };
  private selectedStructureId: string | null = null;
  private hoveredStructureId: string | null = null;
  private isolatedStructureId: string | null = null;
  private hiddenStructureIds = new Set<string>();
  private ghostedStructureIds = new Set<string>();
  private relatedHighlightIds = new Set<string>();
  private thoracicWindow = true;
  private labelTargetIds: string[] = [];
  private lastProjectedKey = '';

  private targetExplode = 0;
  private currentExplode = 0;

  private cameraTransition: {
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  } = {
    active: false,
    targetPos: new THREE.Vector3(),
    targetLook: new THREE.Vector3(),
  };

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = new THREE.Vector2();
  private lastHoverTime = 0;

  private frameId = 0;
  private syncTimerId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private lastFrameTime = performance.now();
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;
  private resizeRafId = 0;
  private lastViewportWidth = 0;
  private lastViewportHeight = 0;
  private loadSequence = 0;

  constructor(
    container: HTMLElement,
    initialQuality: QualityLevel,
    initialLevel: LearningLevel,
    callbacks: EngineCallbacks,
    initialPerformanceProfile: PerformanceProfile = 'balanced',
  ) {
    this.container = container;
    this.quality = initialQuality;
    this.learningLevel = initialLevel;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.applyPerformanceProfileConfig(initialPerformanceProfile);

    this.initScene();
    this.bindEvents();
    this.requestRender();
  }

  private getTargetPixelRatio(): number {
    if (this.isSoftwareGl) return 1;
    const dpr = window.devicePixelRatio || 1;
    if (this.quality === 'low') return 1;
    if (this.quality === 'medium') return Math.min(dpr, 1.5);
    return Math.min(dpr, 2);
  }

  private applyPerformanceProfileConfig(profile: PerformanceProfile) {
    const cfg = PERFORMANCE_PROFILES[profile];
    this.performanceProfile = profile;
    this.hoverThrottleMs = cfg.hoverThrottleMs;
    this.humanModuleConcurrency = cfg.humanModuleConcurrency;
    setGlbCacheBudgetBytes(cfg.maxGlbCacheBytes);
  }

  private initScene() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      this.callbacks.onError?.('webgl-unavailable');
      return;
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(this.getTargetPixelRatio());
    this.lastViewportWidth = width;
    this.lastViewportHeight = height;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.quality !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.localClippingEnabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0e1620);
    this.scene.fog = new THREE.FogExp2(0x0e1620, 0.032);

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.02, 35);
    this.camera.position.set(-1.05, 0.62, -0.95);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping =
      !this.isSoftwareGl && PERFORMANCE_PROFILES[this.performanceProfile].enableDamping;
    this.controls.dampingFactor = 0.075;
    this.controls.minDistance = 0.18;
    this.controls.maxDistance = 6.0;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.target.set(0, 0.35, -0.02);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.58;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xfbf7f0, 0x7b746b, 0.65);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.18);
    keyLight.position.set(-1.6, 3.4, 1.8);
    keyLight.castShadow = !this.isSoftwareGl && this.quality !== 'low';
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.2;
    keyLight.shadow.camera.far = 10;
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 1.6;
    keyLight.shadow.camera.bottom = -1.6;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.015;
    this.keyLight = keyLight;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0ecff, 0.55);
    fillLight.position.set(2.2, 1.8, -2.0);
    this.scene.add(fillLight);

    this.groundShadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.groundShadowTex,
      transparent: true,
      depthWrite: false,
    });
    this.groundShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.groundShadowMesh.rotation.x = -Math.PI / 2;
    this.groundShadowMesh.position.y = 0.001;
    this.scene.add(this.groundShadowMesh);

    this.gridHelper = new THREE.GridHelper(3.0, 20, 0x26384a, 0x162230);
    this.gridHelper.position.y = 0;
    const gridMat = this.gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.55;
    this.scene.add(this.gridHelper);

    const frameGeo = new THREE.BufferGeometry();
    frameGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
    const frameMat = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    this.clipFrameLine = new THREE.LineLoop(frameGeo, frameMat);
    this.clipFrameLine.visible = false;
    this.clipFrameLine.renderOrder = 10;
    this.scene.add(this.clipFrameLine);

    this.raycaster.layers.set(1);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.materialPool = new SharedAnatomyMaterialPool(maxAniso, this.learningLevel);
  }

  private bindEvents() {
    if (!this.renderer) return;
    const dom = this.renderer.domElement;

    this.controls.addEventListener('change', () => {
      this.requestRender();
    });

    this.controls.addEventListener('start', () => {
      this.cameraTransition.active = false;
      this.callbacks.onUserInteraction?.();
    });

    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.resizeObserver = new ResizeObserver(() => {
      if (this.disposed || this.resizeRafId) return;
      this.resizeRafId = requestAnimationFrame(() => {
        this.resizeRafId = 0;
        this.handleResize();
      });
    });
    this.resizeObserver.observe(this.container);
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onError?.('webgl-context-lost');
  };

  private handleContextRestored = () => {
    this.callbacks.onError?.(null);
    this.requestRender();
  };

  private handleResize() {
    if (this.disposed || !this.renderer) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width <= 0 || height <= 0) return;
    if (width === this.lastViewportWidth && height === this.lastViewportHeight) return;
    this.lastViewportWidth = width;
    this.lastViewportHeight = height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.lastProjectedKey = '';
    this.emitProjectedAnnotations();
    this.requestRender();
  }

  private updatePointer(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private pickStructureAtPointer(): string | null {
    if (!this.activeSpeciesGroup || this.visiblePickMeshes.length === 0) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.visiblePickMeshes, false);
    if (hits.length === 0) return null;

    // Prefer opaque, unclipped hits over ghosted/see-through context layers
    const clipActive = this.activeSpeciesId === 'human' && this.clippingAxis !== 'none';
    let fallbackGhostId: string | null = null;
    for (const hit of hits) {
      if (clipActive && this.clipPlane.distanceToPoint(hit.point) < -0.0005) {
        continue;
      }
      const mesh = hit.object as THREE.Mesh;
      const leafId = (mesh.userData?.leafStructureId as string | undefined) || (mesh.userData?.structureId as string | undefined);
      if (!leafId) continue;
      const activeId = resolveStructureForLevel(leafId, this.learningLevel);
      const mat = mesh.material as THREE.Material & { transparent?: boolean; opacity?: number };
      const isSeeThrough = Boolean(mat.transparent) && (mat.opacity ?? 1) < 0.5;
      if (!isSeeThrough) {
        return activeId;
      }
      if (!fallbackGhostId) {
        fallbackGhostId = activeId;
      }
    }
    return fallbackGhostId;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    this.updatePointer(e);
    const hitId = this.pickStructureAtPointer();
    if (hitId) {
      this.callbacks.onSelectStructure?.(hitId);
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - this.lastHoverTime < this.hoverThrottleMs) return;
    this.lastHoverTime = now;

    this.updatePointer(e);
    const hitId = this.pickStructureAtPointer();
    if (hitId !== this.hoveredStructureId) {
      const prevId = this.hoveredStructureId;
      this.hoveredStructureId = hitId;
      this.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      this.updateHoverVisuals(prevId, hitId);
      this.callbacks.onHoverStructure?.(hitId);
      this.requestRender();
    }
  };

  private computeBeginnerMaterial(mesh: THREE.Mesh, resolvedId: string): THREE.Material | null {
    const kind = mesh.userData.tissueKind as TissueKind | undefined;
    if (!kind) return null;
    const groupColor = getBeginnerGroupColor(resolvedId);
    if (!groupColor) return null;

    const hasVertexColor = Boolean(mesh.userData.hasVertexColor);
    const hasFibre = Boolean(mesh.userData.hasFibre);
    const surfaceVariant = (mesh.userData.surfaceVariant as TissueSurfaceVariant | undefined) ?? 'default';

    // Preserve natural vertex-colored muscle/skin details without darkening them
    if (hasVertexColor && (kind === 'skin' || kind === 'muscle')) {
      return null;
    }

    return this.tissueCache.get(kind, groupColor, hasVertexColor, hasFibre, surfaceVariant);
  }

  private indexSubtreeMeshes(subtree: THREE.Object3D) {
    subtree.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const leafStructureId = (obj.userData.structureId as string) || 'unknown';
      obj.userData.leafStructureId = leafStructureId;
      const system = (obj.userData.system as AnatomicalSystemId) || 'skeleton';
      const meta = this.structureMetaMap.get(leafStructureId);
      const activeStructureId = resolveStructureForLevel(leafStructureId, this.learningLevel);

      _tmpBox.setFromObject(obj);
      const worldCenter = _tmpBox.getCenter(new THREE.Vector3());
      const radialDir = worldCenter.clone().sub(this.specimenCenter);
      const fallbackExplode = meta ? new THREE.Vector3(...meta.explodeVector) : new THREE.Vector3();
      const explodeVec = radialDir.multiplyScalar(0.85).addScaledVector(fallbackExplode, 0.35);

      const detailedMaterial = (obj.userData.baseMaterial as THREE.Material) || obj.material;
      const entry: MeshEntry = {
        mesh: obj,
        leafStructureId,
        structureId: activeStructureId,
        system,
        subSystem: (obj.userData.subSystem as HumanSubSystemId | undefined) ?? meta?.subSystem,
        sexVariant: (obj.userData.sexVariant as HumanVariant | undefined) ?? meta?.sexVariant,
        minMeshLevel:
          (obj.userData.minMeshLevel as LearningLevel | undefined) ?? meta?.minMeshLevel,
        basePosition: obj.position.clone(),
        worldCenter,
        explodeVector: explodeVec,
        detailedMaterial,
        beginnerMaterial: null,
        overrideMaterial: null,
      };

      if (this.currentExplode > 0.001) {
        _tmpVec.copy(entry.explodeVector).multiplyScalar(this.currentExplode);
        obj.position.copy(entry.basePosition).add(_tmpVec);
      }

      this.meshEntries.push(entry);
      const bucket = this.structureMeshesMap.get(entry.structureId);
      if (bucket) {
        bucket.push(entry);
      } else {
        this.structureMeshesMap.set(entry.structureId, [entry]);
      }
    });
  }

  private rebuildStructureMeshesMap() {
    this.structureMeshesMap.clear();
    for (const entry of this.meshEntries) {
      const bucket = this.structureMeshesMap.get(entry.structureId);
      if (bucket) {
        bucket.push(entry);
      } else {
        this.structureMeshesMap.set(entry.structureId, [entry]);
      }
    }
  }

  private getMeshResolver(speciesId: string): MeshMetaResolver | undefined {
    if (speciesId === 'dog') return (meshName) => resolveDogMeshInfo(meshName);
    if (speciesId === 'cat') return (meshName) => resolveCatMeshInfo(meshName);
    if (speciesId === 'cow') {
      return (meshName) =>
        resolveCowMeshInfo(meshName) ?? {
          structureId: 'cow-skel-spine',
          system: 'skeleton',
          tissueKind: 'bone',
          colorHex: '#F0E6D2',
          vetAtlasPartId: meshName,
        };
    }
    if (speciesId === 'horse') {
      return (meshName) =>
        resolveHorseMeshInfo(meshName) ?? {
          structureId: 'horse-skel-spine',
          system: 'skeleton',
          tissueKind: 'bone',
          colorHex: '#F0E6D2',
          vetAtlasPartId: meshName,
        };
    }
    if (speciesId === 'human') {
      return (meshName, defaultSystem) => resolveHumanMeshInfo(meshName, defaultSystem);
    }
    return undefined;
  }

  private getNeededHumanModules(): HumanGlbModuleKey[] {
    const needed = new Set<HumanGlbModuleKey>();
    if (this.humanSubSystemFilter !== 'all') {
      const mod = HUMAN_SUBSYSTEM_TO_MODULE[this.humanSubSystemFilter];
      if (mod) needed.add(mod);
      return Array.from(needed);
    }
    if (this.layerState.skeleton !== 'hidden') {
      needed.add('skeletal');
      if (this.learningLevel !== 'beginner') needed.add('joints');
    }
    if (this.layerState.muscles !== 'hidden') {
      needed.add('muscular');
    }
    if (this.layerState.organs !== 'hidden') {
      needed.add('cardiovascular');
      needed.add('visceral');
      needed.add('nervous');
      if (this.learningLevel !== 'beginner') needed.add('lymphatic');
    }
    return Array.from(needed);
  }

  private async ensureHumanModulesLoaded(modules: HumanGlbModuleKey[]) {
    if (this.disposed || this.activeSpeciesId !== 'human' || !this.activeSpeciesGroup) return;
    const creature = getCreatureById('human');
    const urls = creature?.humanSubGlbUrls;
    if (!urls) return;

    const toFetch = modules.filter(
      (mod) =>
        Boolean(urls[mod]) &&
        !this.loadedHumanModules.has(mod) &&
        !this.loadingHumanModules.has(mod),
    );
    if (toFetch.length === 0) return;

    const seq = this.loadSequence;
    const resolver = this.getMeshResolver('human');
    toFetch.forEach((m) => this.loadingHumanModules.add(m));

    try {
      // Bound concurrent downloads/decodes by PerformanceProfile to prevent WASM memory spikes
      const results: { mod: HumanGlbModuleKey; modGroup: THREE.Group }[] = [];
      const batchSize = Math.max(1, this.humanModuleConcurrency);
      for (let i = 0; i < toFetch.length; i += batchSize) {
        const batch = toFetch.slice(i, i + batchSize);
        const batchResults = await Promise.all(
          batch.map(async (mod) => {
            const url = urls[mod]!;
            const defaultSys = HUMAN_MODULE_DEFAULT_SYSTEM[mod];
            const modGroup = await loadSystemLayerGLB(
              defaultSys,
              url,
              this.tissueCache,
              resolver,
              {
                rotateY180: Boolean(creature.rotateY180),
                groupName: `human-mod-${mod}`,
              },
            );
            return { mod, modGroup };
          }),
        );
        if (this.disposed || seq !== this.loadSequence || !this.activeSpeciesGroup) {
          batchResults.forEach(({ modGroup }) => this.disposeGroupGeometries(modGroup));
          results.forEach(({ modGroup }) => this.disposeGroupGeometries(modGroup));
          return;
        }
        results.push(...batchResults);
      }

      if (this.disposed || seq !== this.loadSequence || !this.activeSpeciesGroup) {
        results.forEach(({ modGroup }) => this.disposeGroupGeometries(modGroup));
        return;
      }

      for (const { mod, modGroup } of results) {
        this.loadedHumanModules.add(mod);
        this.activeSpeciesGroup.add(modGroup);
        modGroup.updateMatrixWorld(true);
        this.indexSubtreeMeshes(modGroup);
      }

      this.syncMaterialClipping();
      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }
      this.applyVisualStates();
      this.requestRender();
    } catch (err) {
      console.warn('Lazy human module GLB load failed:', err);
    } finally {
      toFetch.forEach((m) => this.loadingHumanModules.delete(m));
    }
  }

  private updateClipPlaneFromBounds() {
    const { min, max } = this.specimenBox;
    const t = THREE.MathUtils.clamp(this.clippingPosition, 0, 1);
    const pad = 0.04;
    const posAttr = this.clipFrameLine?.geometry.getAttribute('position') as
      | THREE.BufferAttribute
      | undefined;

    if (this.clippingAxis === 'sagittal') {
      const x0 = THREE.MathUtils.lerp(max.x, min.x, t);
      this.clipPlane.set(new THREE.Vector3(-1, 0, 0), x0);
      if (posAttr) {
        posAttr.setXYZ(0, x0, min.y, min.z - pad);
        posAttr.setXYZ(1, x0, max.y + pad, min.z - pad);
        posAttr.setXYZ(2, x0, max.y + pad, max.z + pad);
        posAttr.setXYZ(3, x0, min.y, max.z + pad);
        posAttr.needsUpdate = true;
      }
    } else if (this.clippingAxis === 'coronal') {
      // Anterior faces -Z: sweep from front (min.z) toward back (max.z)
      const z0 = THREE.MathUtils.lerp(min.z, max.z, t);
      this.clipPlane.set(new THREE.Vector3(0, 0, 1), -z0);
      if (posAttr) {
        posAttr.setXYZ(0, min.x - pad, min.y, z0);
        posAttr.setXYZ(1, min.x - pad, max.y + pad, z0);
        posAttr.setXYZ(2, max.x + pad, max.y + pad, z0);
        posAttr.setXYZ(3, max.x + pad, min.y, z0);
        posAttr.needsUpdate = true;
      }
    } else if (this.clippingAxis === 'axial') {
      // Sweep from crown (max.y) down to feet (min.y)
      const y0 = THREE.MathUtils.lerp(max.y, min.y, t);
      this.clipPlane.set(new THREE.Vector3(0, -1, 0), y0);
      if (posAttr) {
        posAttr.setXYZ(0, min.x - pad, y0, min.z - pad);
        posAttr.setXYZ(1, min.x - pad, y0, max.z + pad);
        posAttr.setXYZ(2, max.x + pad, y0, max.z + pad);
        posAttr.setXYZ(3, max.x + pad, y0, min.z - pad);
        posAttr.needsUpdate = true;
      }
    }
    if (this.clipFrameLine) {
      this.clipFrameLine.visible =
        this.activeSpeciesId === 'human' && this.clippingAxis !== 'none';
      this.clipFrameLine.geometry.computeBoundingSphere();
    }
  }

  private syncMaterialClipping() {
    const active = this.activeSpeciesId === 'human' && this.clippingAxis !== 'none';
    if (active) {
      this.updateClipPlaneFromBounds();
    } else if (this.clipFrameLine) {
      this.clipFrameLine.visible = false;
    }
    const seen = new Set<THREE.Material>();
    const updateMat = (mat: THREE.Material | null) => {
      if (!mat || seen.has(mat)) return;
      seen.add(mat);
      const current = mat.clippingPlanes ?? [];
      const hadPlane = current.length > 0;
      if (active) {
        if (!hadPlane || current[0] !== this.clipPlane) {
          mat.clippingPlanes = [this.clipPlane];
          mat.clipShadows = true;
          if (!hadPlane) mat.needsUpdate = true;
        }
      } else if (hadPlane) {
        mat.clippingPlanes = [];
        mat.clipShadows = false;
        mat.needsUpdate = true;
      }
    };
    for (const entry of this.meshEntries) {
      updateMat(entry.detailedMaterial);
      updateMat(entry.beginnerMaterial);
      updateMat(entry.overrideMaterial);
    }
  }

  private async ensureSpeciesSystemsLoaded(speciesId: string, systems: AnatomicalSystemId[]) {
    if (this.disposed || this.activeSpeciesId !== speciesId || !this.activeSpeciesGroup) return;
    const creature = getCreatureById(speciesId);
    if (!creature?.systemGlbUrls) return;

    const toFetch = systems.filter(
      (sys) =>
        creature.systemGlbUrls?.[sys] &&
        !this.loadedSystems.has(sys) &&
        !this.loadingSystems.has(sys),
    );
    if (toFetch.length === 0) return;

    const seq = this.loadSequence;
    const resolver = this.getMeshResolver(speciesId);
    toFetch.forEach((s) => this.loadingSystems.add(s));

    try {
      const results = await Promise.all(
        toFetch.map(async (sys) => {
          const url = creature.systemGlbUrls![sys]!;
          const sysGroup = await loadSystemLayerGLB(sys, url, this.tissueCache, resolver);
          return { sys, sysGroup };
        }),
      );

      if (this.disposed || seq !== this.loadSequence || !this.activeSpeciesGroup) {
        results.forEach(({ sysGroup }) => this.disposeGroupGeometries(sysGroup));
        return;
      }

      for (const { sys, sysGroup } of results) {
        this.loadedSystems.add(sys);
        this.activeSpeciesGroup.add(sysGroup);
        sysGroup.updateMatrixWorld(true);
        this.indexSubtreeMeshes(sysGroup);
      }

      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }
      this.applyVisualStates();
      this.requestRender();
    } catch (err) {
      console.warn(`Lazy ${speciesId} system GLB load failed:`, err);
    } finally {
      toFetch.forEach((s) => this.loadingSystems.delete(s));
    }
  }

  private async ensureSalmonAdvancedDetailsLoaded() {
    if (
      this.disposed ||
      this.activeSpeciesId !== 'salmon' ||
      !this.activeSpeciesGroup ||
      this.salmonAdvancedLoaded ||
      this.salmonAdvancedLoading
    ) {
      return;
    }

    const seq = this.loadSequence;
    this.salmonAdvancedLoading = true;
    try {
      const { attachSalmonAdvancedDetails } = await import('./salmonAdvancedBuilder');
      if (this.disposed || seq !== this.loadSequence || !this.activeSpeciesGroup) {
        return;
      }
      const addedMeshes = attachSalmonAdvancedDetails(
        this.activeSpeciesGroup,
        this.tissueCache,
        this.quality,
      );
      this.activeSpeciesGroup.updateMatrixWorld(true);
      for (const mesh of addedMeshes) {
        this.indexSubtreeMeshes(mesh);
      }
      this.salmonAdvancedLoaded = true;
      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }
      this.applyVisualStates();
      this.requestRender();
    } catch (err) {
      console.warn('Lazy salmon advanced LOD import failed:', err);
    } finally {
      this.salmonAdvancedLoading = false;
    }
  }

  public async loadCreature(speciesId: string, forceRebuild = false) {
    if (this.disposed || !this.renderer) return;
    if (this.activeSpeciesId === speciesId && !forceRebuild) return;

    const seq = ++this.loadSequence;
    this.callbacks.onLoadingChange?.(true);
    this.callbacks.onError?.(null);

    const creature = getCreatureById(speciesId);
    if (!creature || creature.availability !== 'available') {
      this.clearActiveSpecies();
      this.callbacks.onLoadingChange?.(false);
      return;
    }

    this.clearActiveSpecies();
    this.activeSpeciesId = speciesId;

    this.structureMetaMap.clear();
    for (const meta of getStructuresBySpecies(speciesId)) {
      this.structureMetaMap.set(meta.id, meta);
    }

    let group: THREE.Group;
    const resolver = this.getMeshResolver(speciesId);

    if (creature.humanSubGlbUrls) {
      // Eagerly load Human skeletal GLB + procedural integumentary & female reproductive supplements;
      // stream remaining Z-Anatomy GLB modules asynchronously right after first paint.
      group = new THREE.Group();
      group.name = 'human-specimen-root';
      const skelUrl = creature.humanSubGlbUrls.skeletal;
      if (skelUrl) {
        try {
          const skelGroup = await loadSystemLayerGLB('skeleton', skelUrl, this.tissueCache, resolver, {
            rotateY180: Boolean(creature.rotateY180),
            groupName: 'human-mod-skeletal',
          });
          group.add(skelGroup);
          this.loadedHumanModules.add('skeletal');
        } catch (err) {
          console.warn('Human skeletal GLB load failed:', err);
        }
      }
      group.add(buildHumanSkinSupplement(this.tissueCache, this.quality));
      group.add(buildHumanFemaleReproductiveSupplement(this.tissueCache, this.quality));
    } else if (creature.systemGlbUrls) {
      // Lazy per-system GLB loading: fetch only currently needed systems (always at least skeleton)
      const neededSystems = (Object.keys(creature.systemGlbUrls) as AnatomicalSystemId[]).filter(
        (sys) => sys === 'skeleton' || this.layerState[sys] !== 'hidden',
      );
      const initialUrls: Partial<Record<AnatomicalSystemId, string>> = {};
      for (const sys of neededSystems) {
        initialUrls[sys] = creature.systemGlbUrls[sys];
      }

      try {
        group = await loadMultiSystemGLBs(initialUrls, this.tissueCache, resolver);
        neededSystems.forEach((sys) => this.loadedSystems.add(sys));
      } catch (err) {
        console.warn('Multi-GLB load failed, falling back to procedural geometry:', err);
        group = this.buildProceduralFallback(speciesId);
      }
    } else if (creature.glbUrl) {
      try {
        group = await loadAnatomicalGLB(creature.glbUrl, 'skeleton', this.tissueCache);
      } catch {
        group = this.buildProceduralFallback(speciesId);
      }
    } else {
      group = this.buildProceduralFallback(speciesId);
    }

    if (this.disposed || seq !== this.loadSequence) {
      this.disposeGroupGeometries(group);
      return;
    }

    this.activeSpeciesGroup = group;
    this.scene.add(group);
    group.updateMatrixWorld(true);

    // Measure specimen bounds before indexing
    const specimenBox = new THREE.Box3().setFromObject(group);
    this.specimenBox.copy(specimenBox);
    specimenBox.getCenter(this.specimenCenter);
    const sizeVec = specimenBox.getSize(new THREE.Vector3());
    this.specimenDiagonal = Math.max(0.4, sizeVec.length());

    this.camera.near = Math.max(0.01, this.specimenDiagonal * 0.012);
    this.camera.far = Math.max(25, this.specimenDiagonal * 18);
    this.camera.updateProjectionMatrix();
    this.controls.minDistance = Math.max(0.14, this.specimenDiagonal * 0.16);
    this.controls.maxDistance = Math.max(3.5, this.specimenDiagonal * 4.5);

    if (this.groundShadowMesh) {
      const footprintX = Math.max(0.6, sizeVec.x * 1.45);
      const footprintZ = Math.max(0.6, sizeVec.z * 1.45);
      this.groundShadowMesh.scale.set(footprintX, footprintZ, 1);
      this.groundShadowMesh.position.set(
        this.specimenCenter.x,
        specimenBox.min.y + 0.001,
        this.specimenCenter.z,
      );
    }
    if (this.gridHelper) {
      const gridScale = Math.max(0.55, this.specimenDiagonal / 1.8);
      this.gridHelper.scale.set(gridScale, 1, gridScale);
      this.gridHelper.position.y = specimenBox.min.y;
    }

    this.meshEntries = [];
    this.structureMeshesMap.clear();
    this.visiblePickMeshes = [];
    this.indexSubtreeMeshes(group);

    if (speciesId === 'salmon' && this.learningLevel === 'advanced') {
      await this.ensureSalmonAdvancedDetailsLoaded();
    }

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.syncMaterialClipping();
    this.applyVisualStates();
    this.setCameraPreset('iso', true);
    this.renderer.render(this.scene, this.camera);
    this.emitProjectedAnnotations();
    this.callbacks.onLoadingChange?.(false);
    this.requestRender();

    if (speciesId === 'human') {
      const remaining = this.getNeededHumanModules().filter((m) => m !== 'skeletal');
      if (remaining.length > 0) {
        void this.ensureHumanModulesLoaded(remaining);
      }
    }
  }

  private buildProceduralFallback(speciesId: string): THREE.Group {
    if (speciesId === 'salmon') {
      return buildProceduralSalmon(this.tissueCache, this.quality);
    }
    if (speciesId === 'frog') {
      return buildProceduralFrog(this.tissueCache, this.quality);
    }
    return buildProceduralDog(this.materialPool, this.quality);
  }

  private disposeGroupGeometries(group: THREE.Group) {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        obj.geometry.dispose();
      }
    });
  }

  private clearActiveSpecies() {
    const ownedFallbackMaterials = new Set<THREE.Material>();
    for (const entry of this.meshEntries) {
      if (entry.detailedMaterial.clippingPlanes?.length) {
        entry.detailedMaterial.clippingPlanes = [];
        entry.detailedMaterial.needsUpdate = true;
      }
      if (entry.beginnerMaterial?.clippingPlanes?.length) {
        entry.beginnerMaterial.clippingPlanes = [];
        entry.beginnerMaterial.needsUpdate = true;
      }
      if (entry.overrideMaterial) {
        entry.overrideMaterial.dispose();
        entry.overrideMaterial = null;
      }
      if (entry.detailedMaterial.userData?.ownedByGlbLoader) {
        ownedFallbackMaterials.add(entry.detailedMaterial);
      }
    }
    for (const mat of ownedFallbackMaterials) {
      mat.dispose();
    }
    this.meshEntries = [];
    this.structureMeshesMap.clear();
    this.visiblePickMeshes = [];
    this.loadedSystems.clear();
    this.loadingSystems.clear();
    this.loadedHumanModules.clear();
    this.loadingHumanModules.clear();
    this.salmonAdvancedLoaded = false;
    this.salmonAdvancedLoading = false;
    if (this.activeSpeciesGroup) {
      this.scene.remove(this.activeSpeciesGroup);
      this.disposeGroupGeometries(this.activeSpeciesGroup);
      this.activeSpeciesGroup = null;
    }
    this.activeSpeciesId = null;
    this.hoveredStructureId = null;
    this.lastProjectedKey = '';
    this.callbacks.onAnnotationsChange?.([]);
  }

  public setLayerState(next: LayerState) {
    this.layerState = { ...next };

    // Trigger lazy loading of any multi-GLB system that just became visible/ghost
    if (this.activeSpeciesId === 'human') {
      const needed = this.getNeededHumanModules().filter((m) => !this.loadedHumanModules.has(m));
      if (needed.length > 0) {
        void this.ensureHumanModulesLoaded(needed);
      }
    } else if (this.activeSpeciesId) {
      const creature = getCreatureById(this.activeSpeciesId);
      if (creature?.systemGlbUrls) {
        const needed = (Object.keys(next) as AnatomicalSystemId[]).filter(
          (sys) =>
            Boolean(creature.systemGlbUrls?.[sys]) &&
            next[sys] !== 'hidden' &&
            !this.loadedSystems.has(sys),
        );
        if (needed.length > 0) {
          void this.ensureSpeciesSystemsLoaded(this.activeSpeciesId, needed);
        }
      }
    }

    this.applyVisualStates();
    this.requestRender();
  }

  public setHumanVariant(variant: HumanVariant) {
    if (this.humanVariant === variant) return;
    this.humanVariant = variant;
    this.applyVisualStates();
    this.requestRender();
  }

  public setHumanSubSystemFilter(filter: 'all' | HumanSubSystemId) {
    if (this.humanSubSystemFilter === filter) return;
    this.humanSubSystemFilter = filter;
    if (this.activeSpeciesId === 'human') {
      const needed = this.getNeededHumanModules().filter((m) => !this.loadedHumanModules.has(m));
      if (needed.length > 0) {
        void this.ensureHumanModulesLoaded(needed);
      }
    }
    this.applyVisualStates();
    this.requestRender();
  }

  public setClippingPlane(axis: ClippingAxis, position: number) {
    const clamped = THREE.MathUtils.clamp(position, 0, 1);
    if (this.clippingAxis === axis && Math.abs(this.clippingPosition - clamped) < 0.001) return;
    this.clippingAxis = axis;
    this.clippingPosition = clamped;
    this.lastProjectedKey = '';
    this.syncMaterialClipping();
    this.emitProjectedAnnotations();
    this.requestRender();
  }

  public setSelectedStructure(structureId: string | null) {
    this.selectedStructureId = structureId;
    if (structureId && this.activeSpeciesId === 'human') {
      const meta = this.structureMetaMap.get(structureId) ?? getStructureById(structureId);
      const mod = meta?.subSystem ? HUMAN_SUBSYSTEM_TO_MODULE[meta.subSystem] : null;
      if (mod && !this.loadedHumanModules.has(mod)) {
        void this.ensureHumanModulesLoaded([mod]);
      }
    }
    this.applyVisualStates();
    this.requestRender();
  }

  public setIsolatedStructure(structureId: string | null) {
    this.isolatedStructureId = structureId;
    this.applyVisualStates();
    this.requestRender();
  }

  public setHiddenStructures(ids: string[]) {
    this.hiddenStructureIds = new Set(ids);
    this.applyVisualStates();
    this.requestRender();
  }

  public setGhostedStructures(ids: string[]) {
    this.ghostedStructureIds = new Set(ids);
    this.applyVisualStates();
    this.requestRender();
  }

  public setRelatedHighlightIds(ids: string[]) {
    this.relatedHighlightIds = new Set(ids);
    this.applyVisualStates();
    this.requestRender();
  }

  public setThoracicWindow(enabled: boolean) {
    if (this.thoracicWindow === enabled) return;
    this.thoracicWindow = enabled;
    this.applyVisualStates();
    this.requestRender();
  }

  public setLabelTargetIds(ids: string[]) {
    this.labelTargetIds = ids;
    this.emitProjectedAnnotations();
  }

  public setExplodeFactor(factor: number) {
    this.targetExplode = THREE.MathUtils.clamp(factor, 0, 1);
    this.requestRender();
  }

  public setPerformanceProfile(profile: PerformanceProfile) {
    if (this.performanceProfile === profile) return;
    this.applyPerformanceProfileConfig(profile);
    if (this.controls) {
      this.controls.enableDamping =
        !this.isSoftwareGl && PERFORMANCE_PROFILES[profile].enableDamping;
    }
  }

  public setQuality(quality: QualityLevel) {
    if (this.quality === quality) return;
    this.quality = quality;
    if (this.renderer) {
      this.renderer.setPixelRatio(this.getTargetPixelRatio());
      const shadowsOn = !this.isSoftwareGl && quality !== 'low';
      this.renderer.shadowMap.enabled = shadowsOn;
      if (this.keyLight) {
        this.keyLight.castShadow = shadowsOn;
      }
      this.renderer.setSize(
        Math.max(1, this.container.clientWidth),
        Math.max(1, this.container.clientHeight),
        false,
      );
    }

    // GLB-backed species keep identical geometry quality across profiles; update renderer in-place
    // instead of tearing down and reloading GLB assets. Only rebuild procedural species if needed.
    const creature = this.activeSpeciesId ? getCreatureById(this.activeSpeciesId) : null;
    const isProceduralSpecies =
      this.activeSpeciesId === 'salmon' ||
      this.activeSpeciesId === 'frog' ||
      Boolean(creature && !creature.humanSubGlbUrls && !creature.systemGlbUrls && !creature.glbUrl);

    if (this.activeSpeciesId && isProceduralSpecies) {
      void this.loadCreature(this.activeSpeciesId, true);
    } else {
      this.requestRender();
    }
  }

  public setLearningLevel(level: LearningLevel) {
    if (this.learningLevel === level) return;
    this.learningLevel = level;
    this.materialPool.updateForLevel(level);

    // Re-roll every mesh's active structureId for the new level and rebuild O(1) index
    this.hoveredStructureId = null;
    for (const entry of this.meshEntries) {
      entry.structureId = resolveStructureForLevel(entry.leafStructureId, level);
      entry.beginnerMaterial = null;
    }
    this.rebuildStructureMeshesMap();

    if (this.activeSpeciesId === 'salmon' && level === 'advanced' && !this.salmonAdvancedLoaded) {
      void this.ensureSalmonAdvancedDetailsLoaded();
    }
    if (this.activeSpeciesId === 'human') {
      const needed = this.getNeededHumanModules().filter((m) => !this.loadedHumanModules.has(m));
      if (needed.length > 0) {
        void this.ensureHumanModulesLoaded(needed);
      }
    }

    this.applyVisualStates();
    this.requestRender();
  }

  public setCameraPreset(preset: CameraPreset, immediate = false) {
    const creature = this.activeSpeciesId ? getCreatureById(this.activeSpeciesId) : null;
    const look = this.activeSpeciesGroup
      ? this.specimenCenter.clone()
      : creature
        ? new THREE.Vector3(...creature.defaultCameraTarget)
        : new THREE.Vector3(0, 0.4, 0);
    if (this.activeSpeciesGroup && preset !== 'top' && preset !== 'bottom') {
      look.y -= Math.max(0.03, this.specimenDiagonal * 0.03);
    }
    const baseDist = creature
      ? creature.defaultCameraDistance
      : Math.max(1.2, this.specimenDiagonal * 1.25);
    const lateralBoost =
      preset === 'left' || preset === 'right'
        ? Math.max(1.18, 1.08 / Math.max(0.65, this.camera.aspect))
        : 1;
    const dist = baseDist * lateralBoost;
    const facingZ = creature?.facing === '-z';

    let offset: THREE.Vector3;
    if (facingZ) {
      switch (preset) {
        case 'front':
          offset = new THREE.Vector3(0, dist * 0.1, -dist);
          break;
        case 'back':
          offset = new THREE.Vector3(0, dist * 0.14, dist);
          break;
        case 'left':
          offset = new THREE.Vector3(-dist, dist * 0.08, 0);
          break;
        case 'right':
          offset = new THREE.Vector3(dist, dist * 0.08, 0);
          break;
        case 'top':
          offset = new THREE.Vector3(0.01, dist, -0.01);
          break;
        case 'bottom':
          offset = new THREE.Vector3(0.01, -dist * 0.9, -0.01);
          break;
        case 'iso':
        default:
          offset = new THREE.Vector3(-dist * 0.72, dist * 0.24, -dist * 0.65);
          break;
      }
    } else {
      switch (preset) {
        case 'front':
          offset = new THREE.Vector3(-dist, dist * 0.08, 0);
          break;
        case 'back':
          offset = new THREE.Vector3(dist, dist * 0.08, 0);
          break;
        case 'left':
          offset = new THREE.Vector3(0, dist * 0.06, dist);
          break;
        case 'right':
          offset = new THREE.Vector3(0, dist * 0.06, -dist);
          break;
        case 'top':
          offset = new THREE.Vector3(0.01, dist, 0.01);
          break;
        case 'bottom':
          offset = new THREE.Vector3(0.01, -dist * 0.9, 0.01);
          break;
        case 'iso':
        default:
          offset = new THREE.Vector3(-dist * 0.62, dist * 0.26, dist * 0.78);
          break;
      }
    }

    const desiredPos = look.clone().add(offset);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    if (immediate || this.isSoftwareGl || prefersReducedMotion) {
      this.cameraTransition.active = false;
      this.camera.position.copy(desiredPos);
      this.controls.target.copy(look);
      this.controls.update();
      this.requestRender();
    } else {
      this.cameraTransition.targetPos.copy(desiredPos);
      this.cameraTransition.targetLook.copy(look);
      this.cameraTransition.active = true;
      this.requestRender();
    }
  }

  public async focusStructure(structureId: string) {
    const meta = this.structureMetaMap.get(structureId) ?? getStructureById(structureId);
    if (!meta) return;

    if (this.activeSpeciesId === 'human') {
      const mod = meta.subSystem ? HUMAN_SUBSYSTEM_TO_MODULE[meta.subSystem] : null;
      if (mod && !this.loadedHumanModules.has(mod)) {
        await this.ensureHumanModulesLoaded([mod]);
      }
    } else if (this.activeSpeciesId) {
      const creature = getCreatureById(this.activeSpeciesId);
      if (creature?.systemGlbUrls?.[meta.system] && !this.loadedSystems.has(meta.system)) {
        await this.ensureSpeciesSystemsLoaded(this.activeSpeciesId, [meta.system]);
      }
    }
    if (this.activeSpeciesId === 'salmon' && this.learningLevel === 'advanced' && !this.salmonAdvancedLoaded) {
      await this.ensureSalmonAdvancedDetailsLoaded();
    }

    const activeTargetId = resolveStructureForLevel(structureId, this.learningLevel);
    const box = new THREE.Box3();
    let found = false;
    const expandFromEntry = (entry: MeshEntry) => {
      if (!isLevelAtLeast(this.learningLevel, entry.minMeshLevel)) return;
      if (
        this.activeSpeciesId === 'human' &&
        entry.sexVariant &&
        entry.sexVariant !== this.humanVariant
      ) {
        return;
      }
      box.expandByObject(entry.mesh);
      found = true;
    };

    const indexed = this.structureMeshesMap.get(activeTargetId);
    if (indexed) {
      for (const entry of indexed) {
        expandFromEntry(entry);
      }
    }
    if (!found && activeTargetId !== structureId) {
      for (const entry of this.meshEntries) {
        if (entry.leafStructureId === structureId) {
          expandFromEntry(entry);
        }
      }
    }
    if (!found) return;

    const center = box.getCenter(new THREE.Vector3());
    const partSize = box.getSize(new THREE.Vector3()).length();
    const targetDist = Math.max(0.36, Math.min(this.specimenDiagonal * 1.35, partSize * 2.5));
    const offsetDir = new THREE.Vector3(...meta.cameraFocusOffset);
    if (offsetDir.lengthSq() < 0.0001) {
      offsetDir.set(-1, 0.3, -0.7);
    }
    offsetDir.normalize().multiplyScalar(targetDist);
    const desiredPos = center.clone().add(offsetDir);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (this.isSoftwareGl || prefersReducedMotion) {
      this.cameraTransition.active = false;
      this.camera.position.copy(desiredPos);
      this.controls.target.copy(center);
      this.controls.update();
      this.requestRender();
    } else {
      this.cameraTransition.targetPos.copy(desiredPos);
      this.cameraTransition.targetLook.copy(center);
      this.cameraTransition.active = true;
      this.requestRender();
    }
  }

  private applyEntryAppearance(entry: MeshEntry, isBeginner: boolean) {
    const { mesh, structureId, system, detailedMaterial } = entry;

    let activeBaseMat = detailedMaterial;
    if (isBeginner) {
      if (!entry.beginnerMaterial) {
        entry.beginnerMaterial = this.computeBeginnerMaterial(mesh, structureId);
      }
      if (entry.beginnerMaterial) {
        activeBaseMat = entry.beginnerMaterial;
      }
    }

    const isSelected = structureId === this.selectedStructureId;
    const isRelated = !isSelected && this.relatedHighlightIds.has(structureId);
    const isHovered = structureId === this.hoveredStructureId;
    // In Cat, Cow, and Horse Vet Atlas visceral GLBs, the illustrative lungs enclose the heart mesh
    // on all sides with no wide cardiac notch; when Cardiac Window is active, render lungs translucent
    // (depthWrite=false) unless explicitly selected or isolated so the real heart stays visible & clickable.
    const cardiacWindowLungId = `${this.activeSpeciesId}-org-lungs`;
    const isCardiacWindowLung =
      this.thoracicWindow &&
      (this.activeSpeciesId === 'cat' ||
        this.activeSpeciesId === 'cow' ||
        this.activeSpeciesId === 'horse' ||
        this.activeSpeciesId === 'frog') &&
      entry.leafStructureId === cardiacWindowLungId &&
      this.layerState.organs === 'visible' &&
      this.isolatedStructureId !== cardiacWindowLungId;
    const isGhost =
      !isSelected &&
      !isRelated &&
      !this.isolatedStructureId &&
      (this.layerState[system] === 'ghost' ||
        this.ghostedStructureIds.has(structureId) ||
        isCardiacWindowLung);

    if (!isSelected && !isRelated && !isHovered && !isGhost) {
      if (mesh.material !== activeBaseMat) {
        mesh.material = activeBaseMat;
      }
      if (entry.overrideMaterial) {
        entry.overrideMaterial.dispose();
        entry.overrideMaterial = null;
      }
      mesh.castShadow = !this.isSoftwareGl && this.quality !== 'low';
      mesh.renderOrder = 0;
      return;
    }

    // If switching between beginner and non-beginner base materials while highlighted, rebuild override cleanly
    if (entry.overrideMaterial) {
      const srcHex = (activeBaseMat.userData?.tissueMeta?.baseHex as string | undefined) ?? '';
      const ovHex = (entry.overrideMaterial.userData?.tissueMeta?.baseHex as string | undefined) ?? '';
      if (srcHex !== ovHex) {
        entry.overrideMaterial.dispose();
        entry.overrideMaterial = null;
      }
    }

    if (!entry.overrideMaterial) {
      entry.overrideMaterial =
        activeBaseMat instanceof THREE.MeshPhysicalMaterial &&
        activeBaseMat.userData?.tissueMeta
          ? cloneTissueMaterial(activeBaseMat)
          : (activeBaseMat as THREE.MeshStandardMaterial).clone();
      if (this.activeSpeciesId === 'human' && this.clippingAxis !== 'none') {
        entry.overrideMaterial.clippingPlanes = [this.clipPlane];
        entry.overrideMaterial.clipShadows = true;
      }
    }
    const mat = entry.overrideMaterial as THREE.MeshStandardMaterial;
    const src = activeBaseMat as THREE.MeshStandardMaterial;
    mat.color.copy(src.color);

    const hasTissueShader = Boolean(mat.userData?.tissueMeta);

    if (isSelected) {
      if (hasTissueShader) {
        setTissueSelected(mat, true);
        setTissueOpacity(mat, 1);
        mat.emissive.setHex(0x0d9488);
        mat.emissiveIntensity = 0.28;
      } else {
        mat.emissive.setHex(0x0d9488);
        mat.emissiveIntensity = 0.56;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      }
      mesh.castShadow = !this.isSoftwareGl && this.quality !== 'low';
      mesh.renderOrder = 3;
    } else if (isRelated) {
      if (hasTissueShader) {
        setTissueSelected(mat, false);
        setTissueOpacity(mat, 1);
        mat.emissive.setHex(0xd97706);
        mat.emissiveIntensity = 0.22;
      } else {
        mat.emissive.setHex(0xd97706);
        mat.emissiveIntensity = 0.35;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      }
      mesh.castShadow = !this.isSoftwareGl && this.quality !== 'low';
      mesh.renderOrder = 2;
    } else if (isHovered) {
      if (hasTissueShader) {
        setTissueSelected(mat, false);
        mat.color.lerp(HOVER_MARK, 0.22);
        setTissueOpacity(mat, isGhost ? (system === 'skin' ? 0.42 : 0.32) : 1);
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      } else {
        mat.emissive.setHex(0x0f766e);
        mat.emissiveIntensity = 0.26;
        mat.transparent = isGhost;
        mat.opacity = isGhost ? 0.35 : 1;
        mat.depthWrite = !isGhost;
      }
      mesh.castShadow = !isGhost && !this.isSoftwareGl && this.quality !== 'low';
      mesh.renderOrder = isGhost ? 6 : 1;
    } else if (isGhost) {
      const ghostAlpha =
        isCardiacWindowLung ? 0.24 : system === 'skin' ? 0.38 : 0.25;
      if (hasTissueShader) {
        setTissueSelected(mat, false);
        setTissueOpacity(mat, ghostAlpha);
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      } else {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
        mat.transparent = true;
        mat.opacity = isCardiacWindowLung ? 0.22 : system === 'skin' ? 0.22 : 0.26;
        mat.depthWrite = false;
      }
      mesh.castShadow = false;
      mesh.renderOrder = system === 'skin' ? 8 : 4;
    }

    mat.needsUpdate = true;
    mesh.material = mat;
  }

  // O(k) fast path on pointer hover: touches only the previously and newly hovered structure meshes
  // instead of re-evaluating all 2,800+ entries.
  private updateHoverVisuals(prevId: string | null, nextId: string | null) {
    const isBeginner = this.learningLevel === 'beginner';
    if (prevId) {
      const prevEntries = this.structureMeshesMap.get(prevId);
      if (prevEntries) {
        for (const entry of prevEntries) {
          if (entry.mesh.visible) this.applyEntryAppearance(entry, isBeginner);
        }
      }
    }
    if (nextId) {
      const nextEntries = this.structureMeshesMap.get(nextId);
      if (nextEntries) {
        for (const entry of nextEntries) {
          if (entry.mesh.visible) this.applyEntryAppearance(entry, isBeginner);
        }
      }
    }
  }

  private applyVisualStates() {
    const isBeginner = this.learningLevel === 'beginner';
    const nextPickMeshes: THREE.Mesh[] = [];

    for (const entry of this.meshEntries) {
      const { mesh, structureId, system, minMeshLevel } = entry;

      let isVisible = isLevelAtLeast(this.learningLevel, minMeshLevel);
      if (isVisible && this.activeSpeciesId === 'human') {
        if (entry.sexVariant && entry.sexVariant !== this.humanVariant) {
          isVisible = false;
        } else if (
          this.humanSubSystemFilter !== 'all' &&
          !this.isolatedStructureId &&
          structureId !== this.selectedStructureId &&
          entry.subSystem &&
          entry.subSystem !== this.humanSubSystemFilter
        ) {
          isVisible = false;
        }
      }
      if (isVisible) {
        if (this.isolatedStructureId) {
          isVisible =
            structureId === this.isolatedStructureId ||
            this.relatedHighlightIds.has(structureId);
        } else {
          if (this.hiddenStructureIds.has(structureId)) {
            isVisible = false;
          } else if (
            this.layerState[system] === 'hidden' &&
            !(this.activeSpeciesId === 'human' && this.humanSubSystemFilter !== 'all')
          ) {
            isVisible = false;
          }
        }
      }

      mesh.visible = isVisible;
      if (!isVisible) continue;

      nextPickMeshes.push(mesh);
      this.applyEntryAppearance(entry, isBeginner);
    }

    this.visiblePickMeshes = nextPickMeshes;
    this.emitProjectedAnnotations();
  }

  private emitProjectedAnnotations() {
    if (!this.callbacks.onAnnotationsChange || !this.renderer) return;
    if (this.labelTargetIds.length === 0 || this.meshEntries.length === 0) {
      if (this.lastProjectedKey !== '') {
        this.lastProjectedKey = '';
        this.callbacks.onAnnotationsChange([]);
      }
      return;
    }

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width < 40 || height < 40) return;

    this.camera.updateMatrixWorld();

    // Safe viewport margins keep pins clear of top badges and bottom camera dock
    const safeLeft = Math.min(104, width * 0.2);
    const safeRight = Math.max(safeLeft + 40, width - Math.min(104, width * 0.2));
    const safeTop = Math.min(68, height * 0.14);
    const safeBottom = Math.max(safeTop + 40, height - 108);
    const clipActive = this.activeSpeciesId === 'human' && this.clippingAxis !== 'none';

    const rawAnnotations: ProjectedAnnotation[] = [];
    for (const targetId of this.labelTargetIds) {
      const isSelected = targetId === this.selectedStructureId;
      const isRelated = !isSelected && this.relatedHighlightIds.has(targetId);

      _tmpBox.makeEmpty();
      let found = false;
      const targetEntries = this.structureMeshesMap.get(targetId);
      if (targetEntries) {
        for (const entry of targetEntries) {
          if (entry.mesh.visible) {
            _tmpBox.expandByObject(entry.mesh);
            found = true;
          }
        }
      }
      if (!found) continue;

      _tmpBox.getCenter(_projVec);
      // Anchor slightly above upper-center of structure for clean leader line
      _projVec.y = THREE.MathUtils.lerp(_projVec.y, _tmpBox.max.y, isSelected ? 0.5 : 0.55);

      const isClipped = clipActive && this.clipPlane.distanceToPoint(_projVec) < -0.002;
      _projVec.project(this.camera);

      const behindCamera = _projVec.z > 1;
      let sx = ((_projVec.x + 1) * 0.5) * width;
      let sy = ((1 - _projVec.y) * 0.5) * height;
      if (behindCamera) {
        sx = width - sx;
        sy = height - sy;
      }

      const outOfBounds =
        behindCamera ||
        _projVec.z < -1 ||
        sx < 16 ||
        sx > width - 16 ||
        sy < 16 ||
        sy > height - 16;

      // Never drop the selected structure's label; clamp smoothly into safe reading area
      if (outOfBounds && !isSelected) continue;

      const anchorX = Math.round(THREE.MathUtils.clamp(sx, 12, width - 12));
      const anchorY = Math.round(THREE.MathUtils.clamp(sy, 12, height - 12));

      // Lift selected label slightly above its 3D anchor and push clear of viewport edges
      const preferredX = isSelected
        ? THREE.MathUtils.clamp(sx, safeLeft, safeRight)
        : THREE.MathUtils.clamp(sx, safeLeft * 0.72, width - safeLeft * 0.72);
      const preferredY = isSelected
        ? THREE.MathUtils.clamp(sy - (outOfBounds ? 0 : 28), safeTop, safeBottom)
        : THREE.MathUtils.clamp(sy - 20, safeTop, safeBottom);

      rawAnnotations.push({
        structureId: targetId,
        x: Math.round(preferredX),
        y: Math.round(preferredY),
        anchorX,
        anchorY,
        isSelected,
        isRelated,
        offscreen: outOfBounds,
        isClipped,
      });
    }

    // Prioritize selected structure first so collision avoidance never pushes it aside
    rawAnnotations.sort((a, b) => (a.isSelected === b.isSelected ? 0 : a.isSelected ? -1 : 1));

    const placed: ProjectedAnnotation[] = [];
    for (const pin of rawAnnotations) {
      let py = pin.y;
      if (!pin.isSelected) {
        for (const prev of placed) {
          if (Math.abs(pin.x - prev.x) < 138 && Math.abs(py - prev.y) < 30) {
            py = prev.y + (py >= prev.y ? 32 : -32);
          }
        }
        py = THREE.MathUtils.clamp(py, safeTop, safeBottom);
      }
      placed.push({ ...pin, y: Math.round(py) });
    }

    const key = `${width}x${height}|` + placed
      .map(
        (a) =>
          `${a.structureId}:${Math.round(a.x / 2)}:${Math.round(a.y / 2)}:${Math.round((a.anchorX ?? 0) / 2)}:${Math.round((a.anchorY ?? 0) / 2)}:${a.isSelected ? 1 : 0}:${a.isRelated ? 1 : 0}:${a.offscreen ? 1 : 0}:${a.isClipped ? 1 : 0}`,
      )
      .join('|');

    if (key !== this.lastProjectedKey) {
      this.lastProjectedKey = key;
      this.callbacks.onAnnotationsChange(placed);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.syncTimerId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const started = performance.now();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED && performance.now() - started < 450) {
        this.syncTimerId = window.setTimeout(poll, 16);
      } else {
        if (sync) gl.deleteSync(sync);
        this.syncTimerId = window.setTimeout(cb, 50);
      }
    };
    this.syncTimerId = window.setTimeout(poll, 16);
  }

  public requestRender = () => {
    if (this.disposed || !this.renderer) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;
      const now = performance.now();
      const delta = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;

      let needsFollowUp = false;

      if (Math.abs(this.currentExplode - this.targetExplode) > 0.001) {
        this.currentExplode = this.isSoftwareGl
          ? this.targetExplode
          : THREE.MathUtils.damp(this.currentExplode, this.targetExplode, 9, delta);
        for (const entry of this.meshEntries) {
          _tmpVec.copy(entry.explodeVector).multiplyScalar(this.currentExplode);
          entry.mesh.position.copy(entry.basePosition).add(_tmpVec);
        }
        if (Math.abs(this.currentExplode - this.targetExplode) > 0.001) {
          needsFollowUp = true;
        }
      }

      if (this.cameraTransition.active) {
        const lambda = 7.5;
        this.camera.position.x = THREE.MathUtils.damp(
          this.camera.position.x,
          this.cameraTransition.targetPos.x,
          lambda,
          delta,
        );
        this.camera.position.y = THREE.MathUtils.damp(
          this.camera.position.y,
          this.cameraTransition.targetPos.y,
          lambda,
          delta,
        );
        this.camera.position.z = THREE.MathUtils.damp(
          this.camera.position.z,
          this.cameraTransition.targetPos.z,
          lambda,
          delta,
        );

        _tmpTarget.copy(this.cameraTransition.targetLook);
        this.controls.target.x = THREE.MathUtils.damp(
          this.controls.target.x,
          _tmpTarget.x,
          lambda,
          delta,
        );
        this.controls.target.y = THREE.MathUtils.damp(
          this.controls.target.y,
          _tmpTarget.y,
          lambda,
          delta,
        );
        this.controls.target.z = THREE.MathUtils.damp(
          this.controls.target.z,
          _tmpTarget.z,
          lambda,
          delta,
        );

        const posDist = this.camera.position.distanceTo(this.cameraTransition.targetPos);
        const lookDist = this.controls.target.distanceTo(_tmpTarget);
        if (posDist < 0.008 && lookDist < 0.008) {
          this.camera.position.copy(this.cameraTransition.targetPos);
          this.controls.target.copy(_tmpTarget);
          this.cameraTransition.active = false;
        } else {
          needsFollowUp = true;
        }
      }

      const controlsChanged = this.controls.update();
      if (controlsChanged && this.controls.enableDamping) {
        needsFollowUp = true;
      }

      this.renderer.render(this.scene, this.camera);
      this.emitProjectedAnnotations();

      const done = () => {
        this.renderBusy = false;
        if (this.renderDirty || needsFollowUp) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    if (this.resizeRafId) {
      cancelAnimationFrame(this.resizeRafId);
      this.resizeRafId = 0;
    }
    clearTimeout(this.syncTimerId);

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    if (this.renderer) {
      const dom = this.renderer.domElement;
      dom.removeEventListener('pointerdown', this.handlePointerDown);
      dom.removeEventListener('pointerup', this.handlePointerUp);
      dom.removeEventListener('pointermove', this.handlePointerMove);
      dom.removeEventListener('webglcontextlost', this.handleContextLost);
      dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
    }

    this.clearActiveSpecies();
    this.materialPool?.dispose();
    this.tissueCache.dispose();
    this.envRenderTarget?.dispose();
    if (this.groundShadowMesh) {
      this.groundShadowMesh.geometry.dispose();
      (this.groundShadowMesh.material as THREE.Material).dispose();
    }
    this.groundShadowTex?.dispose();
    if (this.gridHelper) {
      this.gridHelper.geometry.dispose();
      (this.gridHelper.material as THREE.Material).dispose();
    }
    if (this.clipFrameLine) {
      this.clipFrameLine.geometry.dispose();
      (this.clipFrameLine.material as THREE.Material).dispose();
      this.clipFrameLine = null;
    }
    this.controls?.dispose();
    this.renderer?.dispose();
    if (this.renderer?.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
