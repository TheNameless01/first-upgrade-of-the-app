import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { getStructureById } from '../anatomy/structures';
import { useI18n } from '../i18n/I18nProvider';
import type { PerformanceProfile } from '../services/performanceProfile';
import type {
  CameraPreset,
  ClippingAxis,
  HumanSubSystemId,
  HumanVariant,
  LayerState,
  LearningLevel,
  ProjectedAnnotation,
  QualityLevel,
} from '../types/anatomy';
import { AnatomyViewerEngine } from '../viewer/AnatomyViewerEngine';

export interface AnatomyViewportHandle {
  setCameraPreset: (preset: CameraPreset) => void;
  focusStructure: (structureId: string) => void;
}

interface AnatomyViewportProps {
  speciesId: string;
  layerState: LayerState;
  selectedStructureId: string | null;
  isolatedStructureId: string | null;
  hiddenStructureIds: string[];
  ghostedStructureIds: string[];
  relatedHighlightIds?: string[];
  labelTargetIds?: string[];
  thoracicWindow?: boolean;
  explodeFactor: number;
  quality: QualityLevel;
  learningLevel: LearningLevel;
  performanceProfile?: PerformanceProfile;
  humanVariant?: HumanVariant;
  humanSubSystemFilter?: 'all' | HumanSubSystemId;
  clippingAxis?: ClippingAxis;
  clippingPosition?: number;
  showSelectedBadge?: boolean;
  onSelectStructure: (structureId: string | null) => void;
  onHoverStructure?: (structureId: string | null) => void;
  onUserInteraction?: () => void;
}

export const AnatomyViewport = React.forwardRef<AnatomyViewportHandle, AnatomyViewportProps>(
  (
    {
      speciesId,
      layerState,
      selectedStructureId,
      isolatedStructureId,
      hiddenStructureIds,
      ghostedStructureIds,
      relatedHighlightIds = [],
      labelTargetIds = [],
      thoracicWindow = true,
      explodeFactor,
      quality,
      learningLevel,
      performanceProfile = 'balanced',
      humanVariant = 'male',
      humanSubSystemFilter = 'all',
      clippingAxis = 'none',
      clippingPosition = 0.5,
      showSelectedBadge = true,
      onSelectStructure,
      onHoverStructure,
      onUserInteraction,
    },
    ref,
  ) => {
    const { t, dir, getStructureText } = useI18n();
    const mountRef = useRef<HTMLDivElement | null>(null);
    const engineRef = useRef<AnatomyViewerEngine | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorCode, setErrorCode] = useState<string | null>(null);
    const [annotations, setAnnotations] = useState<ProjectedAnnotation[]>([]);

    const callbacksRef = useRef({
      onSelectStructure,
      onHoverStructure,
      onUserInteraction,
    });
    callbacksRef.current = { onSelectStructure, onHoverStructure, onUserInteraction };

    useImperativeHandle(ref, () => ({
      setCameraPreset(preset: CameraPreset) {
        engineRef.current?.setCameraPreset(preset);
      },
      focusStructure(structureId: string) {
        void engineRef.current?.focusStructure(structureId);
      },
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const engine = new AnatomyViewerEngine(
        container,
        quality,
        learningLevel,
        {
          onSelectStructure: (id) => callbacksRef.current.onSelectStructure(id),
          onHoverStructure: (id) => callbacksRef.current.onHoverStructure?.(id),
          onUserInteraction: () => callbacksRef.current.onUserInteraction?.(),
          onLoadingChange: (isLoading) => setLoading(isLoading),
          onError: (err) => setErrorCode(err),
          onAnnotationsChange: (pins) => setAnnotations(pins),
        },
        performanceProfile,
      );

      engineRef.current = engine;

      return () => {
        engine.dispose();
        engineRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      engineRef.current?.loadCreature(speciesId);
    }, [speciesId]);

    useEffect(() => {
      engineRef.current?.setLayerState(layerState);
    }, [layerState]);

    useEffect(() => {
      engineRef.current?.setSelectedStructure(selectedStructureId);
    }, [selectedStructureId]);

    useEffect(() => {
      engineRef.current?.setIsolatedStructure(isolatedStructureId);
    }, [isolatedStructureId]);

    useEffect(() => {
      engineRef.current?.setHiddenStructures(hiddenStructureIds);
    }, [hiddenStructureIds]);

    useEffect(() => {
      engineRef.current?.setGhostedStructures(ghostedStructureIds);
    }, [ghostedStructureIds]);

    useEffect(() => {
      engineRef.current?.setRelatedHighlightIds(relatedHighlightIds);
    }, [relatedHighlightIds]);

    useEffect(() => {
      engineRef.current?.setLabelTargetIds(labelTargetIds);
    }, [labelTargetIds]);

    useEffect(() => {
      engineRef.current?.setThoracicWindow(thoracicWindow);
    }, [thoracicWindow]);

    useEffect(() => {
      engineRef.current?.setExplodeFactor(explodeFactor);
    }, [explodeFactor]);

    useEffect(() => {
      engineRef.current?.setQuality(quality);
    }, [quality]);

    useEffect(() => {
      engineRef.current?.setLearningLevel(learningLevel);
    }, [learningLevel]);

    useEffect(() => {
      engineRef.current?.setPerformanceProfile(performanceProfile);
    }, [performanceProfile]);

    useEffect(() => {
      engineRef.current?.setHumanVariant(humanVariant);
    }, [humanVariant]);

    useEffect(() => {
      engineRef.current?.setHumanSubSystemFilter(humanSubSystemFilter);
    }, [humanSubSystemFilter]);

    useEffect(() => {
      engineRef.current?.setClippingPlane(clippingAxis, clippingPosition);
    }, [clippingAxis, clippingPosition]);

    return (
      <div className="relative w-full h-full bg-[#0E1620] overflow-hidden">
        <div ref={mountRef} className="anatomia-viewport-ltr w-full h-full" />

        {/* 3D Projected Anatomical Leader Lines & Cards (zero backdrop-filter over WebGL) */}
        {!loading && !errorCode && annotations.length > 0 && (
          <>
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
            >
              {annotations.map((pin) => {
                const ax = pin.anchorX ?? pin.x;
                const ay = pin.anchorY ?? pin.y;
                const stroke = pin.isSelected
                  ? '#2DD4BF'
                  : pin.isRelated
                    ? '#E2B86B'
                    : '#8496AA';
                const dashed = Boolean(pin.offscreen || pin.isClipped);
                return (
                  <g key={`line-${pin.structureId}`}>
                    <line
                      x1={ax}
                      y1={ay}
                      x2={pin.x}
                      y2={pin.y}
                      stroke={stroke}
                      strokeWidth={pin.isSelected ? 1.8 : 1.15}
                      strokeDasharray={dashed ? '4 3' : undefined}
                      strokeOpacity={pin.isSelected ? 0.95 : 0.72}
                    />
                    <circle
                      cx={ax}
                      cy={ay}
                      r={pin.isSelected ? 4 : 2.8}
                      fill={pin.isSelected ? '#2DD4BF' : stroke}
                      stroke="#0E1620"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
            </svg>

            <div className="absolute inset-0 pointer-events-none z-[6] overflow-hidden">
              {annotations.map((pin) => {
                const text = getStructureText(pin.structureId);
                const meta = getStructureById(pin.structureId);
                if (!text || !meta) return null;

                const cardStyle = pin.isSelected
                  ? 'bg-[#2DD4BF] text-[#062825] border-[#2DD4BF] shadow-md ring-2 ring-[#0E1620]/85'
                  : pin.isRelated
                    ? 'bg-[#1D201A]/95 text-[#F5DEB0] border-[#E2B86B]/55 shadow-sm'
                    : 'bg-[#121B25]/95 text-[#F1F5F9] border-[rgba(148,179,204,0.28)] shadow-sm hover:border-[#2DD4BF]/50';

                return (
                  <div
                    key={pin.structureId}
                    style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    <button
                      type="button"
                      dir={dir}
                      onClick={() => onSelectStructure(pin.structureId)}
                      title={`${text.name} — ${meta.scientificName}`}
                      className={`pointer-events-auto px-2.5 py-1 text-[11px] font-semibold rounded-md border max-w-[205px] truncate transition-colors cursor-pointer ${cardStyle} ${
                        pin.offscreen || pin.isClipped ? 'opacity-95 border-dashed' : ''
                      }`}
                    >
                      {text.name}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Persistent Selected Structure Readout Badge (never disappears when zoomed, rotated, or clipped) */}
        {!loading &&
          !errorCode &&
          showSelectedBadge &&
          selectedStructureId &&
          (() => {
            const selMeta = getStructureById(selectedStructureId);
            const selText = getStructureText(selectedStructureId);
            if (!selMeta || !selText) return null;
            return (
              <div
                dir={dir}
                className="absolute top-3 start-3 z-[8] max-w-[44%] pointer-events-none"
              >
                <div className="px-3 py-1.5 rounded-lg bg-[#121B25]/95 border border-[#2DD4BF]/35 shadow-sm flex flex-col">
                  <span className="text-xs font-semibold text-[#F1F5F9] truncate">
                    {selText.name}
                  </span>
                  <span
                    dir="ltr"
                    className="text-[10px] italic text-[#8496AA] truncate text-start"
                  >
                    {selMeta.scientificName}
                  </span>
                </div>
              </div>
            );
          })()}

        {loading && !errorCode && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0E1620]/90 z-10 pointer-events-none">
            <div className="px-5 py-3 rounded-xl bg-[#121B25] border border-[rgba(148,179,204,0.2)] text-sm font-medium text-[#BCCAD8] shadow-sm">
              {t('explorer.loading')}
            </div>
          </div>
        )}

        {errorCode && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0E1620] z-20 p-6">
            <div className="max-w-md p-6 rounded-xl bg-[#121B25] border border-[rgba(148,179,204,0.2)] text-center">
              <p className="text-sm font-medium text-[#F1F5F9]">{t('explorer.webglError')}</p>
            </div>
          </div>
        )}
      </div>
    );
  },
);
