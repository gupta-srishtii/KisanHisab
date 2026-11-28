import { BookOpen, Home, PlusCircle, User } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage, AppTab } from '../types/sale';

interface BottomNavProps {
  activeTab: AppTab;
  language: AppLanguage;
  onSelectTab: (tab: AppTab) => void;
}

export function BottomNav({ activeTab, language, onSelectTab }: BottomNavProps) {
  const t = TRANSLATIONS[language];

  const items: Array<{ id: AppTab; label: string; Icon: typeof Home }> = [
    { id: 'home', label: t.tabs.home, Icon: Home },
    { id: 'sales', label: t.tabs.sales, Icon: PlusCircle },
    { id: 'history', label: t.tabs.history, Icon: BookOpen },
    { id: 'profile', label: t.tabs.profile, Icon: User },
  ];

  return (
    <nav
      aria-label="Primary"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-cream-50/95 dark:bg-forest-900/95 backdrop-blur-md border-t border-stone-200 dark:border-forest-700 px-2 py-1.5 transition-colors"
    >
      <div className="grid grid-cols-4 gap-1.5">
        {items.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[62px] flex flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 transition active:scale-95 ${
                active
                  ? 'bg-harvest-700 dark:bg-harvest-600 text-white shadow-md'
                  : 'text-stone-700 dark:text-forest-200 hover:bg-cream-200/70 dark:hover:bg-forest-800'
              }`}
            >
              <Icon className="w-6 h-6" strokeWidth={active ? 2.5 : 2} />
              <span className="text-xs font-bold leading-none tracking-tight">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
