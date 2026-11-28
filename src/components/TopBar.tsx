import { ChevronDown, Globe } from 'lucide-react';
import { getLanguageMeta } from '../i18n/translations';
import type { AppLanguage } from '../types/sale';
import { BrandMark } from './BrandMark';

interface TopBarProps {
  language: AppLanguage;
  onOpenLanguagePicker: () => void;
}

export function TopBar({ language, onOpenLanguagePicker }: TopBarProps) {
  const meta = getLanguageMeta(language);

  return (
    <header className="sticky top-0 z-30 bg-cream-50/95 dark:bg-forest-900/95 backdrop-blur-md border-b border-stone-200/80 dark:border-forest-700 px-4 py-2.5 transition-colors">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark size={38} className="shrink-0" />
          <span className="text-lg font-extrabold tracking-tight text-harvest-800 dark:text-forest-50 truncate">
            KisanHisab
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenLanguagePicker}
          aria-label="Choose language"
          className="min-h-[48px] px-3.5 rounded-2xl bg-cream-200/80 dark:bg-forest-800 hover:bg-cream-200 dark:hover:bg-forest-700 border border-stone-300/70 dark:border-forest-700 text-stone-900 dark:text-forest-50 flex items-center gap-1.5 text-sm font-extrabold active:scale-95 transition shrink-0"
        >
          <Globe className="w-4 h-4 text-harvest-700 dark:text-emerald-400 shrink-0" strokeWidth={2.4} />
          <span>{meta.shortLabel}</span>
          <ChevronDown className="w-4 h-4 text-stone-600 dark:text-forest-200 shrink-0" />
        </button>
      </div>
    </header>
  );
}
