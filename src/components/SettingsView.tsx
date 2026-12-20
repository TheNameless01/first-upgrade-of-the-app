import React, { useEffect, useState } from 'react';
import { CheckCircle2, Music, Pause, Play, ShieldAlert, Volume2, VolumeX } from 'lucide-react';
import { ASSET_MANIFEST } from '../anatomy/manifest';
import { useMusic } from '../audio/MusicProvider';
import { MUSICAL_MODE_ORDER } from '../audio/trackRegistry';
import { useI18n } from '../i18n/I18nProvider';
import { validateAnatomyContent } from '../services/contentValidator';
import { LanguageSelector } from './LanguageSelector';
import type { PerformanceProfile } from '../services/performanceProfile';
import type { LearningLevel, QualityLevel, ValidationReport } from '../types/anatomy';

interface SettingsViewProps {
  learningLevel: LearningLevel;
  quality: QualityLevel;
  performanceProfile?: PerformanceProfile;
  ambientEnabled?: boolean;
  onChangeLevel: (level: LearningLevel) => void;
  onChangeQuality: (quality: QualityLevel) => void;
  onChangePerformanceProfile?: (profile: PerformanceProfile) => void;
  onChangeAmbientEnabled?: (enabled: boolean) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  learningLevel,
  quality,
  performanceProfile = 'balanced',
  ambientEnabled = true,
  onChangeLevel,
  onChangeQuality,
  onChangePerformanceProfile,
  onChangeAmbientEnabled,
}) => {
  const { t } = useI18n();
  const {
    snapshot: music,
    enable: enableMusic,
    disable: disableMusic,
    togglePlayPause,
    setVolume,
    toggleMute,
    setControlMode,
    selectMode,
  } = useMusic();
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [validating, setValidating] = useState(false);

  const runValidation = async () => {
    setValidating(true);
    try {
      const next = await validateAnatomyContent();
      setReport(next);
    } catch (err) {
      console.warn('Content validation failed (check offline cache):', err);
    } finally {
      setValidating(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    setValidating(true);
    void validateAnatomyContent()
      .then((next) => {
        if (!cancelled) setReport(next);
      })
      .catch((err) => {
        console.warn('Content validation failed (check offline cache):', err);
      })
      .finally(() => {
        if (!cancelled) setValidating(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F5F9]">
        {t('settings.title')}
      </h1>

      {/* Display & Performance Preferences */}
      <section className="atlas-surface p-6 sm:p-7 space-y-6">
        <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
          {t('settings.preferencesTitle')}
        </h2>

        <div className="space-y-2.5 pb-6 border-b border-[rgba(148,179,204,0.12)]">
          <span className="text-xs font-medium text-[#8496AA] block">
            {t('languages.label')}
          </span>
          <LanguageSelector variant="settings" />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-2.5">
            <span className="text-xs font-medium text-[#8496AA] block">
              {t('levels.label')}
            </span>
            <div className="atlas-segmented w-full grid grid-cols-3">
              {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  data-active={learningLevel === lvl}
                  onClick={() => onChangeLevel(lvl)}
                  className="atlas-segmented-item text-center truncate"
                >
                  {t(`levels.${lvl}`)}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#8496AA] leading-relaxed">
              {t(`levels.${learningLevel}Desc`)}
            </p>
          </div>

          <div className="space-y-2.5">
            <span className="text-xs font-medium text-[#8496AA] block">
              {t('quality.label')}
            </span>
            <div className="atlas-segmented w-full grid grid-cols-3">
              {(['low', 'medium', 'high'] as QualityLevel[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  data-active={quality === q}
                  onClick={() => onChangeQuality(q)}
                  className="atlas-segmented-item text-center truncate"
                >
                  {t(`quality.${q}`).split(' (')[0]}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#8496AA] leading-relaxed">
              {t(`quality.${quality}`)}
            </p>
          </div>

          <div className="space-y-2.5">
            <span className="text-xs font-medium text-[#8496AA] block">
              {t('performanceProfile.label')}
            </span>
            <div className="atlas-segmented w-full grid grid-cols-3">
              {(['eco', 'balanced', 'high'] as PerformanceProfile[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  data-active={performanceProfile === p}
                  onClick={() => onChangePerformanceProfile?.(p)}
                  className="atlas-segmented-item text-center truncate"
                >
                  {t(`performanceProfile.${p}`).split(' (')[0]}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#8496AA] leading-relaxed">
              {t(`performanceProfile.${performanceProfile}Desc`)}
            </p>
          </div>
        </div>

        <div className="pt-5 border-t border-[rgba(148,179,204,0.12)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <span className="text-xs font-medium text-[#F1F5F9] block">
              {t('settings.ambientLifeLabel')}
            </span>
            <p className="text-[11px] text-[#8496AA] leading-relaxed">
              {t('settings.ambientLifeDesc')}
            </p>
          </div>
          <div
            className="atlas-segmented shrink-0 grid grid-cols-2 min-w-[176px]"
            role="radiogroup"
            aria-label={t('settings.ambientLifeLabel')}
          >
            <button
              type="button"
              role="radio"
              aria-checked={ambientEnabled}
              data-active={ambientEnabled}
              onClick={() => onChangeAmbientEnabled?.(true)}
              className="atlas-segmented-item text-center"
            >
              {t('settings.ambientLifeOn')}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={!ambientEnabled}
              data-active={!ambientEnabled}
              onClick={() => onChangeAmbientEnabled?.(false)}
              className="atlas-segmented-item text-center"
            >
              {t('settings.ambientLifeOff')}
            </button>
          </div>
        </div>
      </section>

      {/* Soundtrack & Audio Preferences */}
      <section className="atlas-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Music className="w-4 h-4 text-[#2DD4BF] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
              {t('music.soundtrack')}
            </h2>
          </div>
          {!music.enabled ? (
            <button
              type="button"
              onClick={() => void enableMusic()}
              className="atlas-btn-primary px-4 py-2 text-xs"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('music.enable')}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void togglePlayPause()}
                className="atlas-btn-secondary px-3.5 py-2 text-xs"
              >
                {!music.userPaused && (music.status === 'playing' || music.status === 'crossfading') ? (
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
                aria-label={music.muted ? t('music.unmute') : t('music.mute')}
                className="atlas-btn-secondary px-3 py-2 text-xs"
              >
                {music.muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#E2B86B]" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{music.muted ? t('music.unmute') : t('music.mute')}</span>
              </button>
              <button
                type="button"
                onClick={disableMusic}
                className="atlas-btn-ghost px-3 py-2 text-xs text-[#8496AA]"
              >
                {t('music.disable')}
              </button>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-2.5">
            <span className="text-xs font-medium text-[#8496AA] block">
              {t('music.controlMode')}
            </span>
            <div className="atlas-segmented w-full grid grid-cols-2">
              <button
                type="button"
                data-active={music.controlMode === 'auto'}
                onClick={() => void setControlMode('auto')}
                className="atlas-segmented-item text-center"
              >
                {t('music.automatic')}
              </button>
              <button
                type="button"
                data-active={music.controlMode === 'manual'}
                onClick={() => void setControlMode('manual')}
                className="atlas-segmented-item text-center"
              >
                {t('music.manual')}
              </button>
            </div>
            <p className="text-[11px] text-[#8496AA] leading-relaxed">
              {music.controlMode === 'auto' ? t('music.autoDesc') : t('music.manualDesc')}
            </p>
          </div>

          <div className="space-y-2.5">
            <span className="text-xs font-medium text-[#8496AA] block">
              {t('music.modesLabel')}
            </span>
            <div
              className="atlas-segmented w-full grid grid-cols-3"
              role="radiogroup"
              aria-label={t('music.modesLabel')}
            >
              {MUSICAL_MODE_ORDER.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={music.activeMode === mode}
                  data-active={music.activeMode === mode}
                  onClick={() => void selectMode(mode)}
                  className="atlas-segmented-item text-center truncate"
                >
                  {t(
                    mode === 'quiet-focus'
                      ? 'music.modes.quietFocus'
                      : mode === 'learning'
                        ? 'music.modes.learning'
                        : 'music.modes.discovery',
                  )}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#8496AA] leading-relaxed">
              {t(
                music.activeMode === 'quiet-focus'
                  ? 'music.tracks.quietFocusDesc'
                  : music.activeMode === 'learning'
                    ? 'music.tracks.learningDesc'
                    : 'music.tracks.discoveryDesc',
              )}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#8496AA]">
              <label htmlFor="settings-music-vol" className="font-medium">
                {t('music.volume')}
              </label>
              <span className="font-mono-tabular text-[#BCCAD8]">
                {Math.round(music.volume * 100)}%
              </span>
            </div>
            <input
              id="settings-music-vol"
              type="range"
              min={0}
              max={100}
              value={Math.round(music.volume * 100)}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              className="w-full h-2 rounded-lg appearance-none bg-[#1E2C3C] accent-[#2DD4BF] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
            />
            {(music.status === 'unavailable' || music.status === 'error') && (
              <p className="text-[11px] text-[#E2B86B] leading-relaxed">
                {t('music.status.unavailableDetail')}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Offline Study */}
      <section className="atlas-surface p-6 space-y-2">
        <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
          {t('settings.offlineTitle')}
        </h2>
        <p className="text-sm text-[#BCCAD8] leading-relaxed">{t('settings.offlineDesc')}</p>
      </section>

      {/* Asset Provenance & License Inventory */}
      <section className="atlas-surface p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
          {t('settings.manifestTitle')}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-[rgba(148,179,204,0.14)] text-[#8496AA]">
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colAssetId')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colSpecies')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colFormat')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colLicense')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colAccuracy')}</th>
                <th className="py-2.5 text-start font-medium">{t('settings.colStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(148,179,204,0.08)]">
              {ASSET_MANIFEST.map((asset) => (
                <tr key={asset.assetId} className="text-[#BCCAD8]">
                  <td className="py-3 pe-4 font-mono-tabular font-medium text-[#F1F5F9]">
                    {asset.assetId}
                  </td>
                  <td className="py-3 pe-4">{asset.species}</td>
                  <td className="py-3 pe-4 font-mono-tabular">{asset.format}</td>
                  <td className="py-3 pe-4">{asset.license}</td>
                  <td className="py-3 pe-4">{t(`accuracy.${asset.anatomicalAccuracy}`)}</td>
                  <td className="py-3 font-mono-tabular text-[#8496AA]">
                    {asset.optimizationStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Content Integrity Validator */}
      <section className="atlas-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
              {t('settings.validatorTitle')}
            </h2>
            <p className="text-xs text-[#8496AA]">{t('settings.validatorDesc')}</p>
          </div>
          <button
            type="button"
            disabled={validating}
            onClick={() => void runValidation()}
            className="atlas-btn-primary px-4 py-2 text-xs"
          >
            {validating ? t('explorer.loading') : t('actions.runValidation')}
          </button>
        </div>

        {report ? (
          <>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tabular bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-xl p-3.5 text-[#BCCAD8]">
              <span
                className={`inline-flex items-center gap-1.5 font-semibold ${
                  report.passed ? 'text-[#34D399]' : 'text-[#F07178]'
                }`}
              >
                {report.passed ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
                <span>
                  {report.passed
                    ? t('settings.validation.passed')
                    : t('settings.validation.needsReview')}
                </span>
              </span>
              <span>
                {t('settings.validation.species')} {report.summary.creatures}
              </span>
              <span>
                {t('settings.validation.structures')} {report.summary.structures}
              </span>
              <span>
                {t('settings.validation.sources')} {report.summary.assets}
              </span>
              <span>
                {t('settings.validation.errors')} {report.summary.errors}
              </span>
              <span>
                {t('settings.validation.warnings')} {report.summary.warnings}
              </span>
            </div>

            <div className="space-y-2">
              {report.issues.map((issue, idx) => (
                <div
                  key={`${issue.code}-${idx}`}
                  className="flex items-start gap-2.5 text-xs p-2.5 rounded-lg border border-[rgba(148,179,204,0.1)] bg-[#0E151E]"
                >
                  <ShieldAlert
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      issue.severity === 'error'
                        ? 'text-[#F07178]'
                        : issue.severity === 'warning'
                          ? 'text-[#F5B951]'
                          : 'text-[#8496AA]'
                    }`}
                  />
                  <div>
                    <span className="font-mono-tabular font-semibold text-[#F1F5F9]">
                      [{issue.code}]
                    </span>{' '}
                    <span className="text-[#BCCAD8]">{issue.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-xs text-[#8496AA] bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-xl p-3.5">
            {t('explorer.loading')}
          </div>
        )}
      </section>
    </div>
  );
};
