import { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Phone, Volume2 } from 'lucide-react';
import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import {
  getLanguageMeta,
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
} from '../i18n/translations';
import type { AppLanguage } from '../types/sale';
import {
  formatIndianMobileDisplay,
  normalizeIndianMobileDigits,
  validateIndianMobile,
  type PhoneValidationCode,
} from '../utils/phoneValidation';
import { speakText } from '../utils/speech';
import { BrandMark } from './BrandMark';

interface OnboardingFlowProps {
  language: AppLanguage;
  onSelectLanguage: (lang: AppLanguage) => void;
  onComplete: (phoneNumber: string) => void;
}

export function OnboardingFlow({
  language,
  onSelectLanguage,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<'language' | 'phone'>('language');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [submittedInvalid, setSubmittedInvalid] = useState(false);
  const lastSpokenReasonRef = useRef<PhoneValidationCode | null>(null);

  const t = TRANSLATIONS[language];
  const copy = EMPTY_AND_PROFILE_COPY[language];
  const validation = validateIndianMobile(phoneDigits);

  const speakValidationCorrection = (code: PhoneValidationCode) => {
    if (lastSpokenReasonRef.current === code) return;
    lastSpokenReasonRef.current = code;
    speakText({
      text: copy.phoneValidationSpeech,
      language,
      respectAutoSpeak: true,
      hindiFallbackText: EMPTY_AND_PROFILE_COPY.hi.phoneValidationSpeech,
      englishFallbackText: EMPTY_AND_PROFILE_COPY.en.phoneValidationSpeech,
    });
  };

  const handleLanguageTap = (lang: AppLanguage) => {
    const meta = getLanguageMeta(lang);
    const hiMeta = getLanguageMeta('hi');
    const enMeta = getLanguageMeta('en');
    onSelectLanguage(lang);
    lastSpokenReasonRef.current = null;
    speakText({
      text: meta.welcomeSpeech,
      language: lang,
      hindiFallbackText: hiMeta.welcomeSpeech,
      englishFallbackText: enMeta.welcomeSpeech,
    });
    setStep('phone');
  };

  const handlePhoneChange = (rawValue: string) => {
    const clean = normalizeIndianMobileDigits(rawValue);
    setPhoneDigits(clean);
    setSubmittedInvalid(false);

    const nextCheck = validateIndianMobile(clean);
    if (nextCheck.valid || clean.length === 0) {
      lastSpokenReasonRef.current = null;
      return;
    }

    if (nextCheck.code === 'invalid_prefix' || nextCheck.code === 'dummy_number') {
      speakValidationCorrection(nextCheck.code);
    }
  };

  const handleSubmitPhone = () => {
    if (!validation.valid) {
      setSubmittedInvalid(true);
      speakValidationCorrection(validation.code);
      return;
    }
    onComplete(validation.digits);
  };

  let errorMessage: string | null = null;
  if (validation.code === 'invalid_prefix') {
    errorMessage = copy.phonePrefixError;
  } else if (validation.code === 'dummy_number') {
    errorMessage = copy.phoneDummyError;
  } else if (submittedInvalid && validation.code === 'incomplete') {
    errorMessage = copy.phoneIncompleteError;
  }

  return (
    <div className="flex-1 flex flex-col justify-center bg-cream-100 dark:bg-forest-900 px-4 md:px-6 py-6 overflow-y-auto transition-colors">
      <div className="w-full max-w-2xl mx-auto">
        {/* Minimal Brand Header */}
        <div className="flex items-center justify-center gap-2.5 pb-5">
          <BrandMark size={40} />
          <span className="text-2xl font-extrabold text-harvest-800 dark:text-forest-50">
            {t.brandName}
          </span>
        </div>

        {step === 'language' ? (
          <div className="flex flex-col justify-center space-y-5 py-2">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-harvest-700 text-amber-300 flex items-center justify-center shadow-md">
                <Volume2 className="w-8 h-8" strokeWidth={2.4} />
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-stone-900 dark:text-forest-50">
                {t.onboarding.chooseLanguageTitle}
              </h1>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {LANGUAGE_OPTIONS.map((option) => {
                const selected = language === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleLanguageTap(option.id)}
                    className={`min-h-[68px] rounded-3xl px-4 border-2 flex items-center justify-center text-center shadow-sm transition active:scale-[0.97] ${
                      selected
                        ? 'bg-harvest-700 dark:bg-harvest-600 text-white border-harvest-700 dark:border-emerald-500'
                        : 'bg-white dark:bg-forest-850 text-stone-900 dark:text-forest-50 border-stone-200 dark:border-forest-700 hover:border-harvest-600/50'
                    }`}
                  >
                    <span className="text-xl font-extrabold tracking-tight">
                      {option.nativeName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto flex flex-col justify-between py-2 space-y-6">
            <div>
              <button
                type="button"
                onClick={() => setStep('language')}
                className="min-h-[48px] inline-flex items-center gap-1.5 px-3.5 rounded-2xl bg-cream-200/80 dark:bg-forest-800 text-stone-800 dark:text-forest-50 text-sm font-extrabold active:scale-95 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.onboarding.changeLangBack}
              </button>
            </div>

            <div className="space-y-6 py-2">
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-20 h-20 rounded-full bg-harvest-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 flex items-center justify-center shadow-sm border-2 border-harvest-600/20 dark:border-emerald-700/50">
                  <Phone className="w-9 h-9" strokeWidth={2.4} />
                </div>
                <h1 className="text-2xl font-extrabold text-stone-900 dark:text-forest-50 leading-snug">
                  {t.onboarding.phoneTitle}
                </h1>
              </div>

              <div className="space-y-2">
                <div
                  className={`flex items-center rounded-3xl bg-white dark:bg-forest-850 border-2 px-4 shadow-sm transition ${
                    errorMessage
                      ? 'border-red-500 dark:border-red-500'
                      : 'border-stone-300 dark:border-forest-700 focus-within:border-harvest-700 dark:focus-within:border-emerald-400'
                  }`}
                >
                  <span className="text-xl font-extrabold text-harvest-800 dark:text-emerald-300 pr-3 border-r-2 border-stone-200 dark:border-forest-700 select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={formatIndianMobileDisplay(phoneDigits)}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSubmitPhone();
                    }}
                    placeholder={t.onboarding.phonePlaceholder}
                    autoFocus
                    className="w-full min-h-[64px] bg-transparent pl-3 text-2xl font-extrabold tracking-wider text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/70 placeholder:text-base placeholder:font-bold placeholder:tracking-normal focus:outline-none"
                  />
                </div>

                {errorMessage && (
                  <p className="text-sm font-extrabold text-red-600 dark:text-red-400 text-center pt-1 px-2">
                    {errorMessage}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!validation.valid}
              onClick={handleSubmitPhone}
              className="w-full min-h-[64px] rounded-3xl bg-harvest-700 hover:bg-harvest-800 dark:bg-harvest-600 dark:hover:bg-harvest-700 disabled:bg-stone-300 dark:disabled:bg-forest-700 disabled:text-stone-500 dark:disabled:text-forest-200/60 disabled:cursor-not-allowed text-white text-xl font-extrabold flex items-center justify-center gap-2.5 shadow-lg active:scale-[0.98] transition"
            >
              <CheckCircle2 className="w-6 h-6" strokeWidth={2.5} />
              {t.onboarding.continueBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
