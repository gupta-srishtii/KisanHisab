import { Check, Volume2, X } from 'lucide-react';
import {
  getLanguageMeta,
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
} from '../i18n/translations';
import type { AppLanguage } from '../types/sale';
import { speakText } from '../utils/speech';

interface LanguagePickerModalProps {
  isOpen: boolean;
  language: AppLanguage;
  onSelectLanguage: (lang: AppLanguage) => void;
  onClose: () => void;
}

export function LanguagePickerModal({
  isOpen,
  language,
  onSelectLanguage,
  onClose,
}: LanguagePickerModalProps) {
  if (!isOpen) return null;
  const t = TRANSLATIONS[language];

  const handlePick = (lang: AppLanguage) => {
    const meta = getLanguageMeta(lang);
    const hiMeta = getLanguageMeta('hi');
    const enMeta = getLanguageMeta('en');
    onSelectLanguage(lang);
    speakText({
      text: meta.welcomeSpeech,
      language: lang,
      hindiFallbackText: hiMeta.welcomeSpeech,
      englishFallbackText: enMeta.welcomeSpeech,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-950/60 dark:bg-black/75 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-lg max-h-[88dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl bg-cream-50 dark:bg-forest-850 border-t-2 md:border-2 border-amber-300/70 dark:border-forest-700 p-5 pb-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 flex items-center justify-center">
              <Volume2 className="w-5 h-5" strokeWidth={2.5} />
            </span>
            <h2 className="text-xl font-extrabold text-stone-900 dark:text-forest-50">
              {t.modals.chooseLanguageHeading}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeBtn}
            className="min-w-[48px] min-h-[48px] rounded-2xl bg-stone-200/80 dark:bg-forest-800 text-stone-800 dark:text-forest-50 flex items-center justify-center active:scale-95 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {LANGUAGE_OPTIONS.map((option) => {
            const active = language === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handlePick(option.id)}
                className={`min-h-[64px] rounded-2xl px-4 border-2 flex items-center justify-between transition active:scale-[0.97] ${active
                  ? 'bg-harvest-700 dark:bg-harvest-600 text-white border-harvest-700 dark:border-emerald-500 shadow-md'
                  : 'bg-white dark:bg-forest-800 text-stone-900 dark:text-forest-50 border-stone-200 dark:border-forest-700 hover:border-harvest-600/40'
                  }`}
              >
                <span className="text-lg font-extrabold">{option.nativeName}</span>
                {active && <Check className="w-5 h-5 shrink-0" strokeWidth={2.8} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
