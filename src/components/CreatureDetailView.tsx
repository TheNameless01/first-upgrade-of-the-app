import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Compass } from 'lucide-react';
import { ASSET_MANIFEST } from '../anatomy/manifest';
import { getStructuresForLevel } from '../anatomy/structures';
import { getCreatureById } from '../creatures/registry';
import { getJourneysForSpecies } from '../education/journeys';
import { useI18n } from '../i18n/I18nProvider';
import type { ExplorationMode } from '../types/anatomy';

interface CreatureDetailViewProps {
  speciesId: string;
  completedJourneys?: string[];
  onBack: () => void;
  onOpenExplorer: (speciesId: string, mode: ExplorationMode) => void;
  onStartJourney?: (journeyId: string) => void;
}

export const CreatureDetailView: React.FC<CreatureDetailViewProps> = ({
  speciesId,
  completedJourneys = [],
  onBack,
  onOpenExplorer,
  onStartJourney,
}) => {
  const { t, dir, language, ensureSpeciesAnatomy, getCreatureText } = useI18n();
  useEffect(() => {
    void ensureSpeciesAnatomy(speciesId, language);
  }, [speciesId, language, ensureSpeciesAnatomy]);

  const creature = getCreatureById(speciesId);
  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const ForwardArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  if (!creature) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 py-10">
        <button
          type="button"
          onClick={onBack}
          className="atlas-btn-ghost px-3 py-2 text-sm text-[#2DD4BF]"
        >
          <BackArrow className="w-4 h-4" />
          <span>{t('actions.backToLibrary')}</span>
        </button>
      </div>
    );
  }

  const text = getCreatureText(creature.id);
  const beginnerCount = getStructuresForLevel(creature.id, 'beginner').length;
  const intermediateCount = getStructuresForLevel(creature.id, 'intermediate').length;
  const advancedCount = getStructuresForLevel(creature.id, 'advanced').length;
  const assets = ASSET_MANIFEST.filter((a) => creature.assetIds.includes(a.assetId));
  const isAvailable = creature.availability === 'available';
  const speciesJourneys = getJourneysForSpecies(creature.id);

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="atlas-btn-ghost px-2 py-1.5 text-sm"
      >
        <BackArrow className="w-4 h-4" />
        <span>{t('actions.backToLibrary')}</span>
      </button>

      {/* Specimen Hero Card */}
      <div className="atlas-surface overflow-hidden grid md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 relative bg-[#0E1620] min-h-[260px] flex items-center justify-center">
          {creature.plateImage ? (
            <img
              src={creature.plateImage}
              alt={text.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-90"
            />
          ) : (
            <div className="p-8 text-center">
              <p className="text-lg font-semibold text-[#F1F5F9]">{text.name}</p>
              <p className="text-sm italic text-[#8496AA]">{creature.scientificName}</p>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#121B25] via-transparent to-transparent md:bg-gradient-to-e"
          />
        </div>

        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs text-[#8496AA] flex flex-wrap items-center gap-2">
              <span>{t(`categories.${creature.category}`)}</span>
              <span aria-hidden="true">·</span>
              <span className={isAvailable ? 'text-[#2DD4BF] font-medium' : 'text-[#F5B951] font-medium'}>
                {t(`availability.${creature.availability}`)}
              </span>
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F5F9]">
                {text.name}
              </h1>
              <p className="text-sm italic text-[#8496AA] mt-1" dir="ltr">
                {creature.scientificName}
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#BCCAD8] leading-relaxed">
              {text.description}
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[rgba(148,179,204,0.12)] text-xs">
              <div className="space-y-1">
                <p className="font-medium text-[#8496AA]">{t('detail.availableSystems')}</p>
                <p className="text-[#F1F5F9]">
                  {creature.availableSystems.map((s) => t(`systems.${s}`)).join(' · ')}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-[#8496AA]">{t('detail.supportedLevels')}</p>
                <p className="text-[#F1F5F9] tabular-nums">
                  {t('levels.beginner')} ({beginnerCount}) · {t('levels.intermediate')} ({intermediateCount}) · {t('levels.advanced')} ({advancedCount})
                </p>
              </div>
            </div>
          </div>

          {isAvailable && (
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onOpenExplorer(creature.id, 'guided')}
                className="atlas-btn-primary px-4 py-2 text-xs"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{t('modes.guided')}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExplorer(creature.id, 'layers')}
                className="atlas-btn-secondary px-4 py-2 text-xs"
              >
                {t('modes.layers')}
              </button>
              <button
                type="button"
                onClick={() => onOpenExplorer(creature.id, 'dissection')}
                className="atlas-btn-secondary px-4 py-2 text-xs"
              >
                {t('modes.dissection')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Species Guided Journeys */}
      {speciesJourneys.length > 0 && onStartJourney && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">
            {t('journeys.sectionTitle')}
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {speciesJourneys.map((j) => {
              const done = completedJourneys.includes(j.id);
              return (
                <article
                  key={j.id}
                  className="atlas-card-interactive p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#E2B86B] font-medium inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>
                          {j.steps.length} {t('journeys.stepsLabel')} · {j.estimatedMinutes}{' '}
                          {t('journeys.minutesLabel')}
                        </span>
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-[#34D399] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t('learn.completed')}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#F1F5F9]">
                      {j.title[language]}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#BCCAD8] leading-relaxed">
                      {j.subtitle[language]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartJourney(j.id)}
                    className="atlas-btn-secondary px-3.5 py-2 text-xs self-start"
                  >
                    <span>{done ? t('actions.replayJourney') : t('actions.startJourney')}</span>
                    <ForwardArrow className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Provenance & License Table */}
      <section className="atlas-surface p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
            {t('detail.provenanceTitle')}
          </h2>
          <span className="text-xs text-[#8496AA] font-mono-tabular">
            {advancedCount} {t('explorer.structureCount')}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-[rgba(148,179,204,0.14)] text-[#8496AA]">
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colAssetId')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colFormat')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colLicense')}</th>
                <th className="py-2.5 pe-4 text-start font-medium">{t('settings.colAccuracy')}</th>
                <th className="py-2.5 text-start font-medium">{t('settings.colStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(148,179,204,0.08)]">
              {assets.map((asset) => (
                <tr key={asset.assetId} className="text-[#BCCAD8]">
                  <td className="py-3 pe-4 font-mono-tabular font-medium text-[#F1F5F9]">
                    {asset.assetId}
                  </td>
                  <td className="py-3 pe-4 font-mono-tabular">{asset.format}</td>
                  <td className="py-3 pe-4">{asset.license}</td>
                  <td className="py-3 pe-4">{t(`accuracy.${asset.anatomicalAccuracy}`)}</td>
                  <td className="py-3 text-[#8496AA]">{asset.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
