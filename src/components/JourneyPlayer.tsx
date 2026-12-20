import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  HelpCircle,
  Sparkles,
  X,
} from 'lucide-react';
import type { GuidedJourney } from '../education/journeys';
import { useI18n } from '../i18n/I18nProvider';
import type { LearningLevel } from '../types/anatomy';

interface JourneyPlayerProps {
  journey: GuidedJourney;
  isAlreadyCompleted: boolean;
  initialStepIndex?: number;
  onClose: () => void;
  onInspectStructure: (speciesId: string, structureId: string, level: LearningLevel) => void;
  onComplete: (journeyId: string, speciesId: string) => void;
}

const SYSTEM_COLORS: Record<string, string> = {
  skeleton: 'var(--sys-skeleton)',
  muscles: 'var(--sys-muscles)',
  organs: 'var(--sys-organs)',
  skin: 'var(--sys-skin)',
};

export const JourneyPlayer: React.FC<JourneyPlayerProps> = ({
  journey,
  isAlreadyCompleted,
  initialStepIndex = 0,
  onClose,
  onInspectStructure,
  onComplete,
}) => {
  const { t, language, dir, getCreatureText } = useI18n();
  const [stepIndex, setStepIndex] = useState(
    Math.min(Math.max(0, initialStepIndex), journey.steps.length - 1),
  );
  const [finished, setFinished] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const PrevIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const NextIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const step = journey.steps[stepIndex];
  const progressPct = finished
    ? 100
    : Math.round(((stepIndex + 1) / journey.steps.length) * 100);
  const isLastStep = stepIndex === journey.steps.length - 1;

  useEffect(() => {
    setSelectedOption(null);
    setChecked(false);
  }, [stepIndex, journey.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleNext = () => {
    if (isLastStep) {
      setFinished(true);
      onComplete(journey.id, journey.speciesId);
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (finished) {
      setFinished(false);
    } else if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
    }
  };

  const sysColor = step ? SYSTEM_COLORS[step.system] ?? 'var(--accent-primary)' : 'var(--accent-primary)';
  const isCorrectOption =
    step?.check && selectedOption !== null && selectedOption === step.check.correctIndex;

  return (
    <div
      className="atlas-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#05090E]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journey-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="atlas-modal-panel w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#121B25] border border-[rgba(148,179,204,0.22)] rounded-2xl shadow-[0_24px_64px_-16px_rgba(0,0,0,0.7)] overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-[rgba(148,179,204,0.12)]">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#8496AA]">
              <Compass className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" aria-hidden="true" />
              <span className="truncate">{getCreatureText(journey.speciesId).name}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {journey.estimatedMinutes} {t('journeys.minutesLabel')}
              </span>
              {!finished && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-[#2DD4BF] font-medium">
                    {t('journeys.stepLabel')} {stepIndex + 1} {t('journeys.ofLabel')}{' '}
                    {journey.steps.length}
                  </span>
                </>
              )}
            </div>
            <h2
              id="journey-dialog-title"
              className="font-display text-lg sm:text-xl font-semibold text-[#F1F5F9] leading-snug"
            >
              {journey.title[language]}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('actions.close')}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#8496AA] hover:text-[#F1F5F9] hover:bg-[#1E2C3C] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-3">
          <div className="atlas-progress-track">
            <div
              className={finished ? 'atlas-progress-fill-gold' : 'atlas-progress-fill'}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {finished ? (
            <div className="space-y-5 py-3 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[rgba(226,184,107,0.14)] border border-[rgba(226,184,107,0.34)] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6 text-[#E2B86B]" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#E2B86B]">
                  {t('journeys.completedLabel')}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#F1F5F9]">
                  {journey.title[language]}
                </h3>
                {!isAlreadyCompleted && (
                  <p className="text-xs font-mono-tabular text-[#2DD4BF]">
                    {t('journeys.xpEarned')}
                  </p>
                )}
              </div>

              <div className="text-start bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-xl p-5 space-y-2">
                <p className="text-xs font-semibold text-[#E2B86B]">
                  {t('journeys.conclusionLabel')}
                </p>
                <p className="text-sm text-[#BCCAD8] leading-relaxed">
                  {journey.conclusion[language]}
                </p>
              </div>
            </div>
          ) : (
            step && (
              <div key={step.id} className="atlas-view-enter space-y-5">
                {/* Step System & Title */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <span
                      className="inline-block w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: sysColor }}
                      aria-hidden="true"
                    />
                    <span style={{ color: sysColor }}>{t(`systems.${step.system}`)}</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9] [text-wrap:balance]">
                    {step.title[language]}
                  </h3>
                  <p className="text-sm sm:text-base font-medium text-[#E2B86B] leading-relaxed">
                    {step.hook[language]}
                  </p>
                </div>

                {/* Narrative */}
                <p className="text-sm sm:text-[15px] text-[#BCCAD8] leading-relaxed">
                  {step.narrative[language]}
                </p>

                {/* 3D Observation Box */}
                <div className="bg-[#0E151E] border border-[rgba(148,179,204,0.14)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2DD4BF]">
                      <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t('journeys.observeLabel')}</span>
                    </div>
                    <p className="text-xs text-[#BCCAD8] leading-relaxed">
                      {step.observationPrompt[language]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onInspectStructure(
                        journey.speciesId,
                        step.structureId,
                        journey.recommendedLevel,
                      );
                      onClose();
                    }}
                    className="atlas-btn-secondary px-3.5 py-2 text-xs shrink-0"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    <span>{t('actions.inspectIn3d')}</span>
                  </button>
                </div>

                {/* Optional Discovery Check */}
                {step.check && (
                  <div className="bg-[#17222F] border border-[rgba(148,179,204,0.16)] rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E2B86B]">
                      <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t('journeys.checkLabel')}</span>
                    </div>
                    <p className="text-sm font-medium text-[#F1F5F9]">
                      {step.check.question[language]}
                    </p>
                    <div className="grid gap-2">
                      {step.check.options[language].map((opt, idx) => {
                        const isPicked = selectedOption === idx;
                        const isRight = idx === step.check!.correctIndex;
                        let style =
                          'bg-[#121B25] border-[rgba(148,179,204,0.16)] text-[#BCCAD8] hover:border-[rgba(148,179,204,0.34)] hover:text-[#F1F5F9]';
                        if (checked) {
                          if (isRight) {
                            style =
                              'bg-[rgba(52,211,153,0.12)] border-[rgba(52,211,153,0.45)] text-[#F1F5F9]';
                          } else if (isPicked && !isRight) {
                            style =
                              'bg-[rgba(240,113,120,0.12)] border-[rgba(240,113,120,0.45)] text-[#F1F5F9]';
                          }
                        } else if (isPicked) {
                          style =
                            'bg-[rgba(45,212,191,0.12)] border-[rgba(45,212,191,0.45)] text-[#F1F5F9]';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setSelectedOption(idx);
                              setChecked(true);
                            }}
                            className={`w-full text-start px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-between gap-3 ${style}`}
                          >
                            <span>{opt}</span>
                            {checked && isRight && (
                              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {checked && (
                      <p
                        className={`text-xs leading-relaxed ${
                          isCorrectOption ? 'text-[#34D399]' : 'text-[#F5B951]'
                        }`}
                      >
                        {step.check.explanation[language]}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-[rgba(148,179,204,0.12)] bg-[#0E151E]">
          <button
            type="button"
            disabled={!finished && stepIndex === 0}
            onClick={handlePrev}
            className="atlas-btn-ghost px-3 py-2 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <PrevIcon className="w-3.5 h-3.5" />
            <span>{t('actions.previousStep')}</span>
          </button>

          {finished ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setFinished(false);
                  setStepIndex(0);
                }}
                className="atlas-btn-secondary px-3.5 py-2 text-xs"
              >
                {t('actions.replayJourney')}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="atlas-btn-primary px-4 py-2 text-xs"
              >
                {t('actions.close')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="atlas-btn-primary px-4 py-2 text-xs"
            >
              <span>
                {isLastStep ? t('actions.completeJourney') : t('actions.nextStep')}
              </span>
              <NextIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
