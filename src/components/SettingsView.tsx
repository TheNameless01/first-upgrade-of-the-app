import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { ASSET_MANIFEST } from '../anatomy/manifest';
import { useI18n } from '../i18n/I18nProvider';
import { validateAnatomyContent } from '../services/contentValidator';
import type { PerformanceProfile } from '../services/performanceProfile';
import type { LearningLevel, QualityLevel, ValidationReport } from '../types/anatomy';

interface SettingsViewProps {
  learningLevel: LearningLevel;
  quality: QualityLevel;
  performanceProfile?: PerformanceProfile;
  onChangeLevel: (level: LearningLevel) => void;
  onChangeQuality: (quality: QualityLevel) => void;
  onChangePerformanceProfile?: (profile: PerformanceProfile) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  learningLevel,
  quality,
  performanceProfile = 'balanced',
  onChangeLevel,
  onChangeQuality,
  onChangePerformanceProfile,
}) => {
  const { t, language, setLanguage } = useI18n();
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
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{t('settings.title')}</h1>

      {/* Display & Performance Preferences */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-semibold text-slate-900">
          {t('settings.preferencesTitle')}
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 block">
              {t('languages.label')}
            </label>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['fr', 'ar'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t(`languages.${lang}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 block">
              {t('levels.label')}
            </label>
            <select
              value={learningLevel}
              onChange={(e) => onChangeLevel(e.target.value as LearningLevel)}
              className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg"
            >
              <option value="beginner">{t('levels.beginner')}</option>
              <option value="intermediate">{t('levels.intermediate')}</option>
              <option value="advanced">{t('levels.advanced')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 block">
              {t('quality.label')}
            </label>
            <select
              value={quality}
              onChange={(e) => onChangeQuality(e.target.value as QualityLevel)}
              className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg"
            >
              <option value="low">{t('quality.low')}</option>
              <option value="medium">{t('quality.medium')}</option>
              <option value="high">{t('quality.high')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 block">
              {t('performanceProfile.label')}
            </label>
            <select
              value={performanceProfile}
              onChange={(e) =>
                onChangePerformanceProfile?.(e.target.value as PerformanceProfile)
              }
              className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg"
            >
              <option value="eco">{t('performanceProfile.eco')}</option>
              <option value="balanced">{t('performanceProfile.balanced')}</option>
              <option value="high">{t('performanceProfile.high')}</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          {t(`performanceProfile.${performanceProfile}Desc`)}
        </p>
      </section>

      {/* Offline & Tauri Windows Architecture */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">{t('settings.offlineTitle')}</h2>
        <p className="text-sm text-slate-600 leading-relaxed">{t('settings.offlineDesc')}</p>
      </section>

      {/* Asset Provenance & License Inventory */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">{t('settings.manifestTitle')}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colAssetId')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colSpecies')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colFormat')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colLicense')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colAccuracy')}</th>
                <th className="py-2.5 text-start font-medium">{t('settings.colStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ASSET_MANIFEST.map((asset) => (
                <tr key={asset.assetId} className="text-slate-700">
                  <td className="py-3 pe-4 font-mono-tabular font-medium">{asset.assetId}</td>
                  <td className="py-3 pe-4">{asset.species}</td>
                  <td className="py-3 pe-4 font-mono-tabular">{asset.format}</td>
                  <td className="py-3 pe-4">{asset.license}</td>
                  <td className="py-3 pe-4">{t(`accuracy.${asset.anatomicalAccuracy}`)}</td>
                  <td className="py-3 font-mono-tabular">{asset.optimizationStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Content Integrity Validator */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">
              {t('settings.validatorTitle')}
            </h2>
            <p className="text-xs text-slate-600">{t('settings.validatorDesc')}</p>
          </div>
          <button
            type="button"
            disabled={validating}
            onClick={() => void runValidation()}
            className="px-4 py-2 text-xs font-semibold bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white rounded-lg transition-colors cursor-pointer"
          >
            {validating ? t('explorer.loading') : t('actions.runValidation')}
          </button>
        </div>

        {report ? (
          <>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-teal-800">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {report.passed
                    ? language === 'ar'
                      ? 'محتوى متسق'
                      : 'Conforme'
                    : language === 'ar'
                      ? 'يتطلب مراجعة'
                      : 'À vérifier'}
                </span>
              </span>
              <span>
                {language === 'ar' ? 'الأنواع:' : 'Espèces :'} {report.summary.creatures}
              </span>
              <span>
                {language === 'ar' ? 'البنى:' : 'Structures :'} {report.summary.structures}
              </span>
              <span>
                {language === 'ar' ? 'المراجع:' : 'Sources :'} {report.summary.assets}
              </span>
              <span>
                {language === 'ar' ? 'أخطاء:' : 'Erreurs :'} {report.summary.errors}
              </span>
              <span>
                {language === 'ar' ? 'تنبيهات:' : 'Avertissements :'} {report.summary.warnings}
              </span>
            </div>

            <div className="space-y-2">
              {report.issues.map((issue, idx) => (
                <div
                  key={`${issue.code}-${idx}`}
                  className="flex items-start gap-2.5 text-xs p-2.5 rounded-lg border border-slate-100 bg-slate-50"
                >
                  <ShieldAlert
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      issue.severity === 'error'
                        ? 'text-rose-600'
                        : issue.severity === 'warning'
                          ? 'text-amber-600'
                          : 'text-slate-500'
                    }`}
                  />
                  <div>
                    <span className="font-mono-tabular font-semibold text-slate-700">
                      [{issue.code}]
                    </span>{' '}
                    <span className="text-slate-700">{issue.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            {t('explorer.loading')}
          </div>
        )}
      </section>
    </div>
  );
};
