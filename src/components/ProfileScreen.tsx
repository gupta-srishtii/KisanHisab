import { useState } from 'react';
import {
  Check,
  ChevronRight,
  Globe,
  LogOut,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { getLanguageMeta, TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage } from '../types/sale';

interface ProfileScreenProps {
  language: AppLanguage;
  phoneNumber: string;
  onOpenLanguagePicker: () => void;
  onResetSampleData: () => void;
  onLogout: () => void;
}

export function ProfileScreen({
  language,
  phoneNumber,
  onOpenLanguagePicker,
  onResetSampleData,
  onLogout,
}: ProfileScreenProps) {
  const [resetDone, setResetDone] = useState(false);
  const t = TRANSLATIONS[language];
  const langMeta = getLanguageMeta(language);

  const handleReset = () => {
    onResetSampleData();
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 2400);
  };

  return (
    <div className="px-4 py-5 space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900">
        {t.profile.title}
      </h1>

      {/* Logged-in Phone Number */}
      <div className="rounded-3xl bg-white border-2 border-stone-200 p-4 flex items-center gap-3.5 shadow-sm">
        <span className="w-12 h-12 rounded-2xl bg-harvest-100 text-harvest-800 flex items-center justify-center shrink-0">
          <Phone className="w-6 h-6" strokeWidth={2.4} />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold text-stone-500">{t.profile.phoneLabel}</p>
          <p className="text-xl font-extrabold text-stone-900 tracking-wide">
            {phoneNumber ? `+91 ${phoneNumber}` : t.profile.notLoggedIn}
          </p>
        </div>
      </div>

      {/* Change Language Button (opens 9-language picker) */}
      <button
        type="button"
        onClick={onOpenLanguagePicker}
        className="w-full min-h-[72px] rounded-3xl bg-white border-2 border-stone-200 p-4 flex items-center justify-between gap-3 shadow-sm active:scale-[0.98] transition text-left"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-12 h-12 rounded-2xl bg-cream-200 text-harvest-800 flex items-center justify-center shrink-0">
            <Globe className="w-6 h-6" strokeWidth={2.4} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-stone-500">
              {t.profile.languageLabel}
            </p>
            <p className="text-lg font-extrabold text-stone-900 truncate">
              {langMeta.nativeName}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-harvest-700 shrink-0">
          {t.profile.changeLanguageBtn}
          <ChevronRight className="w-4 h-4" />
        </span>
      </button>

      {/* Reset Sample Data */}
      <button
        type="button"
        onClick={handleReset}
        className="w-full min-h-[60px] rounded-3xl bg-amberwarm-500 hover:bg-amberwarm-600 text-stone-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition"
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

      {/* Log Out */}
      <button
        type="button"
        onClick={onLogout}
        className="w-full min-h-[58px] rounded-3xl bg-white border-2 border-red-200 text-red-700 font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98] transition"
      >
        <LogOut className="w-5 h-5" strokeWidth={2.4} />
        {t.profile.logoutBtn}
      </button>
    </div>
  );
}
