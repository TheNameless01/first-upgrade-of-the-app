import React, { useEffect } from 'react';
import { Award, Compass, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';

export interface ToastNotice {
  id: string;
  kind: 'journey' | 'achievement';
  title: string;
  subtitle?: string;
}

interface ProgressionToastProps {
  notice: ToastNotice | null;
  onDismiss: () => void;
}

export const ProgressionToast: React.FC<ProgressionToastProps> = ({ notice, onDismiss }) => {
  const { t } = useI18n();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onDismiss, 4800);
    return () => window.clearTimeout(timer);
  }, [notice, onDismiss]);

  if (!notice) return null;

  const Icon = notice.kind === 'achievement' ? Award : Compass;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 end-5 z-40 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      <div className="atlas-toast-enter bg-[#17222F] border border-[rgba(226,184,107,0.38)] rounded-xl p-4 shadow-[0_18px_44px_-12px_rgba(0,0,0,0.65)] flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-[rgba(226,184,107,0.14)] flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-[#E2B86B]" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0 space-y-0.5">
          <p className="text-[11px] font-semibold text-[#E2B86B]">
            {notice.kind === 'achievement'
              ? t('journeys.toastAchievement')
              : t('journeys.toastCompleted')}
          </p>
          <p className="text-sm font-semibold text-[#F1F5F9] truncate">{notice.title}</p>
          {notice.subtitle && (
            <p className="text-xs text-[#8496AA] leading-snug">{notice.subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('actions.close')}
          className="text-[#8496AA] hover:text-[#F1F5F9] p-1 rounded transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
