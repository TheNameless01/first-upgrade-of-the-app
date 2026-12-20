import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Music,
  Pause,
  Play,
  Power,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMusic } from '../audio/MusicProvider';
import { getTrackForMode, MUSICAL_MODE_ORDER } from '../audio/trackRegistry';
import type { MusicalMode } from '../audio/types';
import { useI18n } from '../i18n/I18nProvider';

function modeLabelKey(mode: MusicalMode): string {
  if (mode === 'quiet-focus') return 'music.modes.quietFocus';
  if (mode === 'learning') return 'music.modes.learning';
  return 'music.modes.discovery';
}

export const MusicController: React.FC = () => {
  const { t } = useI18n();
  const {
    snapshot,
    enable,
    disable,
    togglePlayPause,
    setVolume,
    toggleMute,
    setControlMode,
    selectMode,
  } = useMusic();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const closePanel = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closePanel(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePanel(true);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closePanel]);

  const isPlaying =
    snapshot.enabled &&
    !snapshot.userPaused &&
    (snapshot.status === 'playing' || snapshot.status === 'crossfading');

  const compactLabel = !snapshot.enabled
    ? t('music.label')
    : snapshot.muted
      ? t('music.muted')
      : snapshot.status === 'unavailable' || snapshot.status === 'error'
        ? t('music.status.unavailable')
        : t(modeLabelKey(snapshot.activeMode));

  const statusLabel = !snapshot.enabled
    ? t('music.status.off')
    : snapshot.muted
      ? t('music.status.muted')
      : snapshot.status === 'loading'
        ? t('music.status.loading')
        : snapshot.status === 'crossfading'
          ? t('music.status.crossfading')
          : snapshot.status === 'unavailable' || snapshot.status === 'error'
            ? t('music.status.unavailable')
            : snapshot.userPaused || snapshot.status === 'paused'
              ? t('music.status.paused')
              : t('music.status.playing');

  const volumePct = Math.round(snapshot.volume * 100);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${t('music.label')}: ${compactLabel}`}
        title={`${t('music.label')}: ${compactLabel}`}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center justify-center gap-2 h-9 px-2.5 sm:px-3 rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0B1117] ${
          open || (snapshot.enabled && !snapshot.muted && isPlaying)
            ? 'bg-[#17222F] border-[rgba(45,212,191,0.36)] text-[#F1F5F9]'
            : 'bg-[#121B25] border-[rgba(148,179,204,0.18)] text-[#BCCAD8] hover:bg-[#17222F] hover:border-[rgba(148,179,204,0.30)] hover:text-[#F1F5F9]'
        }`}
      >
        {snapshot.status === 'loading' ? (
          <Loader2 className="w-3.5 h-3.5 text-[#2DD4BF] animate-spin motion-reduce:animate-none shrink-0" aria-hidden="true" />
        ) : snapshot.enabled && snapshot.muted ? (
          <VolumeX className="w-3.5 h-3.5 text-[#E2B86B] shrink-0" aria-hidden="true" />
        ) : (
          <Music
            className={`w-3.5 h-3.5 shrink-0 ${
              isPlaying ? 'text-[#2DD4BF]' : 'text-[#8496AA]'
            }`}
            aria-hidden="true"
          />
        )}
        <span className="hidden md:inline max-w-[116px] truncate leading-none">
          {compactLabel}
        </span>
        {isPlaying && !snapshot.muted && (
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF] shrink-0"
          />
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={t('music.soundtrack')}
          className="fixed inset-x-3 top-[4.25rem] mx-auto w-auto max-w-[22rem] sm:mx-0 sm:inset-x-auto sm:top-full sm:bottom-auto sm:start-auto sm:end-0 sm:absolute sm:mt-2 sm:w-[21rem] z-50 rounded-xl bg-[#121B25] border border-[rgba(148,179,204,0.22)] p-4 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.72)] space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Music className="w-4 h-4 text-[#2DD4BF] shrink-0" aria-hidden="true" />
              <span className="font-display text-sm font-semibold text-[#F1F5F9] truncate">
                {t('music.soundtrack')}
              </span>
            </div>
            <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded-md bg-[#17222F] border border-[rgba(148,179,204,0.14)] text-[#BCCAD8] shrink-0">
              {statusLabel}
            </span>
          </div>

          {/* Primary Play / Enable & Volume Row */}
          {!snapshot.enabled ? (
            <div className="rounded-lg bg-[#0E151E] border border-[rgba(148,179,204,0.14)] p-3 space-y-2.5">
              <p className="text-xs text-[#BCCAD8] leading-relaxed">
                {t('music.autoDesc')}
              </p>
              <button
                type="button"
                onClick={() => void enable()}
                className="atlas-btn-primary w-full h-9 text-xs"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('music.enable')}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void togglePlayPause()}
                  aria-label={isPlaying ? t('music.pause') : t('music.play')}
                  aria-pressed={isPlaying}
                  className="atlas-btn-secondary flex-1 h-9 px-3 text-xs"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#2DD4BF]" aria-hidden="true" />
                      <span>{t('music.pause')}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#2DD4BF]" aria-hidden="true" />
                      <span>{t('music.play')}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={snapshot.muted ? t('music.unmute') : t('music.mute')}
                  aria-pressed={snapshot.muted}
                  title={snapshot.muted ? t('music.unmute') : t('music.mute')}
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] ${
                    snapshot.muted
                      ? 'bg-[rgba(226,184,107,0.14)] border-[rgba(226,184,107,0.4)] text-[#E2B86B]'
                      : 'bg-[#17222F] border-[rgba(148,179,204,0.16)] text-[#BCCAD8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {snapshot.muted ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={disable}
                  aria-label={t('music.disable')}
                  title={t('music.disable')}
                  className="w-9 h-9 rounded-lg border bg-[#17222F] border-[rgba(148,179,204,0.16)] text-[#8496AA] hover:text-[#F07178] hover:border-[rgba(240,113,120,0.35)] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
                >
                  <Power className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Volume Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#8496AA]">
                  <label htmlFor={`${panelId}-vol`} className="font-medium">
                    {t('music.volume')}
                  </label>
                  <span className="font-mono-tabular text-[#BCCAD8]">{volumePct}%</span>
                </div>
                <input
                  id={`${panelId}-vol`}
                  type="range"
                  min={0}
                  max={100}
                  value={volumePct}
                  aria-label={t('music.volume')}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  className="w-full h-1.5 rounded-lg appearance-none bg-[#1E2C3C] accent-[#2DD4BF] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
                />
              </div>
            </div>
          )}

          {/* Control Mode: Automatic vs Manual */}
          <div className="space-y-2 pt-2 border-t border-[rgba(148,179,204,0.12)]">
            <span className="text-[11px] font-medium text-[#8496AA] block">
              {t('music.controlMode')}
            </span>
            <div className="atlas-segmented w-full grid grid-cols-2">
              <button
                type="button"
                data-active={snapshot.controlMode === 'auto'}
                onClick={() => void setControlMode('auto')}
                className="atlas-segmented-item text-center"
              >
                {t('music.automatic')}
              </button>
              <button
                type="button"
                data-active={snapshot.controlMode === 'manual'}
                onClick={() => void setControlMode('manual')}
                className="atlas-segmented-item text-center"
              >
                {t('music.manual')}
              </button>
            </div>
          </div>

          {/* Musical Mode Selector */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-[#8496AA] block">
              {t('music.modesLabel')}
            </span>
            <div className="space-y-1.5" role="radiogroup" aria-label={t('music.modesLabel')}>
              {MUSICAL_MODE_ORDER.map((mode) => {
                const track = getTrackForMode(mode);
                const selected = snapshot.activeMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => void selectMode(mode)}
                    className={`w-full text-start px-3 py-2 rounded-lg border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] ${
                      selected
                        ? 'bg-[rgba(45,212,191,0.12)] border-[rgba(45,212,191,0.42)] text-[#F1F5F9]'
                        : 'bg-[#0E151E] border-[rgba(148,179,204,0.12)] text-[#BCCAD8] hover:bg-[#17222F] hover:border-[rgba(148,179,204,0.26)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{t(modeLabelKey(mode))}</span>
                      <span className="text-[10px] font-mono-tabular text-[#8496AA]">
                        {t(track.titleKey)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8496AA] mt-0.5 leading-snug">
                      {t(track.subtitleKey)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clear fallback notice when master audio files are pending/unavailable */}
          {(snapshot.status === 'unavailable' || snapshot.status === 'error') && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg bg-[rgba(226,184,107,0.1)] border border-[rgba(226,184,107,0.3)] p-2.5 text-[11px] text-[#E2B86B] leading-relaxed"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t('music.status.unavailableDetail')}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
