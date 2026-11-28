import type { AppLanguage } from '../types/sale';
import { BrandMark } from './BrandMark';

interface TopBarProps {
  language: AppLanguage;
  onSelectLanguage: (lang: AppLanguage) => void;
}

const LANGUAGE_PILLS: Array<{ id: AppLanguage; label: string }> = [
  { id: 'hi', label: 'हिन्दी' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'en', label: 'EN' },
];

export function TopBar({ language, onSelectLanguage }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-cream-50/95 backdrop-blur-md border-b border-stone-200/80 px-3.5 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BrandMark size={38} className="shrink-0" />
          <div className="min-w-0">
            <span className="block text-lg font-extrabold tracking-tight text-harvest-800 leading-tight truncate">
              KisanHisab
            </span>
          </div>
        </div>

        <nav
          aria-label="Language"
          className="flex items-center gap-1 bg-cream-200/80 p-1 rounded-2xl shrink-0"
        >
          {LANGUAGE_PILLS.map((pill) => {
            const active = language === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onSelectLanguage(pill.id)}
                aria-pressed={active}
                className={`min-h-[44px] px-2.5 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 ${
                  active
                    ? 'bg-harvest-700 text-white shadow-sm'
                    : 'text-stone-700 hover:bg-white/70'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
