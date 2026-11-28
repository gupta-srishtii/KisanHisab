import { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Database,
  Globe,
  LogOut,
  Moon,
  Phone,
  Sun,
  Trash2,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import { getLanguageMeta, TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage, AppTheme } from '../types/sale';

interface ProfileScreenProps {
  language: AppLanguage;
  phoneNumber: string;
  farmerName: string;
  theme: AppTheme;
  autoSpeak: boolean;
  onOpenLanguagePicker: () => void;
  onSaveFarmerName: (name: string) => void;
  onToggleTheme: () => void;
  onToggleAutoSpeak: () => void;
  onClearAllData: () => void;
  onLoadDemoData: () => void;
  onLogout: () => void;
}

export function ProfileScreen({
  language,
  phoneNumber,
  farmerName,
  theme,
  autoSpeak,
  onOpenLanguagePicker,
  onSaveFarmerName,
  onToggleTheme,
  onToggleAutoSpeak,
  onClearAllData,
  onLoadDemoData,
  onLogout,
}: ProfileScreenProps) {
  const t = TRANSLATIONS[language];
  const copy = EMPTY_AND_PROFILE_COPY[language];
  const meta = getLanguageMeta(language);

  const [nameInput, setNameInput] = useState(farmerName);
  const [nameSavedFlash, setNameSavedFlash] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(farmerName);
  }, [farmerName]);

  const handleSaveName = () => {
    onSaveFarmerName(nameInput.trim());
    setNameSavedFlash(true);
    window.setTimeout(() => setNameSavedFlash(false), 1800);
  };

  const handleClearConfirm = () => {
    onClearAllData();
    setConfirmClear(false);
    setStatusMessage(copy.profileClearSuccess);
  };

  const handleLoadDemo = () => {
    onLoadDemoData();
    setConfirmClear(false);
    setStatusMessage(copy.profileLoadDemoSuccess);
  };

  const isDark = theme === 'dark';

  return (
    <div className="py-3 md:py-4 space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900 dark:text-forest-50">
        {t.profile.title}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">

      {/* CARD 1: ACCOUNT (+91 Phone Badge + Optional Editable Farmer Name) */}
      <section className="rounded-3xl bg-white dark:bg-forest-850 border border-stone-200 dark:border-forest-700 p-4 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-forest-200">
                {copy.profileAccountHeading}
              </p>
              <p className="text-sm font-extrabold text-stone-900 dark:text-forest-50 truncate">
                {farmerName || t.profile.phoneLabel}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-2xl bg-harvest-50 dark:bg-emerald-950/50 border border-harvest-200 dark:border-emerald-800/70 px-3 py-1.5 text-xs font-extrabold text-harvest-900 dark:text-emerald-200 shrink-0">
            <Phone className="w-3.5 h-3.5" />
            {phoneNumber ? `+91 ${phoneNumber}` : t.profile.notLoggedIn}
          </span>
        </div>

        <div className="pt-2 border-t border-stone-100 dark:border-forest-700 space-y-1.5">
          <label
            htmlFor="farmer-name-input"
            className="text-xs font-bold text-stone-600 dark:text-forest-200"
          >
            {copy.profileFarmerNameLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="farmer-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveName();
              }}
              placeholder={copy.profileFarmerNamePlaceholder}
              className="flex-1 min-w-0 min-h-[48px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-3.5 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/70 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSaveName}
              className={`min-h-[48px] px-4 rounded-2xl text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition active:scale-95 ${
                nameSavedFlash
                  ? 'bg-emerald-600 text-white'
                  : 'bg-harvest-700 dark:bg-harvest-600 text-white hover:bg-harvest-800'
              }`}
            >
              {nameSavedFlash && <Check className="w-4 h-4" strokeWidth={2.6} />}
              {nameSavedFlash ? copy.profileSavedNameBtn : copy.profileSaveNameBtn}
            </button>
          </div>
        </div>
      </section>

      {/* CARD 2: APP SETTINGS (Language + Dark Mode + Auto-Speak) */}
      <section className="rounded-3xl bg-white dark:bg-forest-850 border border-stone-200 dark:border-forest-700 p-4 shadow-sm space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-forest-200 px-1 pb-1">
          {copy.profileAppSettingsHeading}
        </p>

        {/* Language Picker Row */}
        <button
          type="button"
          onClick={onOpenLanguagePicker}
          className="w-full min-h-[56px] rounded-2xl px-3 flex items-center justify-between gap-3 hover:bg-cream-50 dark:hover:bg-forest-800 active:scale-[0.99] transition text-left"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </span>
            <span className="text-sm font-extrabold text-stone-900 dark:text-forest-50 truncate">
              {t.profile.languageLabel}
            </span>
          </span>

          <span className="flex items-center gap-1.5 shrink-0">
            <span className="text-sm font-extrabold text-harvest-700 dark:text-emerald-300">
              {meta.nativeName}
            </span>
            <ChevronRight className="w-4 h-4 text-stone-400 dark:text-forest-200" />
          </span>
        </button>

        {/* Dark Mode Switch Row */}
        <div className="min-h-[56px] rounded-2xl px-3 flex items-center justify-between gap-3 border-t border-stone-100 dark:border-forest-700 pt-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </span>
            <span className="text-sm font-extrabold text-stone-900 dark:text-forest-50 truncate">
              {copy.profileDarkModeLabel}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={copy.profileDarkModeLabel}
            onClick={onToggleTheme}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none ${
              isDark
                ? 'bg-emerald-600'
                : 'bg-stone-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                isDark ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Voice Replies (Auto-Speak) Switch Row */}
        <div className="min-h-[56px] rounded-2xl px-3 flex items-center justify-between gap-3 border-t border-stone-100 dark:border-forest-700 pt-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
              {autoSpeak ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </span>
            <span className="text-sm font-extrabold text-stone-900 dark:text-forest-50 truncate">
              {copy.profileVoiceRepliesLabel}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={autoSpeak}
            aria-label={copy.profileVoiceRepliesLabel}
            onClick={onToggleAutoSpeak}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none ${
              autoSpeak
                ? 'bg-emerald-600'
                : 'bg-stone-300 dark:bg-forest-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                autoSpeak ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* CARD 3: DATA & ACCOUNT (Load Demo Data, Clear All Data, Log Out) */}
      <section className="md:col-span-2 rounded-3xl bg-white dark:bg-forest-850 border border-stone-200 dark:border-forest-700 p-4 shadow-sm space-y-2.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-forest-200 px-1">
          {copy.profileDataAccountHeading}
        </p>

        {statusMessage && (
          <p className="text-xs font-extrabold text-harvest-800 dark:text-emerald-200 bg-harvest-50 dark:bg-emerald-950/50 border border-harvest-200 dark:border-emerald-800 rounded-xl px-3 py-2 text-center">
            {statusMessage}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleLoadDemo}
            className="w-full min-h-[56px] rounded-2xl bg-amberwarm-50 dark:bg-amber-950/30 hover:bg-amberwarm-100 dark:hover:bg-amber-950/50 border border-amberwarm-500/35 dark:border-amber-500/35 px-4 flex items-center justify-center gap-2.5 text-sm font-extrabold text-stone-900 dark:text-amber-100 active:scale-[0.99] transition"
          >
            <Database className="w-5 h-5 text-amberwarm-700 dark:text-amber-300 shrink-0" />
            <span>{copy.profileLoadDemoBtn}</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => {
                setConfirmClear(true);
                setStatusMessage(null);
              }}
              className="w-full min-h-[56px] rounded-2xl bg-red-50 dark:bg-red-950/35 hover:bg-red-100 dark:hover:bg-red-950/55 border border-red-200 dark:border-red-900/60 px-4 flex items-center justify-center gap-2.5 text-sm font-extrabold text-red-700 dark:text-red-300 active:scale-[0.99] transition"
            >
              <Trash2 className="w-5 h-5 shrink-0" />
              <span>{copy.profileClearAllBtn}</span>
            </button>
          ) : (
            <div className="rounded-2xl bg-red-50 dark:bg-red-950/35 border border-red-300 dark:border-red-900/70 p-3 space-y-2.5">
              <p className="text-xs font-extrabold text-red-800 dark:text-red-200 text-center">
                {copy.profileClearConfirmPrompt}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleClearConfirm}
                  className="min-h-[48px] rounded-xl bg-red-600 text-white text-xs font-extrabold"
                >
                  {copy.profileClearConfirmYes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[48px] rounded-xl bg-white dark:bg-forest-800 border border-stone-300 dark:border-forest-700 text-stone-800 dark:text-forest-50 text-xs font-extrabold"
                >
                  {copy.profileClearCancel}
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[56px] rounded-2xl bg-cream-100 dark:bg-forest-800 hover:bg-cream-200 dark:hover:bg-forest-700 border border-stone-200 dark:border-forest-700 px-4 flex items-center justify-center gap-2.5 text-sm font-extrabold text-stone-800 dark:text-forest-50 active:scale-[0.99] transition"
          >
            <LogOut className="w-5 h-5 text-harvest-700 dark:text-emerald-400 shrink-0" />
            <span>{t.profile.logoutBtn}</span>
          </button>
        </div>
      </section>
      </div>
    </div>
  );
}
