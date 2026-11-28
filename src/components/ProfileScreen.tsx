import { useState } from 'react';
import {
  Check,
  ChevronRight,
  Database,
  Globe,
  LogOut,
  Phone,
  Trash2,
} from 'lucide-react';
import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import { getLanguageMeta, TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage } from '../types/sale';

interface ProfileScreenProps {
  language: AppLanguage;
  phoneNumber: string;
  onOpenLanguagePicker: () => void;
  onClearAllData: () => void;
  onLoadDemoData: () => void;
  onLogout: () => void;
}

export function ProfileScreen({
  language,
  phoneNumber,
  onOpenLanguagePicker,
  onClearAllData,
  onLoadDemoData,
  onLogout,
}: ProfileScreenProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearDone, setClearDone] = useState(false);
  const [demoDone, setDemoDone] = useState(false);

  const t = TRANSLATIONS[language];
  const e = EMPTY_AND_PROFILE_COPY[language];
  const langMeta = getLanguageMeta(language);

  const handleConfirmClear = () => {
    onClearAllData();
    setConfirmClear(false);
    setClearDone(true);
    window.setTimeout(() => setClearDone(false), 2400);
  };

  const handleLoadDemo = () => {
    onLoadDemoData();
    setDemoDone(true);
    window.setTimeout(() => setDemoDone(false), 2400);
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

      {/* Clear All My Data (with confirmation) */}
      {!confirmClear ? (
        <button
          type="button"
          onClick={() => setConfirmClear(true)}
          className="w-full min-h-[58px] rounded-3xl bg-amberwarm-100 border-2 border-amberwarm-500/40 text-amberwarm-700 font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          {clearDone ? (
            <>
              <Check className="w-5 h-5" strokeWidth={2.6} />
              {e.profileClearSuccess}
            </>
          ) : (
            <>
              <Trash2 className="w-5 h-5" strokeWidth={2.4} />
              {e.profileClearAllBtn}
            </>
          )}
        </button>
      ) : (
        <div className="rounded-3xl bg-red-50 border-2 border-red-300 p-4 space-y-3 text-center">
          <p className="text-sm font-extrabold text-stone-900">
            {e.profileClearConfirmPrompt}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleConfirmClear}
              className="min-h-[52px] rounded-2xl bg-red-600 text-white text-sm font-extrabold"
            >
              {e.profileClearConfirmYes}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="min-h-[52px] rounded-2xl bg-white border-2 border-stone-300 text-stone-800 text-sm font-extrabold"
            >
              {e.profileClearCancel}
            </button>
          </div>
        </div>
      )}

      {/* Secondary Subtle Button: Load Demo Data (Optional) */}
      <button
        type="button"
        onClick={handleLoadDemo}
        className="w-full min-h-[50px] rounded-2xl bg-cream-200/70 hover:bg-cream-200 border border-stone-300/80 text-stone-700 font-bold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition"
      >
        {demoDone ? (
          <>
            <Check className="w-4 h-4 text-harvest-700" strokeWidth={2.6} />
            <span className="text-harvest-800 font-extrabold">
              {e.profileLoadDemoSuccess}
            </span>
          </>
        ) : (
          <>
            <Database className="w-4 h-4 text-stone-500" />
            <span>{e.profileLoadDemoBtn}</span>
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
