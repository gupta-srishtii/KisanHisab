import { getLanguageMeta } from '../i18n/translations';
import type { AppLanguage } from '../types/sale';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

export interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const loaded = window.speechSynthesis.getVoices();
  if (loaded.length > 0) {
    cachedVoices = loaded;
  }
  return cachedVoices;
}

function ensureVoicesInitialized(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  if (!voicesListenerAttached) {
    voicesListenerAttached = true;
    try {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        refreshVoices();
      });
    } catch {
      window.speechSynthesis.onvoiceschanged = () => {
        refreshVoices();
      };
    }
  }
  return refreshVoices();
}

// Warm up voices cache on module load
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  ensureVoicesInitialized();
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getSpeechLocale(language: AppLanguage): string {
  return getLanguageMeta(language).bcp47;
}

function normalizeLocale(lang: string): string {
  return lang.replace(/_/g, '-').toLowerCase();
}

function isPreferredNaturalVoice(voice: SpeechSynthesisVoice): boolean {
  const name = voice.name.toLowerCase();
  return (
    name.includes('google') ||
    name.includes('microsoft') ||
    name.includes('swara') ||
    name.includes('madhur') ||
    name.includes('lekha') ||
    name.includes('neerja') ||
    name.includes('prabhat') ||
    name.includes('hemant') ||
    name.includes('kalpana') ||
    name.includes('ravi') ||
    name.includes('heera') ||
    name.includes('natural')
  );
}

export interface SelectedVoiceResult {
  voice: SpeechSynthesisVoice | null;
  usedFallback: boolean;
  effectiveLang: string;
  fallbackLabel: string | null;
}

export function selectBestVoice(language: AppLanguage): SelectedVoiceResult {
  const voices = ensureVoicesInitialized();
  const targetLocale = normalizeLocale(getSpeechLocale(language));
  const targetPrefix = targetLocale.split('-')[0];

  if (voices.length === 0) {
    return {
      voice: null,
      usedFallback: false,
      effectiveLang: getSpeechLocale(language),
      fallbackLabel: null,
    };
  }

  // 1. Exact regional locale match (e.g. hi-IN, mr-IN, ta-IN, en-IN)
  const exactMatches = voices.filter((v) => {
    const norm = normalizeLocale(v.lang);
    return norm === targetLocale || norm.startsWith(`${targetPrefix}-`) && norm.endsWith('-in');
  });

  if (exactMatches.length > 0) {
    const best =
      exactMatches.find((v) => isPreferredNaturalVoice(v)) ?? exactMatches[0];
    return {
      voice: best,
      usedFallback: false,
      effectiveLang: best.lang,
      fallbackLabel: null,
    };
  }

  // 2. Language prefix match (e.g. "hi", "mr", "ta", "en")
  const prefixMatches = voices.filter((v) => {
    const norm = normalizeLocale(v.lang);
    return norm === targetPrefix || norm.startsWith(`${targetPrefix}-`);
  });

  if (prefixMatches.length > 0) {
    // For English, strongly prefer Indian English over US/UK English
    if (targetPrefix === 'en') {
      const enIn = prefixMatches.filter((v) => normalizeLocale(v.lang) === 'en-in');
      if (enIn.length > 0) {
        const bestEnIn = enIn.find((v) => isPreferredNaturalVoice(v)) ?? enIn[0];
        return {
          voice: bestEnIn,
          usedFallback: false,
          effectiveLang: bestEnIn.lang,
          fallbackLabel: null,
        };
      }
    }
    const bestPrefix =
      prefixMatches.find((v) => isPreferredNaturalVoice(v)) ?? prefixMatches[0];
    return {
      voice: bestPrefix,
      usedFallback: false,
      effectiveLang: bestPrefix.lang,
      fallbackLabel: null,
    };
  }

  // 3. Fallback cleanly to Indian hi-IN first, then en-IN (never US English unless unavoidable)
  const hindiVoices = voices.filter((v) => {
    const norm = normalizeLocale(v.lang);
    return norm === 'hi-in' || norm.startsWith('hi-');
  });
  if (hindiVoices.length > 0) {
    const bestHi =
      hindiVoices.find((v) => isPreferredNaturalVoice(v)) ?? hindiVoices[0];
    return {
      voice: bestHi,
      usedFallback: true,
      effectiveLang: bestHi.lang,
      fallbackLabel: 'हिन्दी (hi-IN)',
    };
  }

  const enInVoices = voices.filter((v) => normalizeLocale(v.lang) === 'en-in');
  if (enInVoices.length > 0) {
    const bestEnIn =
      enInVoices.find((v) => isPreferredNaturalVoice(v)) ?? enInVoices[0];
    return {
      voice: bestEnIn,
      usedFallback: true,
      effectiveLang: bestEnIn.lang,
      fallbackLabel: 'English (en-IN)',
    };
  }

  return {
    voice: null,
    usedFallback: true,
    effectiveLang: getSpeechLocale(language),
    fallbackLabel: 'Indian English',
  };
}

export interface StartRecognitionOptions {
  language: AppLanguage;
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (code: 'unsupported' | 'not-allowed' | 'no-speech' | 'failed') => void;
  onEnd?: () => void;
}

export function startVoiceRecognition(
  options: StartRecognitionOptions
): SpeechRecognitionInstance | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    options.onError('unsupported');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = getSpeechLocale(options.language);
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalized = false;

  recognition.onresult = (event: SpeechRecognitionEventLike) => {
    let interimText = '';
    let finalText = '';

    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalText += ` ${text}`;
      } else {
        interimText += ` ${text}`;
      }
    }

    const combined = `${finalText} ${interimText}`.trim();
    if (combined) {
      options.onInterim(combined);
    }

    if (finalText.trim() && !finalized) {
      finalized = true;
      options.onFinal(finalText.trim());
    }
  };

  recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      options.onError('not-allowed');
    } else if (event.error === 'no-speech') {
      options.onError('no-speech');
    } else if (event.error !== 'aborted') {
      options.onError('failed');
    }
  };

  recognition.onend = () => {
    options.onEnd?.();
  };

  try {
    recognition.start();
    return recognition;
  } catch {
    options.onError('failed');
    return null;
  }
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore synthesis cancel failures
  }
}

export function isAutoSpeakEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem('kisanhisab_autospeak_v1') !== 'false';
  } catch {
    return true;
  }
}

export interface SpeakOptions {
  text: string;
  language: AppLanguage;
  muted?: boolean;
  respectAutoSpeak?: boolean;
  hindiFallbackText?: string;
  englishFallbackText?: string;
  onFallbackUsed?: (fallbackLabel: string | null) => void;
  onEnd?: () => void;
}

export function speakText(options: SpeakOptions): void {
  const {
    text,
    language,
    muted = false,
    respectAutoSpeak = false,
    hindiFallbackText,
    englishFallbackText,
    onFallbackUsed,
    onEnd,
  } = options;

  if (
    muted ||
    (respectAutoSpeak && !isAutoSpeakEnabled()) ||
    !text.trim() ||
    !isSpeechSynthesisSupported()
  ) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const selected = selectBestVoice(language);

    let spokenText = text;
    if (selected.usedFallback) {
      const eff = normalizeLocale(selected.effectiveLang);
      if (eff.startsWith('hi') && hindiFallbackText) {
        spokenText = hindiFallbackText;
      } else if (eff.startsWith('en') && englishFallbackText) {
        spokenText = englishFallbackText;
      }
      onFallbackUsed?.(selected.fallbackLabel);
    } else {
      onFallbackUsed?.(null);
    }

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = selected.effectiveLang;
    utterance.rate = 0.94;
    utterance.pitch = 1;

    if (selected.voice) {
      utterance.voice = selected.voice;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}
