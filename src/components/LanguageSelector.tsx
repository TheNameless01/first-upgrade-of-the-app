import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import type { LanguageCode } from '../types/anatomy';

interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  shortCode: string;
  dir: 'ltr' | 'rtl';
  scriptNote: string;
}

const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', shortCode: 'EN', dir: 'ltr', scriptNote: 'LTR' },
  { code: 'fr', nativeLabel: 'Français', shortCode: 'FR', dir: 'ltr', scriptNote: 'LTR' },
  { code: 'ar', nativeLabel: 'العربية', shortCode: 'AR', dir: 'rtl', scriptNote: 'RTL' },
] as const;

interface LanguageSelectorProps {
  variant?: 'header' | 'settings';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ variant = 'header' }) => {
  const { t, language, setLanguage, isSwitchingLanguage } = useI18n();
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(() =>
    Math.max(0, LANGUAGE_OPTIONS.findIndex((opt) => opt.code === language)),
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listboxId = useId();
  const labelId = useId();

  const currentOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const selectLanguage = useCallback(
    (code: LanguageCode, returnFocus = false) => {
      closeMenu(returnFocus);
      if (code !== language) {
        setLanguage(code);
      }
    },
    [closeMenu, language, setLanguage],
  );

  // Sync highlighted option whenever menu opens or active language changes
  useEffect(() => {
    if (open) {
      const idx = Math.max(0, LANGUAGE_OPTIONS.findIndex((opt) => opt.code === language));
      setFocusedIndex(idx);
      requestAnimationFrame(() => optionRefs.current[idx]?.focus());
    }
  }, [open, language]);

  // Dismiss on outside click / pointer interaction (keeps 3D canvas safe)
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        closeMenu(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, closeMenu]);

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpen((prev) => !prev);
    }
  };

  const handleOptionKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = LANGUAGE_OPTIONS.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (index + 1) % count;
      setFocusedIndex(next);
      optionRefs.current[next]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (index - 1 + count) % count;
      setFocusedIndex(next);
      optionRefs.current[next]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      setFocusedIndex(0);
      optionRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      setFocusedIndex(count - 1);
      optionRefs.current[count - 1]?.focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectLanguage(LANGUAGE_OPTIONS[index].code, true);
    } else if (event.key === 'Tab') {
      closeMenu(false);
    }
  };

  if (variant === 'settings') {
    return (
      <div
        role="radiogroup"
        aria-label={t('languages.label')}
        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
      >
        {LANGUAGE_OPTIONS.map((opt) => {
          const isSelected = language === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isSwitchingLanguage}
              onClick={() => selectLanguage(opt.code, false)}
              className={`group flex items-center justify-between gap-3 min-h-[48px] px-4 py-2.5 rounded-xl border text-start transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-1 focus-visible:ring-offset-[#121B25] ${
                isSelected
                  ? 'bg-[rgba(45,212,191,0.12)] border-[rgba(45,212,191,0.45)] text-[#F1F5F9]'
                  : 'bg-[#0E151E] border-[rgba(148,179,204,0.16)] text-[#BCCAD8] hover:bg-[#17222F] hover:border-[rgba(148,179,204,0.3)] hover:text-[#F1F5F9]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  lang={opt.code}
                  dir={opt.dir}
                  className={`text-sm leading-none truncate ${
                    opt.code === 'ar' ? 'font-arabic-label' : ''
                  } ${isSelected ? 'font-semibold text-[#F1F5F9]' : 'font-medium text-[#BCCAD8]'}`}
                >
                  {opt.nativeLabel}
                </span>
                <span className="text-[11px] font-mono-tabular text-[#8496AA] uppercase shrink-0">
                  {opt.shortCode}
                </span>
              </span>
              <span
                className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0 transition-opacity duration-150 ${
                  isSelected
                    ? 'bg-[#2DD4BF] text-[#062825] opacity-100'
                    : 'bg-transparent text-transparent opacity-0 group-hover:opacity-40 group-hover:border group-hover:border-[#8496AA]'
                }`}
                aria-hidden="true"
              >
                <Check className="w-3 h-3 stroke-[2.5]" />
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={`${t('languages.label')}: ${currentOption.nativeLabel}`}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex items-center gap-1 sm:gap-2 h-9 px-2 sm:px-3 rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0B1117] ${
          open
            ? 'bg-[#1E2C3C] border-[rgba(148,179,204,0.34)] text-[#F1F5F9]'
            : 'bg-[#121B25] border-[rgba(148,179,204,0.18)] text-[#BCCAD8] hover:bg-[#17222F] hover:border-[rgba(148,179,204,0.30)] hover:text-[#F1F5F9]'
        } ${isSwitchingLanguage ? 'opacity-70' : 'opacity-100'}`}
      >
        <Globe className="w-3.5 h-3.5 text-[#8496AA] shrink-0" aria-hidden="true" />
        <span className="sm:hidden font-mono-tabular text-[11px] leading-none">
          {currentOption.shortCode}
        </span>
        <span
          lang={currentOption.code}
          dir={currentOption.dir}
          className={`hidden sm:inline leading-none ${currentOption.code === 'ar' ? 'font-arabic-label' : ''}`}
        >
          {currentOption.nativeLabel}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#8496AA] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#F1F5F9]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          aria-activedescendant={`${listboxId}-${LANGUAGE_OPTIONS[focusedIndex].code}`}
          className="anatomia-lang-popover absolute end-0 top-full mt-2 z-50 w-[min(14rem,calc(100vw-2rem))] rounded-xl bg-[#17222F] border border-[rgba(148,179,204,0.22)] p-1.5 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]"
        >
          <div
            id={labelId}
            className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium text-[#8496AA] select-none"
          >
            {t('languages.label')}
          </div>
          <div className="space-y-0.5">
            {LANGUAGE_OPTIONS.map((opt, index) => {
              const isSelected = language === opt.code;
              return (
                <button
                  key={opt.code}
                  id={`${listboxId}-${opt.code}`}
                  ref={(el) => {
                    optionRefs.current[index] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={focusedIndex === index ? 0 : -1}
                  onClick={() => selectLanguage(opt.code, true)}
                  onKeyDown={(e) => handleOptionKeyDown(e, index)}
                  onMouseEnter={() => setFocusedIndex(index)}
                  className={`w-full flex items-center justify-between gap-3 min-h-[44px] sm:min-h-[40px] px-2.5 py-2 rounded-lg text-start transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-inset ${
                    isSelected
                      ? 'bg-[rgba(45,212,191,0.12)] text-[#F1F5F9]'
                      : 'text-[#BCCAD8] hover:bg-[#1E2C3C] hover:text-[#F1F5F9] focus:bg-[#1E2C3C]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      lang={opt.code}
                      dir={opt.dir}
                      className={`text-sm leading-tight truncate ${
                        opt.code === 'ar' ? 'font-arabic-label' : ''
                      } ${isSelected ? 'font-semibold' : 'font-medium'}`}
                    >
                      {opt.nativeLabel}
                    </span>
                    <span className="text-[11px] font-mono-tabular text-[#8496AA] uppercase shrink-0">
                      {opt.shortCode}
                    </span>
                  </span>
                  {isSelected ? (
                    <Check
                      className="w-4 h-4 text-[#2DD4BF] shrink-0 stroke-[2.25]"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
