import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Focus,
  GitBranch,
  Layers,
  Map as MapIcon,
  Play,
  RotateCcw,
  Search,
  Square,
  Tag,
} from 'lucide-react';
import { SOURCE_REFERENCES } from '../anatomy/manifest';
import {
  getStructureAncestors,
  getStructureById,
  getStructureChildren,
  getStructuresForLevel,
  resolveStructureForLevel,
} from '../anatomy/structures';
import { CREATURES } from '../creatures/registry';
import { GUIDED_STAGES, GUIDED_TOURS } from '../education/curriculum';
import { getJourneysForSpecies } from '../education/journeys';
import { normalizeSearchText, useI18n } from '../i18n/I18nProvider';
import {
  PERFORMANCE_PROFILES,
  type PerformanceProfile,
} from '../services/performanceProfile';
import type {
  AnatomicalRegionId,
  AnatomicalStructureMeta,
  AnatomicalSystemId,
  CameraPreset,
  ClippingAxis,
  ExplorationMode,
  HumanSubSystemId,
  HumanVariant,
  LayerState,
  LayerVisibilityMode,
  LearningLevel,
  QualityLevel,
} from '../types/anatomy';
import { AnatomyViewport, type AnatomyViewportHandle } from './AnatomyViewport';

interface ExplorerViewProps {
  speciesId: string;
  mode: ExplorationMode;
  learningLevel: LearningLevel;
  quality: QualityLevel;
  performanceProfile?: PerformanceProfile;
  initialStructureId?: string | null;
  onChangeSpecies: (speciesId: string) => void;
  onChangeMode: (mode: ExplorationMode) => void;
  onChangeLevel: (level: LearningLevel) => void;
  onChangeQuality: (quality: QualityLevel) => void;
  onExploreStructure: (speciesId: string, structureId: string) => void;
  onCompleteGuidedStage: (speciesId: string, stage: number) => void;
  onStartJourney?: (journeyId: string) => void;
}

const SYSTEMS: AnatomicalSystemId[] = ['skeleton', 'muscles', 'organs', 'skin'];

const REGION_ORDER: AnatomicalRegionId[] = [
  'head-neck',
  'trunk-axial',
  'forelimb',
  'hindlimb',
  'tail-pelvic',
  'fins-propulsion',
  'cardiorespiratory',
  'digestive',
  'urogenital',
  'nervous-sensory',
  'integument',
];

const HUMAN_SUBSYSTEMS: HumanSubSystemId[] = [
  'skeletal',
  'joints',
  'muscular',
  'cardiovascular',
  'lymphatic',
  'nervous',
  'respiratory',
  'digestive',
  'urinary',
  'reproductive',
  'endocrine',
  'sensory',
  'integumentary',
];

const DEFAULT_LAYERS: LayerState = {
  skeleton: 'visible',
  muscles: 'visible',
  organs: 'visible',
  skin: 'visible',
};

function uniqueResolved(ids: string[], level: LearningLevel): string[] {
  const out = new Set<string>();
  for (const id of ids) {
    out.add(resolveStructureForLevel(id, level));
  }
  return Array.from(out);
}

export const ExplorerView: React.FC<ExplorerViewProps> = ({
  speciesId,
  mode,
  learningLevel,
  quality,
  performanceProfile = 'balanced',
  initialStructureId,
  onChangeSpecies,
  onChangeMode,
  onChangeLevel,
  onChangeQuality,
  onExploreStructure,
  onCompleteGuidedStage,
  onStartJourney,
}) => {
  const {
    t,
    dir,
    language,
    bundleVersion,
    ensureSpeciesAnatomy,
    ensureLearningPack,
    getCreatureText,
    getStructureText,
    getGuidedStageText,
  } = useI18n();
  const viewportRef = useRef<AnatomyViewportHandle | null>(null);

  useEffect(() => {
    void ensureSpeciesAnatomy(speciesId, language);
    if (!PERFORMANCE_PROFILES[performanceProfile].preloadLearningPack) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(
        () => {
          void ensureLearningPack(speciesId, language);
        },
        { timeout: 2500 },
      );
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => {
      void ensureLearningPack(speciesId, language);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [speciesId, language, performanceProfile, ensureSpeciesAnatomy, ensureLearningPack]);

  const availableCreatures = useMemo(
    () => CREATURES.filter((c) => c.availability === 'available'),
    [],
  );

  const primaryJourney = useMemo(
    () => getJourneysForSpecies(speciesId)[0] ?? null,
    [speciesId],
  );

  const structures = useMemo(
    () => getStructuresForLevel(speciesId, learningLevel),
    [speciesId, learningLevel],
  );

  const [guidedStage, setGuidedStage] = useState<number>(1);
  const [layerState, setLayerState] = useState<LayerState>({
    skeleton: 'visible',
    muscles: 'hidden',
    organs: 'hidden',
    skin: 'hidden',
  });
  const [dissectionDepth, setDissectionDepth] = useState<number>(100);
  const [explodeFactor, setExplodeFactor] = useState<number>(0);

  const [selectedStructureId, setSelectedStructureId] = useState<string | null>(() =>
    initialStructureId ? resolveStructureForLevel(initialStructureId, learningLevel) : null,
  );
  const [hoveredStructureId, setHoveredStructureId] = useState<string | null>(null);
  const [isolatedStructureId, setIsolatedStructureId] = useState<string | null>(null);
  const [hiddenStructureIds, setHiddenStructureIds] = useState<string[]>([]);
  const [ghostedStructureIds, setGhostedStructureIds] = useState<string[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [dockVisible, setDockVisible] = useState(true);
  const [tourActive, setTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [show3dLabels, setShow3dLabels] = useState(true);
  const [thoracicWindow, setThoracicWindow] = useState(true);
  const [compareNeighbors, setCompareNeighbors] = useState(false);
  const [collapsedRegions, setCollapsedRegions] = useState<Set<AnatomicalRegionId>>(new Set());
  const [humanVariant, setHumanVariant] = useState<HumanVariant>('male');
  const [humanSubSystemFilter, setHumanSubSystemFilter] = useState<'all' | HumanSubSystemId>('all');
  const [clippingAxis, setClippingAxis] = useState<ClippingAxis>('none');
  const [clippingPosition, setClippingPosition] = useState<number>(0.5);

  // Sync guided stage layers when in guided mode
  useEffect(() => {
    if (mode === 'guided') {
      const cfg = GUIDED_STAGES[guidedStage];
      if (cfg) {
        setLayerState({ ...cfg.layers });
        onCompleteGuidedStage(speciesId, guidedStage);
      }
      setIsolatedStructureId(null);
      setHiddenStructureIds([]);
      setGhostedStructureIds([]);
    } else if (mode === 'layers') {
      setLayerState({ ...DEFAULT_LAYERS });
      setDissectionDepth(100);
    } else if (mode === 'dissection') {
      setLayerState({
        skeleton: 'visible',
        muscles: 'visible',
        organs: 'visible',
        skin: 'ghost',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, guidedStage, speciesId]);

  // Apply initialStructureId jump from Lessons
  useEffect(() => {
    if (initialStructureId) {
      const resolvedId = resolveStructureForLevel(initialStructureId, learningLevel);
      const meta = getStructureById(resolvedId);
      if (meta && meta.speciesId === speciesId) {
        setSelectedStructureId(resolvedId);
        if (speciesId === 'human' && meta.sexVariant) {
          setHumanVariant(meta.sexVariant);
        }
        if (speciesId === 'human' && meta.subSystem) {
          setHumanSubSystemFilter((prev) => (prev === 'all' || prev === meta.subSystem ? prev : 'all'));
        }
        setLayerState((prev) => ({
          ...prev,
          [meta.system]: 'visible',
          skin: meta.system === 'skin' ? 'visible' : 'ghost',
        }));
        setTimeout(() => viewportRef.current?.focusStructure(resolvedId), 180);
      }
    }
  }, [initialStructureId, speciesId, learningLevel]);

  // Reset per-structure overrides on species switch
  useEffect(() => {
    setGuidedStage(1);
    setIsolatedStructureId(null);
    setHiddenStructureIds([]);
    setGhostedStructureIds([]);
    setCompareNeighbors(false);
    setExplodeFactor(0);
    setTourActive(false);
    setCollapsedRegions(new Set());
    setHumanSubSystemFilter('all');
    setClippingAxis('none');
    setClippingPosition(0.5);
    if (!initialStructureId) {
      setSelectedStructureId(null);
    }
  }, [speciesId, initialStructureId]);

  // Intelligent level switching: preserve selection/isolation/hidden/ghosted across detail levels
  const handleLevelChange = (nextLevel: LearningLevel) => {
    if (nextLevel === learningLevel) return;
    setSelectedStructureId((prev) => (prev ? resolveStructureForLevel(prev, nextLevel) : null));
    setIsolatedStructureId((prev) => (prev ? resolveStructureForLevel(prev, nextLevel) : null));
    setHiddenStructureIds((prev) => uniqueResolved(prev, nextLevel));
    setGhostedStructureIds((prev) => uniqueResolved(prev, nextLevel));
    onChangeLevel(nextLevel);
  };

  // Guided Tour timer (yields on user interaction)
  useEffect(() => {
    if (!tourActive) return;
    const steps = GUIDED_TOURS[speciesId] ?? [];
    if (steps.length === 0) {
      setTourActive(false);
      return;
    }

    const step = steps[tourIndex % steps.length];
    const targetId = resolveStructureForLevel(step.structureId, learningLevel);
    setSelectedStructureId(targetId);
    onExploreStructure(speciesId, targetId);
    setLayerState({
      skeleton: step.system === 'skeleton' ? 'visible' : 'ghost',
      muscles: step.system === 'muscles' ? 'visible' : 'hidden',
      organs: step.system === 'organs' ? 'visible' : 'hidden',
      skin: step.system === 'skin' ? 'visible' : 'hidden',
    });
    viewportRef.current?.focusStructure(targetId);

    const timer = window.setTimeout(() => {
      setTourIndex((prev) => (prev + 1) % steps.length);
    }, step.durationMs);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourActive, tourIndex, speciesId, learningLevel]);

  const handleSelectStructure = (id: string | null) => {
    const resolved = id ? resolveStructureForLevel(id, learningLevel) : null;
    setSelectedStructureId(resolved);
    if (!resolved) {
      setCompareNeighbors(false);
    }
    if (resolved) {
      onExploreStructure(speciesId, resolved);
    }
  };

  const handleDissectionSlider = (val: number) => {
    setDissectionDepth(val);
    if (val >= 75) {
      setLayerState({ skeleton: 'visible', muscles: 'visible', organs: 'visible', skin: 'visible' });
    } else if (val >= 50) {
      setLayerState({ skeleton: 'visible', muscles: 'visible', organs: 'visible', skin: 'ghost' });
    } else if (val >= 25) {
      setLayerState({ skeleton: 'visible', muscles: 'ghost', organs: 'visible', skin: 'hidden' });
    } else {
      setLayerState({ skeleton: 'visible', muscles: 'hidden', organs: 'hidden', skin: 'hidden' });
    }
  };

  const setSystemMode = (sys: AnatomicalSystemId, visibility: LayerVisibilityMode) => {
    setLayerState((prev) => ({ ...prev, [sys]: visibility }));
  };

  const isolateSystem = (sys: AnatomicalSystemId) => {
    setIsolatedStructureId(null);
    setLayerState({
      skeleton: sys === 'skeleton' ? 'visible' : 'hidden',
      muscles: sys === 'muscles' ? 'visible' : 'hidden',
      organs: sys === 'organs' ? 'visible' : 'hidden',
      skin: sys === 'skin' ? 'visible' : 'hidden',
    });
  };

  const restoreAll = () => {
    setIsolatedStructureId(null);
    setHiddenStructureIds([]);
    setGhostedStructureIds([]);
    setCompareNeighbors(false);
    setExplodeFactor(0);
    setHumanSubSystemFilter('all');
    setClippingAxis('none');
    setClippingPosition(0.5);
    setLayerState({ ...DEFAULT_LAYERS });
    setDissectionDepth(100);
    viewportRef.current?.setCameraPreset('iso');
  };

  // Precompute normalized search strings once per species/level/language pack load
  // so typing in the Explorer search bar avoids calling Unicode NFD normalization per structure.
  const searchIndex = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of structures) {
      const text = getStructureText(s.id);
      map.set(
        s.id,
        normalizeSearchText(
          `${text?.name ?? ''} ${s.scientificName} ${t(`systems.${s.system}`)} ${t(`regions.${s.region}`)}`,
        ),
      );
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [structures, language, bundleVersion, getStructureText, t]);

  const filteredStructures = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    return structures.filter((s) => {
      if (speciesId === 'human') {
        if (s.sexVariant && s.sexVariant !== humanVariant) return false;
        if (humanSubSystemFilter !== 'all' && s.subSystem && s.subSystem !== humanSubSystemFilter) {
          return false;
        }
      }
      if (!q) return true;
      return (searchIndex.get(s.id) ?? '').includes(q);
    });
  }, [structures, searchQuery, searchIndex, speciesId, humanVariant, humanSubSystemFilter]);

  const groupedByRegion = useMemo(() => {
    const map = new Map<AnatomicalRegionId, AnatomicalStructureMeta[]>();
    for (const s of filteredStructures) {
      const list = map.get(s.region) ?? [];
      list.push(s);
      map.set(s.region, list);
    }
    return REGION_ORDER.filter((r) => map.has(r)).map((r) => ({
      region: r,
      items: map.get(r)!,
    }));
  }, [filteredStructures]);

  const toggleRegion = (region: AnatomicalRegionId) => {
    setCollapsedRegions((prev) => {
      const next = new Set(prev);
      if (next.has(region)) next.delete(region);
      else next.add(region);
      return next;
    });
  };

  const selectedMeta = selectedStructureId ? getStructureById(selectedStructureId) : null;
  const selectedText = selectedMeta ? getStructureText(selectedMeta.id) : null;
  const hoveredText = hoveredStructureId ? getStructureText(hoveredStructureId) : null;
  const guidedText = getGuidedStageText(speciesId, guidedStage);

  // Resolve relatedIds cleanly at current learningLevel
  const resolvedRelatedMetas = useMemo(() => {
    if (!selectedMeta) return [];
    const seen = new Set<string>([selectedMeta.id]);
    const list: AnatomicalStructureMeta[] = [];
    for (const rawId of selectedMeta.relatedIds) {
      const relId = resolveStructureForLevel(rawId, learningLevel);
      if (seen.has(relId)) continue;
      seen.add(relId);
      const meta = getStructureById(relId);
      if (meta && meta.visibleInLevels.includes(learningLevel)) {
        list.push(meta);
      }
    }
    return list;
  }, [selectedMeta, learningLevel]);

  const relatedHighlightIds = useMemo(() => {
    if (!compareNeighbors || !selectedMeta) return [];
    return resolvedRelatedMetas.map((m) => m.id);
  }, [compareNeighbors, selectedMeta, resolvedRelatedMetas]);

  // Compute level-adapted 3D projected label targets
  const labelTargetIds = useMemo(() => {
    if (!show3dLabels) return [];
    if (learningLevel === 'beginner') {
      return selectedStructureId ? [selectedStructureId] : [];
    }
    if (learningLevel === 'intermediate') {
      const out = new Set<string>();
      if (selectedStructureId) out.add(selectedStructureId);
      for (const rel of resolvedRelatedMetas.slice(0, 3)) {
        if (layerState[rel.system] !== 'hidden') out.add(rel.id);
      }
      if (out.size === 0) {
        // Show up to 5 visible landmarks across active systems
        for (const s of structures) {
          if (layerState[s.system] === 'visible' && !hiddenStructureIds.includes(s.id)) {
            out.add(s.id);
            if (out.size >= 5) break;
          }
        }
      }
      return Array.from(out);
    }
    // Advanced: selected + related anatomical neighbors
    const out = new Set<string>();
    if (selectedStructureId) out.add(selectedStructureId);
    for (const rel of resolvedRelatedMetas.slice(0, 5)) {
      if (layerState[rel.system] !== 'hidden') out.add(rel.id);
    }
    return Array.from(out);
  }, [
    show3dLabels,
    learningLevel,
    selectedStructureId,
    resolvedRelatedMetas,
    layerState,
    structures,
    hiddenStructureIds,
  ]);

  const selectedAncestors = useMemo(
    () => (selectedMeta ? getStructureAncestors(selectedMeta.id) : []),
    [selectedMeta],
  );

  const selectedFinerChildren = useMemo(() => {
    if (!selectedMeta) return [];
    return getStructureChildren(selectedMeta.id).filter(
      (c) => !c.visibleInLevels.includes(learningLevel),
    );
  }, [selectedMeta, learningLevel]);

  const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const cameraPresets: CameraPreset[] = [
    'iso',
    'front',
    'back',
    'left',
    'right',
    'top',
    'bottom',
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-4 space-y-3">
      {/* Workspace Toolbar */}
      <div className="bg-[#121B25] border border-[rgba(148,179,204,0.14)] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Species Switcher */}
          <select
            value={speciesId}
            onChange={(e) => onChangeSpecies(e.target.value)}
            aria-label={t('quizzes.selectSpecies')}
            className="px-3 py-1.5 text-xs font-semibold bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-lg text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            {availableCreatures.map((c) => (
              <option key={c.id} value={c.id}>
                {getCreatureText(c.id).name} ({c.scientificName})
              </option>
            ))}
          </select>

          {/* Exploration Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-[#17222F] rounded-lg">
            {(['guided', 'layers', 'dissection'] as ExplorationMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setTourActive(false);
                  onChangeMode(m);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === m
                    ? 'bg-[#1E2C3C] text-[#F1F5F9] shadow-sm'
                    : 'text-[#9EB0C3] hover:text-[#F1F5F9]'
                }`}
              >
                {t(`modes.${m}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 3D Labels Toggle */}
          <button
            type="button"
            onClick={() => setShow3dLabels((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              show3dLabels
                ? 'bg-[#0F2426] text-[#5EEAD4] border border-[#2DD4BF]/30'
                : 'bg-[#17222F] text-[#BCCAD8] hover:bg-[#1E2C3C]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>{t('explorer.labels3dToggle')}</span>
          </button>

          {/* Guided Auto-Tour Button */}
          <button
            type="button"
            onClick={() => {
              if (tourActive) {
                setTourActive(false);
              } else {
                setTourIndex(0);
                setTourActive(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tourActive
                ? 'bg-[#E2B86B] text-[#1D1608] hover:bg-[#EBC886]'
                : 'bg-[#17222F] text-[#F1F5F9] border border-[rgba(148,179,204,0.18)] hover:border-[#2DD4BF]/50'
            }`}
          >
            {tourActive ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{tourActive ? t('actions.stopTour') : t('actions.startTour')}</span>
          </button>

          {/* Guided Story Journey Button */}
          {onStartJourney && primaryJourney && (
            <button
              type="button"
              onClick={() => {
                setTourActive(false);
                onStartJourney(primaryJourney.id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#241E13] text-[#F5DEB0] border border-[#E2B86B]/35 hover:border-[#E2B86B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#E2B86B]" />
              <span>{t('actions.startJourney')}</span>
            </button>
          )}

          {/* Learning Level */}
          <select
            value={learningLevel}
            onChange={(e) => handleLevelChange(e.target.value as LearningLevel)}
            aria-label={t('levels.label')}
            className="px-2.5 py-1.5 text-xs font-semibold bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-lg text-[#DCE5EF]"
          >
            <option value="beginner">{t('levels.beginner')}</option>
            <option value="intermediate">{t('levels.intermediate')}</option>
            <option value="advanced">{t('levels.advanced')}</option>
          </select>

          {/* Quality Level */}
          <select
            value={quality}
            onChange={(e) => onChangeQuality(e.target.value as QualityLevel)}
            aria-label={t('quality.label')}
            className="px-2.5 py-1.5 text-xs font-medium bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-lg text-[#DCE5EF]"
          >
            <option value="low">{t('quality.low')}</option>
            <option value="medium">{t('quality.medium')}</option>
            <option value="high">{t('quality.high')}</option>
          </select>
        </div>
      </div>

      {/* Main 3-Zone Explorer Grid */}
      <div className="grid lg:grid-cols-12 gap-3 items-stretch">
        {/* Start Rail: Controls & Collapsible Region Structure Index */}
        <aside className="lg:col-span-3 bg-[#121B25] border border-[rgba(148,179,204,0.14)] rounded-xl p-4 flex flex-col gap-4 lg:max-h-[calc(100vh-11rem)] overflow-y-auto">
          {/* Mode A: Guided Construction */}
          {mode === 'guided' && (
            <div className="space-y-3 pb-4 border-b border-[rgba(148,179,204,0.14)]">
              <div className="flex items-center justify-between text-xs font-semibold text-[#2DD4BF]">
                <span>{t('modes.guided')}</span>
                <span className="tabular-nums">
                  {t('explorer.guidedStage')} {guidedStage} / 4
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setGuidedStage(st)}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors tabular-nums cursor-pointer ${
                      guidedStage === st
                        ? 'bg-[#2DD4BF] text-[#062825]'
                        : st < guidedStage
                          ? 'bg-[#0F2426] text-[#5EEAD4] border border-[#2DD4BF]/30'
                          : 'bg-[#17222F] text-[#9EB0C3] hover:bg-[#1E2C3C]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {guidedText && (
                <div className="space-y-1.5 text-xs">
                  <h2 className="text-sm font-semibold text-[#F1F5F9]">{guidedText.title}</h2>
                  <p className="text-[#9EB0C3] leading-relaxed">{guidedText.summary}</p>
                  <p className="text-[#99F6E4] bg-[#0F2426] border border-[#2DD4BF]/25 rounded-lg p-2.5">
                    {guidedText.hint}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={guidedStage <= 1}
                  onClick={() => setGuidedStage((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#17222F] hover:bg-[#1E2C3C] disabled:opacity-40 rounded-lg cursor-pointer"
                >
                  <PrevIcon className="w-3.5 h-3.5" />
                  <span>{t('actions.previous')}</span>
                </button>
                <button
                  type="button"
                  disabled={guidedStage >= 4}
                  onClick={() => setGuidedStage((s) => Math.min(4, s + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#2DD4BF] hover:bg-[#5EEAD4] text-[#062825] disabled:opacity-40 rounded-lg cursor-pointer"
                >
                  <span>{t('actions.next')}</span>
                  <NextIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Mode B: Free Layer Exploration */}
          {mode === 'layers' && (
            <div className="space-y-3 pb-4 border-b border-[rgba(148,179,204,0.14)]">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-[#F1F5F9] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  <span>{t('modes.layers')}</span>
                </h2>
                <button
                  type="button"
                  onClick={restoreAll}
                  className="text-xs text-[#2DD4BF] hover:underline cursor-pointer"
                >
                  {t('actions.reset')}
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-[#9EB0C3]">
                  <span>{t('camera.dissectionSlider')}</span>
                  <span className="font-mono-tabular">{dissectionDepth}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={dissectionDepth}
                  onChange={(e) => handleDissectionSlider(Number(e.target.value))}
                  className="w-full accent-[#2DD4BF]"
                />
              </div>

              <div className="space-y-2">
                {SYSTEMS.map((sys) => (
                  <div
                    key={sys}
                    className="p-2.5 rounded-lg bg-[#0E151E] border border-[rgba(148,179,204,0.14)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#DCE5EF]">
                        {t(`systems.${sys}`)}
                      </span>
                      <button
                        type="button"
                        onClick={() => isolateSystem(sys)}
                        className="text-[11px] font-medium text-[#2DD4BF] hover:underline cursor-pointer"
                      >
                        {t('actions.isolate')}
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(['visible', 'ghost', 'hidden'] as LayerVisibilityMode[]).map((vis) => (
                        <button
                          key={vis}
                          type="button"
                          onClick={() => setSystemMode(sys, vis)}
                          className={`py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                            layerState[sys] === vis
                              ? 'bg-[#2DD4BF] text-[#062825]'
                              : 'bg-[#121B25] text-[#BCCAD8] border border-[rgba(148,179,204,0.16)] hover:bg-[#1E2C3C]'
                          }`}
                        >
                          {t(`layerStates.${vis}`)}
                        </button>
                      ))}
                    </div>
                    {(speciesId === 'cat' ||
                      speciesId === 'cow' ||
                      speciesId === 'horse' ||
                      speciesId === 'frog') &&
                      sys === 'organs' &&
                      layerState.organs === 'visible' && (
                      <button
                        type="button"
                        onClick={() => setThoracicWindow((v) => !v)}
                        className={`w-full mt-1 py-1.5 px-2 text-[11px] font-medium rounded border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          thoracicWindow
                            ? 'bg-[#0F2426] border-[#2DD4BF]/45 text-[#5EEAD4]'
                            : 'bg-[#121B25] border-[rgba(148,179,204,0.14)] text-[#9EB0C3] hover:bg-[#1E2C3C]'
                        }`}
                      >
                        <span>{t('explorer.cardiacWindow')}</span>
                        <span className="font-mono-tabular">
                          {thoracicWindow ? t('layerStates.ghost') : t('layerStates.visible')}
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mode C Quick Dissection Controls */}
          {mode === 'dissection' && (
            <div className="space-y-2 pb-4 border-b border-[rgba(148,179,204,0.14)]">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-[#F1F5F9] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  <span>{t('modes.dissection')}</span>
                </h2>
                <button
                  type="button"
                  onClick={restoreAll}
                  className="text-xs text-[#2DD4BF] hover:underline cursor-pointer"
                >
                  {t('actions.restoreAll')}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {SYSTEMS.map((sys) => {
                  const isHidden = layerState[sys] === 'hidden';
                  return (
                    <button
                      key={sys}
                      type="button"
                      onClick={() =>
                        setSystemMode(
                          sys,
                          layerState[sys] === 'visible'
                            ? 'ghost'
                            : layerState[sys] === 'ghost'
                              ? 'hidden'
                              : 'visible',
                        )
                      }
                      className={`px-2.5 py-1.5 text-[11px] font-medium rounded-lg border text-start transition-colors cursor-pointer ${
                        isHidden
                          ? 'bg-[#17222F] text-[#6D8196] border-[rgba(148,179,204,0.14)]'
                          : layerState[sys] === 'ghost'
                            ? 'bg-[#241E13] text-[#F5DEB0] border-[#E2B86B]/35'
                            : 'bg-[#0F2426] text-[#5EEAD4] border-[#2DD4BF]/30'
                      }`}
                    >
                      {t(`systems.${sys}`)} · {t(`layerStates.${layerState[sys]}`)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Human-Specific Variant, 13 Sub-System Filter & 3-Axis Clipping Planes */}
          {speciesId === 'human' && (
            <div className="space-y-2.5 pb-4 border-b border-[rgba(148,179,204,0.14)]">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-[#BCCAD8]">
                  {t('humanVariant.label')}
                </p>
                <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#17222F] rounded-lg">
                  {(['male', 'female'] as HumanVariant[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setHumanVariant(v)}
                      className={`py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                        humanVariant === v
                          ? 'bg-[#1E2C3C] text-[#2DD4BF] shadow-sm'
                          : 'text-[#9EB0C3] hover:text-[#F1F5F9]'
                      }`}
                    >
                      {t(`humanVariant.${v}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <select
                  value={humanSubSystemFilter}
                  onChange={(e) =>
                    setHumanSubSystemFilter(e.target.value as 'all' | HumanSubSystemId)
                  }
                  aria-label={t('humanSubSystems.all')}
                  className="w-full px-2.5 py-1.5 text-xs font-medium bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-lg text-[#DCE5EF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                >
                  <option value="all">{t('humanSubSystems.all')}</option>
                  {HUMAN_SUBSYSTEMS.map((sub) => (
                    <option key={sub} value={sub}>
                      {t(`humanSubSystems.${sub}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-[#BCCAD8]">
                  {t('clippingPlanes.label')}
                </p>
                <div className="grid grid-cols-4 gap-1">
                  {(['none', 'sagittal', 'coronal', 'axial'] as ClippingAxis[]).map((ax) => (
                    <button
                      key={ax}
                      type="button"
                      onClick={() => setClippingAxis(ax)}
                      className={`py-1 px-1 text-[10px] font-medium rounded transition-colors truncate cursor-pointer ${
                        clippingAxis === ax
                          ? 'bg-[#2DD4BF] text-[#062825]'
                          : 'bg-[#17222F] text-[#9EB0C3] hover:bg-[#1E2C3C]'
                      }`}
                    >
                      {t(`clippingPlanes.${ax}`)}
                    </button>
                  ))}
                </div>
                {clippingAxis !== 'none' && (
                  <div className="space-y-1 pt-0.5">
                    <div className="flex items-center justify-between text-[11px] text-[#9EB0C3]">
                      <span>{t('clippingPlanes.position')}</span>
                      <span className="font-mono-tabular">
                        {Math.round(clippingPosition * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(clippingPosition * 100)}
                      onChange={(e) => setClippingPosition(Number(e.target.value) / 100)}
                      aria-label={t('clippingPlanes.position')}
                      className="w-full accent-[#2DD4BF]"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bilingual Search & Region-Grouped Structure Tree */}
          <div className="space-y-2 flex-1 min-h-[190px] flex flex-col">
            <div className="flex items-center justify-between text-[11px] text-[#8496AA]">
              <span className="font-semibold text-[#BCCAD8]">{t('explorer.treeView')}</span>
              <span className="tabular-nums font-medium text-[#2DD4BF]">
                {filteredStructures.length} {t('explorer.structureCount')}
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6D8196] absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('explorer.searchPlaceholder')}
                className="w-full ps-8 pe-2.5 py-1.5 text-xs bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pe-1">
              {groupedByRegion.map(({ region, items }) => {
                const isCollapsed = !searchQuery && collapsedRegions.has(region);
                return (
                  <div key={region} className="border border-[rgba(148,179,204,0.1)] rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleRegion(region)}
                      className="w-full px-2.5 py-1.5 bg-[#0E151E] hover:bg-[#1E2C3C] flex items-center justify-between text-start text-[11px] font-semibold text-[#BCCAD8] cursor-pointer"
                    >
                      <span className="truncate">{t(`regions.${region}`)}</span>
                      <span className="flex items-center gap-1.5 text-[#8496AA] shrink-0 tabular-nums">
                        <span>{items.length}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isCollapsed ? '-rotate-90' : ''
                          }`}
                        />
                      </span>
                    </button>

                    {!isCollapsed && (
                      <div className="divide-y divide-[rgba(148,179,204,0.08)]">
                        {items.map((st) => {
                          const text = getStructureText(st.id);
                          const isSelected = selectedStructureId === st.id;
                          const isHidden =
                            hiddenStructureIds.includes(st.id) ||
                            layerState[st.system] === 'hidden';
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => {
                                setTourActive(false);
                                if (layerState[st.system] === 'hidden') {
                                  setSystemMode(st.system, 'visible');
                                }
                                setHiddenStructureIds((prev) => prev.filter((x) => x !== st.id));
                                handleSelectStructure(st.id);
                                viewportRef.current?.focusStructure(st.id);
                              }}
                              className={`w-full py-1.5 px-2.5 text-start transition-colors cursor-pointer ${
                                isSelected ? 'bg-[#0F2426] text-[#5EEAD4]' : 'hover:bg-[#17222F]'
                              }`}
                            >
                              <p className="text-xs font-medium truncate">
                                {text?.name ?? st.id}
                              </p>
                              <p className="text-[11px] text-[#8496AA] flex items-center gap-1.5 truncate">
                                <span>{t(`systems.${st.system}`)}</span>
                                <span aria-hidden="true">·</span>
                                <span className="italic truncate" dir="ltr">
                                  {st.scientificName}
                                </span>
                                {isHidden && (
                                  <span className="text-[#E2B86B]">
                                    ({t('layerStates.hidden')})
                                  </span>
                                )}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Central 3D Viewport */}
        <section className="lg:col-span-6 relative bg-[#0E1620] border border-[rgba(148,179,204,0.14)] rounded-xl overflow-hidden min-h-[460px] lg:h-[calc(100vh-11rem)]">
          <AnatomyViewport
            ref={viewportRef}
            speciesId={speciesId}
            layerState={layerState}
            selectedStructureId={selectedStructureId}
            isolatedStructureId={isolatedStructureId}
            hiddenStructureIds={hiddenStructureIds}
            ghostedStructureIds={ghostedStructureIds}
            relatedHighlightIds={relatedHighlightIds}
            labelTargetIds={labelTargetIds}
            thoracicWindow={thoracicWindow}
            explodeFactor={explodeFactor}
            quality={quality}
            learningLevel={learningLevel}
            performanceProfile={performanceProfile}
            humanVariant={humanVariant}
            humanSubSystemFilter={humanSubSystemFilter}
            clippingAxis={clippingAxis}
            clippingPosition={clippingPosition}
            onSelectStructure={(id) => {
              setTourActive(false);
              handleSelectStructure(id);
            }}
            onHoverStructure={setHoveredStructureId}
            onUserInteraction={() => setTourActive(false)}
          />

          {/* Top-end non-blur hover / tour banner (keeps clear of top-start selected badge) */}
          {(hoveredText || tourActive) && (
            <div className="absolute top-3 end-3 z-10 pointer-events-none max-w-[46%]">
              <div className="px-3 py-1.5 rounded-lg bg-[#121B25]/95 border border-[rgba(148,179,204,0.22)] text-xs font-medium text-[#DCE5EF] shadow-sm truncate">
                {tourActive ? t('explorer.tourActive') : hoveredText?.name}
              </div>
            </div>
          )}

          {/* Collapsible Bottom Camera & Explode Dock (Zero backdrop-filter over WebGL) */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-[660px] flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDockVisible((v) => !v)}
              className="px-3 py-1 rounded-md bg-[#121B25]/95 border border-[rgba(148,179,204,0.22)] text-[11px] font-medium text-[#BCCAD8] hover:text-[#F1F5F9] shadow-sm cursor-pointer"
            >
              {dockVisible ? t('actions.hideControls') : t('actions.showControls')}
            </button>

            {dockVisible && (
              <div className="w-full bg-[#121B25]/95 border border-[rgba(148,179,204,0.22)] rounded-xl p-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {cameraPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => viewportRef.current?.setCameraPreset(preset)}
                      className="px-2 py-1 text-[11px] font-medium text-[#BCCAD8] bg-[#17222F] hover:bg-[#1E2C3C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t(`camera.${preset}`)}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => viewportRef.current?.setCameraPreset('iso')}
                    className="px-2 py-1 text-[11px] font-medium text-[#5EEAD4] bg-[#0F2426] hover:bg-[#143538] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title={t('camera.reset')}
                  >
                    {t('camera.reset')}
                  </button>
                </div>

                <div className="flex items-center gap-2 min-w-[165px]">
                  <span className="text-[11px] font-medium text-[#9EB0C3] whitespace-nowrap">
                    {t('camera.explode')}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(explodeFactor * 100)}
                    onChange={(e) => setExplodeFactor(Number(e.target.value) / 100)}
                    className="w-24 accent-[#2DD4BF]"
                    aria-label={t('camera.explode')}
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* End Rail: Contextual Structure Inspector */}
        <aside className="lg:col-span-3 bg-[#121B25] border border-[rgba(148,179,204,0.14)] rounded-xl p-4 flex flex-col justify-between gap-4 lg:max-h-[calc(100vh-11rem)] overflow-y-auto">
          {!selectedMeta || !selectedText ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4 space-y-3">
              <Focus className="w-8 h-8 text-[#475B70]" />
              <p className="text-sm text-[#9EB0C3] leading-relaxed">{t('explorer.noSelection')}</p>
              <p className="text-xs text-[#6D8196]">
                {learningLevel === 'beginner'
                  ? t('explorer.presentationNote')
                  : t('explorer.advancedNote')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1 pb-3 border-b border-[rgba(148,179,204,0.1)]">
                <div className="text-xs text-[#8496AA] flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#2DD4BF]">
                    {t(`systems.${selectedMeta.system}`)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t(`regions.${selectedMeta.region}`)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t(`levels.${learningLevel}`)}</span>
                </div>

                {selectedAncestors.length > 0 && (
                  <p className="text-[11px] text-[#6D8196] flex flex-wrap items-center gap-1">
                    {selectedAncestors.map((anc) => (
                      <span key={anc.id}>
                        {getStructureText(anc.id)?.name ?? anc.id} ›
                      </span>
                    ))}
                  </p>
                )}

                <h2 className="text-lg font-bold text-[#F1F5F9]">{selectedText.name}</h2>
                <p className="text-xs italic text-[#8496AA] inline-block" dir="ltr">
                  {selectedMeta.scientificName}
                </p>
              </div>

              {/* Part-level Dissection Actions */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => viewportRef.current?.focusStructure(selectedMeta.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#0F2426] text-[#5EEAD4] border border-[#2DD4BF]/30 hover:bg-[#143538] rounded-lg transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t('camera.reset')}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setIsolatedStructureId((prev) =>
                      prev === selectedMeta.id ? null : selectedMeta.id,
                    )
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    isolatedStructureId === selectedMeta.id
                      ? 'bg-[#2DD4BF] text-[#062825]'
                      : 'bg-[#17222F] text-[#BCCAD8] hover:bg-[#1E2C3C]'
                  }`}
                >
                  <Focus className="w-3.5 h-3.5" />
                  <span>{t('actions.isolate')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGhostedStructureIds((prev) =>
                      prev.includes(selectedMeta.id)
                        ? prev.filter((x) => x !== selectedMeta.id)
                        : [...prev, selectedMeta.id],
                    );
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    ghostedStructureIds.includes(selectedMeta.id)
                      ? 'bg-[#E2B86B] text-[#1D1608]'
                      : 'bg-[#17222F] text-[#BCCAD8] hover:bg-[#1E2C3C]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t('actions.ghost')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHiddenStructureIds((prev) => [...prev, selectedMeta.id]);
                    setSelectedStructureId(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#17222F] text-[#BCCAD8] hover:bg-[#1E2C3C] rounded-lg transition-colors cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>{t('actions.hide')}</span>
                </button>

                <button
                  type="button"
                  onClick={restoreAll}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#17222F] text-[#BCCAD8] hover:bg-[#1E2C3C] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('actions.restoreAll')}</span>
                </button>
              </div>

              {/* Educational Details adapted to LearningLevel */}
              <div className="space-y-3 text-xs leading-relaxed">
                <div>
                  <p className="font-semibold text-[#8496AA] mb-0.5">
                    {t('explorer.descriptionLabel')}
                  </p>
                  <p className="text-[#DCE5EF]">{selectedText.levels[learningLevel]}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#8496AA] mb-0.5">
                    {t('explorer.functionLabel')}
                  </p>
                  <p className="text-[#BCCAD8]">{selectedText.function}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#8496AA] mb-0.5">
                    {t('explorer.locationLabel')}
                  </p>
                  <p className="text-[#BCCAD8]">{selectedText.location}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#8496AA] mb-0.5">
                    {t('explorer.importanceLabel')}
                  </p>
                  <p className="text-[#BCCAD8]">{selectedText.importance}</p>
                </div>

                {/* Intermediate & Advanced Anatomical Relations */}
                {learningLevel !== 'beginner' &&
                  (selectedText.origin ||
                    selectedText.insertion ||
                    selectedText.innervation ||
                    selectedText.clinicalNote) && (
                    <div className="pt-2 border-t border-[rgba(148,179,204,0.1)] space-y-2">
                      {selectedText.origin && (
                        <div>
                          <p className="font-semibold text-[#8496AA]">
                            {t('explorer.originLabel')}
                          </p>
                          <p className="text-[#BCCAD8]">{selectedText.origin}</p>
                        </div>
                      )}
                      {selectedText.insertion && (
                        <div>
                          <p className="font-semibold text-[#8496AA]">
                            {t('explorer.insertionLabel')}
                          </p>
                          <p className="text-[#BCCAD8]">{selectedText.insertion}</p>
                        </div>
                      )}
                      {learningLevel === 'advanced' && selectedText.innervation && (
                        <div>
                          <p className="font-semibold text-[#8496AA]">
                            {t('explorer.innervationLabel')}
                          </p>
                          <p className="text-[#BCCAD8]">{selectedText.innervation}</p>
                        </div>
                      )}
                      {selectedText.clinicalNote && (
                        <div className="p-2.5 rounded-lg bg-[#0E151E] border border-[rgba(148,179,204,0.14)]">
                          <p className="font-semibold text-[#5EEAD4] mb-0.5">
                            {t('explorer.clinicalNoteLabel')}
                          </p>
                          <p className="text-[#BCCAD8]">{selectedText.clinicalNote}</p>
                        </div>
                      )}
                    </div>
                  )}
              </div>

              {/* Finer subdivisions hint if available at higher level */}
              {selectedFinerChildren.length > 0 && (
                <div className="pt-2 border-t border-[rgba(148,179,204,0.1)] space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#8496AA] flex items-center gap-1">
                    <GitBranch className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    <span>{t('explorer.subdivisionsHint')}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleLevelChange(
                        learningLevel === 'beginner' ? 'intermediate' : 'advanced',
                      )
                    }
                    className="w-full py-1.5 px-2.5 text-xs font-medium text-[#5EEAD4] bg-[#0F2426] hover:bg-[#143538] border border-[#2DD4BF]/30 rounded-lg transition-colors cursor-pointer"
                  >
                    {t(
                      learningLevel === 'beginner'
                        ? 'explorer.unlockIntermediate'
                        : 'explorer.unlockAdvanced',
                    )}{' '}
                    ({selectedFinerChildren.length})
                  </button>
                </div>
              )}

              {/* Related Structures + Compare Neighbors Highlight */}
              {resolvedRelatedMetas.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[rgba(148,179,204,0.1)]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#8496AA]">
                      {t('explorer.relatedLabel')}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCompareNeighbors((v) => !v);
                        // Make sure related systems are visible when comparing
                        if (!compareNeighbors) {
                          setLayerState((prev) => {
                            const next = { ...prev };
                            for (const rm of resolvedRelatedMetas) {
                              if (next[rm.system] === 'hidden') next[rm.system] = 'visible';
                            }
                            return next;
                          });
                        }
                      }}
                      className={`text-[11px] font-medium px-2 py-0.5 rounded transition-colors cursor-pointer ${
                        compareNeighbors
                          ? 'bg-[#E2B86B] text-[#1D1608]'
                          : 'bg-[#17222F] text-[#BCCAD8] hover:bg-[#1E2C3C]'
                      }`}
                    >
                      {t('explorer.compareNeighbors')}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {resolvedRelatedMetas.map((relMeta) => {
                      const relText = getStructureText(relMeta.id);
                      if (!relText) return null;
                      return (
                        <button
                          key={relMeta.id}
                          type="button"
                          onClick={() => {
                            setIsolatedStructureId(null);
                            if (layerState[relMeta.system] === 'hidden') {
                              setSystemMode(relMeta.system, 'visible');
                            }
                            handleSelectStructure(relMeta.id);
                            viewportRef.current?.focusStructure(relMeta.id);
                          }}
                          className="px-2.5 py-1 text-xs font-medium bg-[#17222F] hover:bg-[#0F2426] hover:text-[#5EEAD4] text-[#BCCAD8] rounded-md transition-colors cursor-pointer"
                        >
                          {relText.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Honest Accuracy & Source Attribution */}
              <div className="pt-2 border-t border-[rgba(148,179,204,0.1)] text-[11px] text-[#8496AA] space-y-1">
                <p>
                  <span className="font-medium">{t('explorer.accuracyLabel')}:</span>{' '}
                  {t(`accuracy.${selectedMeta.accuracyStatus}`)}
                </p>
                <p>
                  {selectedMeta.sourceRefIds
                    .map((rid) => SOURCE_REFERENCES.find((r) => r.id === rid)?.title)
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            </div>
          )}

          {selectedMeta && (
            <button
              type="button"
              onClick={() => setSelectedStructureId(null)}
              className="w-full py-2 text-xs font-medium text-[#9EB0C3] hover:text-[#F1F5F9] bg-[#0E151E] hover:bg-[#1E2C3C] rounded-lg transition-colors cursor-pointer"
            >
              {t('actions.deselect')}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
};
