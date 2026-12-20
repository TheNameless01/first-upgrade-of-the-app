import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { getStructuresForLevel } from '../anatomy/structures';
import { CREATURES } from '../creatures/registry';
import { getJourneysForSpecies } from '../education/journeys';
import { normalizeSearchText, useI18n } from '../i18n/I18nProvider';
import type { AnimalCategory, UserProgress } from '../types/anatomy';

interface LibraryViewProps {
  progress?: UserProgress;
  onSelectDetail: (speciesId: string) => void;
  onOpenExplorer: (speciesId: string) => void;
  onStartJourney?: (journeyId: string) => void;
}

const SYSTEM_DOT_COLOR: Record<string, string> = {
  skeleton: 'var(--sys-skeleton)',
  muscles: 'var(--sys-muscles)',
  organs: 'var(--sys-organs)',
  skin: 'var(--sys-skin)',
};

export const LibraryView: React.FC<LibraryViewProps> = ({
  progress,
  onSelectDetail,
  onOpenExplorer,
  onStartJourney,
}) => {
  const { t, dir, getCreatureText } = useI18n();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const [category, setCategory] = useState<'all' | AnimalCategory>('all');
  const [query, setQuery] = useState('');

  const categories: ('all' | AnimalCategory)[] = [
    'all',
    'humans',
    'mammals',
    'fish',
    'amphibians',
  ];

  const normalizedQuery = normalizeSearchText(query);

  const filtered = CREATURES.filter((c) => {
    if (category !== 'all' && c.category !== category) return false;
    if (!normalizedQuery) return true;
    const text = getCreatureText(c.id);
    const haystack = normalizeSearchText(`${text.name} ${c.scientificName} ${c.category}`);
    return haystack.includes(normalizedQuery);
  });

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F5F9]">
          {t('library.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#BCCAD8] max-w-2xl">
          {t('library.subtitle')}
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="atlas-segmented flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              data-active={category === cat}
              onClick={() => setCategory(cat)}
              className="atlas-segmented-item"
            >
              {t(`categories.${cat}`)}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#8496AA] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('library.searchPlaceholder')}
            className="atlas-input w-full ps-10 pe-3.5 py-2 text-sm"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="atlas-surface p-12 text-center text-sm text-[#8496AA]">
          {t('library.empty')}
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {filtered.map((creature) => {
            const text = getCreatureText(creature.id);
            const isAvailable = creature.availability === 'available';
            const structCount = getStructuresForLevel(creature.id, 'advanced').length;
            const explored = progress?.exploredStructures[creature.id]?.length ?? 0;
            const pct = structCount > 0 ? Math.min(100, Math.round((explored / structCount) * 100)) : 0;
            const journeys = getJourneysForSpecies(creature.id);
            const firstJourney = journeys[0];

            return (
              <article
                key={creature.id}
                className="atlas-card-interactive overflow-hidden grid sm:grid-cols-5 items-stretch"
              >
                <div className="sm:col-span-2 relative bg-[#0E1620] min-h-[190px] flex items-center justify-center">
                  {creature.plateImage ? (
                    <img
                      src={creature.plateImage}
                      alt={text.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85"
                    />
                  ) : (
                    <div className="p-6 text-center space-y-1">
                      <p className="text-sm font-semibold text-[#F1F5F9]">{text.name}</p>
                      <p className="text-xs italic text-[#8496AA]">{creature.scientificName}</p>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#121B25] via-transparent to-transparent sm:bg-gradient-to-e"
                  />
                </div>

                <div className="sm:col-span-3 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="text-xs text-[#8496AA] flex flex-wrap items-center gap-2">
                      <span>{t(`categories.${creature.category}`)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {structCount} {t('explorer.structureCount')}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">
                        {text.name}
                      </h2>
                      <p className="text-xs italic text-[#8496AA]" dir="ltr">
                        {creature.scientificName}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#BCCAD8] leading-relaxed line-clamp-2">
                      {text.description}
                    </p>

                    {/* System legend */}
                    {isAvailable && (
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#8496AA]">
                        {creature.availableSystems.map((sys) => (
                          <span key={sys} className="inline-flex items-center gap-1.5">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: SYSTEM_DOT_COLOR[sys] }}
                              aria-hidden="true"
                            />
                            <span>{t(`systems.${sys}`)}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[rgba(148,179,204,0.1)]">
                    {isAvailable && (
                      <div className="flex items-center gap-3">
                        <div className="atlas-progress-track flex-1 h-1">
                          <div className="atlas-progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[11px] font-mono-tabular text-[#8496AA]">
                          {pct}%
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {isAvailable && (
                        <button
                          type="button"
                          onClick={() => onOpenExplorer(creature.id)}
                          className="atlas-btn-primary px-3.5 py-2 text-xs"
                        >
                          <span>{t('actions.explore3d')}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {firstJourney && onStartJourney && (
                        <button
                          type="button"
                          onClick={() => onStartJourney(firstJourney.id)}
                          className="atlas-btn-secondary px-3 py-2 text-xs"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#E2B86B]" />
                          <span>{t('actions.startJourney')}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectDetail(creature.id)}
                        className="atlas-btn-ghost px-3 py-2 text-xs"
                      >
                        {t('actions.viewDetails')}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
