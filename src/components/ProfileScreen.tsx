import { useState } from 'react';
import { Check, Globe, RotateCcw, ShieldCheck, User } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage } from '../types/sale';

interface ProfileScreenProps {
  language: AppLanguage;
  farmerName: string;
  onSelectLanguage: (lang: AppLanguage) => void;
  onChangeFarmerName: (name: string) => void;
  onResetSampleData: () => void;
}

const LANGUAGE_OPTIONS: Array<{ id: AppLanguage; title: string; sub: string }> = [
  { id: 'hi', title: 'हिन्दी', sub: 'Devanagari' },
  { id: 'hinglish', title: 'Hinglish', sub: 'Roman Hindi' },
  { id: 'en', title: 'English', sub: 'English' },
];

export function ProfileScreen({
  language,
  farmerName,
  onSelectLanguage,
  onChangeFarmerName,
  onResetSampleData,
}: ProfileScreenProps) {
  const [resetDone, setResetDone] = useState(false);
  const t = TRANSLATIONS[language];

  const handleReset = () => {
    onResetSampleData();
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 2600);
  };

  return (
    <div className="px-4 py-4 space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">
          {t.profile.title}
        </h1>
        <p className="text-sm font-medium text-stone-600 mt-0.5">
          {t.profile.subtitle}
        </p>
      </div>

      {/* Optional Farmer Name */}
      <section className="rounded-3xl bg-white border-2 border-stone-200 p-4 space-y-2.5 shadow-sm">
        <label
          htmlFor="farmer-name-input"
          className="flex items-center gap-2 text-base font-extrabold text-stone-900"
        >
          <User className="w-5 h-5 text-harvest-700" />
          {t.profile.nameLabel}
        </label>
        <input
          id="farmer-name-input"
          type="text"
          value={farmerName}
          onChange={(e) => onChangeFarmerName(e.target.value)}
          placeholder={t.profile.namePlaceholder}
          className="w-full min-h-[56px] rounded-2xl border-2 border-stone-200 bg-cream-50 px-4 text-base font-bold text-stone-900 placeholder:text-stone-400 focus:border-harvest-700 focus:outline-none"
        />
      </section>

      {/* Language Selector */}
      <section className="rounded-3xl bg-white border-2 border-stone-200 p-4 space-y-3 shadow-sm">
        <div className="flex items-center gap-2 text-base font-extrabold text-stone-900">
          <Globe className="w-5 h-5 text-harvest-700" />
          {t.profile.languageLabel}
        </div>
        <div className="grid grid-cols-1 gap-2.5">
          {LANGUAGE_OPTIONS.map((option) => {
            const active = language === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectLanguage(option.id)}
                className={`min-h-[58px] rounded-2xl px-4 border-2 flex items-center justify-between transition active:scale-[0.98] ${
                  active
                    ? 'bg-harvest-700 text-white border-harvest-700 shadow'
                    : 'bg-cream-50 text-stone-900 border-stone-200 hover:bg-cream-200/50'
                }`}
              >
                <div className="text-left">
                  <span className="block text-base font-extrabold">
                    {option.title}
                  </span>
                  <span
                    className={`block text-xs font-semibold ${
                      active ? 'text-emerald-100' : 'text-stone-500'
                    }`}
                  >
                    {option.sub}
                  </span>
                </div>
                {active && <Check className="w-6 h-6" strokeWidth={2.6} />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Reset Sample Data */}
      <section className="rounded-3xl bg-white border-2 border-stone-200 p-4 space-y-3 shadow-sm">
        <div>
          <h2 className="text-base font-extrabold text-stone-900">
            {t.profile.resetTitle}
          </h2>
          <p className="text-sm font-medium text-stone-600 mt-0.5">
            {t.profile.resetDesc}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="w-full min-h-[58px] rounded-2xl bg-amberwarm-500 hover:bg-amberwarm-600 text-stone-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition"
        >
          {resetDone ? (
            <>
              <Check className="w-5 h-5" strokeWidth={2.6} />
              {t.profile.resetSuccess}
            </>
          ) : (
            <>
              <RotateCcw className="w-5 h-5" strokeWidth={2.4} />
              {t.profile.resetBtn}
            </>
          )}
        </button>
      </section>

      <p className="flex items-center justify-center gap-2 text-xs font-semibold text-stone-500 pb-2">
        <ShieldCheck className="w-4 h-4 text-harvest-700" />
        {t.profile.savedNote}
      </p>
    </div>
  );
}
