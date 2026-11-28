import { Camera, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage } from '../types/sale';

interface SlipModalProps {
  isOpen: boolean;
  language: AppLanguage;
  onClose: () => void;
}

export function SlipModal({ isOpen, language, onClose }: SlipModalProps) {
  if (!isOpen) return null;
  const t = TRANSLATIONS[language];

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="absolute inset-0 z-40 bg-stone-950/55 backdrop-blur-[2px] flex items-end justify-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-3xl bg-cream-50 border-t-2 border-amber-300/60 p-5 pb-6 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-harvest-700 text-white flex items-center justify-center shrink-0">
              <Camera className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-stone-900">
                {t.modals.slipTitle}
              </h2>
              <p className="text-xs font-bold text-amberwarm-700 mt-0.5">
                {t.salesTab.slipBtnTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeBtn}
            className="min-w-[48px] min-h-[48px] rounded-2xl bg-stone-200/80 text-stone-800 flex items-center justify-center active:scale-95 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4">
          <p className="text-base font-semibold text-stone-800 leading-relaxed">
            {t.modals.slipDesc}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[56px] rounded-2xl bg-harvest-700 text-white text-base font-extrabold shadow active:scale-[0.98] transition"
        >
          {t.modals.closeBtn}
        </button>
      </div>
    </div>
  );
}
