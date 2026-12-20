import React from 'react';
import { Settings } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { LanguageSelector } from './LanguageSelector';
import { MusicController } from './MusicController';

export type AppSection =
  | 'home'
  | 'library'
  | 'detail'
  | 'explorer'
  | 'learn'
  | 'quizzes'
  | 'progress'
  | 'settings';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ activeSection, onNavigate }) => {
  const { t } = useI18n();

  // Keep 5 focused top-level nav links for clean desktop rhythm (Settings sits as an icon affordance)
  const navItems: { id: AppSection; label: string }[] = [
    { id: 'home', label: t('nav.home') },
    { id: 'library', label: t('nav.library') },
    { id: 'learn', label: t('nav.learn') },
    { id: 'quizzes', label: t('nav.quizzes') },
    { id: 'progress', label: t('nav.progress') },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#0B1117]/92 backdrop-blur-md border-b border-[rgba(148,179,204,0.12)]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-6 lg:gap-8">
        {/* Zone 1: Single-line display wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-[15px] sm:text-lg font-bold tracking-tight text-[#F1F5F9] whitespace-nowrap min-w-0 truncate hover:text-[#2DD4BF] transition-colors cursor-pointer"
        >
          {t('app.brand')}
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#8496AA]"
        >
          {navItems.map((item) => {
            const isActive =
              activeSection === item.id ||
              (item.id === 'library' && activeSection === 'detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-[#F1F5F9]' : 'hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#2DD4BF]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact utility & primary action */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <MusicController />
          <LanguageSelector variant="header" />
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label={t('nav.settings')}
            title={t('nav.settings')}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              activeSection === 'settings'
                ? 'bg-[rgba(45,212,191,0.12)] border-[rgba(45,212,191,0.4)] text-[#2DD4BF]'
                : 'bg-[#121B25] border-[rgba(148,179,204,0.16)] text-[#8496AA] hover:text-[#F1F5F9] hover:bg-[#17222F] hover:border-[rgba(148,179,204,0.3)]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            title={t('actions.openExplorer')}
            className="atlas-btn-primary px-2.5 sm:px-4 h-9 text-xs shrink-0"
          >
            <span className="max-w-[96px] sm:max-w-none truncate">{t('actions.openExplorer')}</span>
          </button>
        </div>
      </div>

      {/* Mobile secondary nav row (compact, total sticky height < 15% of mobile viewport) */}
      <nav
        aria-label="Mobile"
        className="lg:hidden flex items-center gap-4 px-4 h-10 border-t border-[rgba(148,179,204,0.08)] overflow-x-auto text-xs font-medium text-[#8496AA]"
      >
        {navItems.map((item) => {
          const isActive =
            activeSection === item.id ||
            (item.id === 'library' && activeSection === 'detail');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'text-[#2DD4BF] border-[#2DD4BF] font-semibold'
                  : 'border-transparent hover:text-[#F1F5F9]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
