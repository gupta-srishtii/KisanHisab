import { BookOpen, ChevronDown, Globe, Home, PlusCircle, User } from 'lucide-react';
import { getLanguageMeta, TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage, AppTab } from '../types/sale';
import { BrandMark } from './BrandMark';

interface TopBarProps {
  language: AppLanguage;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenLanguagePicker: () => void;
}

export function TopBar({
  language,
  activeTab,
  onSelectTab,
  onOpenLanguagePicker,
}: TopBarProps) {
  const meta = getLanguageMeta(language);
  const t = TRANSLATIONS[language];

  const navItems: Array<{ id: AppTab; label: string; Icon: typeof Home }> = [
    { id: 'home', label: t.tabs.home, Icon: Home },
    { id: 'sales', label: t.tabs.sales, Icon: PlusCircle },
    { id: 'history', label: t.tabs.history, Icon: BookOpen },
    { id: 'profile', label: t.tabs.profile, Icon: User },
  ];

  return (
    <header className="sticky top-0 z-30 w-full bg-cream-50/95 dark:bg-forest-900/95 backdrop-blur-md border-b border-stone-200/80 dark:border-forest-700 transition-colors">
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <BrandMark size={38} className="shrink-0" />
          <span className="text-lg md:text-xl font-extrabold tracking-tight text-harvest-800 dark:text-forest-50 truncate">
            KisanHisab
          </span>
        </div>

        {/* Desktop & Tablet Horizontal Navigation */}
        <nav
          aria-label="Desktop Navigation"
          className="hidden md:flex items-center gap-1.5 bg-cream-200/70 dark:bg-forest-850 p-1 rounded-2xl border border-stone-200/80 dark:border-forest-700"
        >
          {navItems.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[42px] px-3.5 rounded-xl flex items-center gap-2 text-sm font-extrabold transition active:scale-95 ${
                  active
                    ? 'bg-harvest-700 dark:bg-harvest-600 text-white shadow-sm'
                    : 'text-stone-700 dark:text-forest-200 hover:bg-cream-200 dark:hover:bg-forest-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.5 : 2.1} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenLanguagePicker}
          aria-label="Choose language"
          className="min-h-[46px] px-3.5 rounded-2xl bg-cream-200/80 dark:bg-forest-800 hover:bg-cream-200 dark:hover:bg-forest-700 border border-stone-300/70 dark:border-forest-700 text-stone-900 dark:text-forest-50 flex items-center gap-1.5 text-sm font-extrabold active:scale-95 transition shrink-0"
        >
          <Globe className="w-4 h-4 text-harvest-700 dark:text-emerald-400 shrink-0" strokeWidth={2.4} />
          <span>{meta.shortLabel}</span>
          <ChevronDown className="w-4 h-4 text-stone-600 dark:text-forest-200 shrink-0" />
        </button>
      </div>
    </header>
  );
}
