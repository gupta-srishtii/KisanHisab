import { useSyncExternalStore } from 'react';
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

let playbackSessionId = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbortController: AbortController | null = null;

let isSpeakingState = false;
const speakingListeners = new Set<() => void>();

function setIsSpeaking(next: boolean): void {
  if (isSpeakingState === next) return;
  isSpeakingState = next;
  for (const listener of speakingListeners) {
    listener();
  }
}

function subscribeSpeaking(listener: () => void): () => void {
  speakingListeners.add(listener);
  return () => {
    speakingListeners.delete(listener);
  };
}

function getSpeakingSnapshot(): boolean {
  return isSpeakingState;
}

export function useIsSpeaking(): boolean {
  return useSyncExternalStore(subscribeSpeaking, getSpeakingSnapshot, getSpeakingSnapshot);
}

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
  matchedRegion: boolean;
  effectiveLang: string;
}

/**
 * Strictly selects a matching regional voice for offline browser fallback.
 * Never assigns an English voice to non-English Indian languages.
 */
export function selectRegionalBrowserVoice(language: AppLanguage): SelectedVoiceResult {
  const voices = ensureVoicesInitialized();
  const targetLocale = normalizeLocale(getSpeechLocale(language));
  const targetPrefix = targetLocale.split('-')[0];

  if (voices.length === 0) {
    return {
      voice: null,
      matchedRegion: false,
      effectiveLang: getSpeechLocale(language),
    };
  }

  // 1. Exact regional match (*-IN for target language)
  const exactMatches = voices.filter((v) => {
    const norm = normalizeLocale(v.lang);
    return (
      norm === targetLocale ||
      (norm.startsWith(`${targetPrefix}-`) && norm.endsWith('-in'))
    );
  });

  if (exactMatches.length > 0) {
    const best = exactMatches.find((v) => isPreferredNaturalVoice(v)) ?? exactMatches[0];
    return {
      voice: best,
      matchedRegion: true,
      effectiveLang: best.lang,
    };
  }

  // 2. Strict language prefix match (e.g. hi*, mr*, ta*, en*)
  const prefixMatches = voices.filter((v) => {
    const norm = normalizeLocale(v.lang);
    return norm === targetPrefix || norm.startsWith(`${targetPrefix}-`);
  });

  if (prefixMatches.length > 0) {
    const bestPrefix =
      prefixMatches.find((v) => isPreferredNaturalVoice(v)) ?? prefixMatches[0];
    return {
      voice: bestPrefix,
      matchedRegion: true,
      effectiveLang: bestPrefix.lang,
    };
  }

  return {
    voice: null,
    matchedRegion: false,
    effectiveLang: getSpeechLocale(language),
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

function cleanupActiveAudio(): void {
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // Ignore abort errors
    }
    activeAbortController = null;
  }

  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // Ignore cleanup failures
    }
    activeAudio = null;
  }

  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // Ignore revoke errors
    }
    activeObjectUrl = null;
  }
}

export function stopSpeaking(): void {
  playbackSessionId += 1;
  cleanupActiveAudio();

  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }

  setIsSpeaking(false);
}

export function isAutoSpeakEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem('kisanhisab_autospeak_v1') !== 'false';
  } catch {
    return true;
  }
}

/**
 * Splits spoken messages cleanly on sentence boundaries into <= maxLen chunks.
 */
export function splitSpeechChunks(rawText: string, maxLen = 160): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const segments = cleaned.split(/(?<=[।.?!,])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const segment of segments) {
    if (!segment) continue;
    if (segment.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      const words = segment.split(/\s+/);
      let buf = '';
      for (const word of words) {
        if (word.length > maxLen) {
          if (buf) {
            chunks.push(buf);
            buf = '';
          }
          for (let i = 0; i < word.length; i += maxLen) {
            chunks.push(word.slice(i, i + maxLen));
          }
          continue;
        }
        const next = buf ? `${buf} ${word}` : word;
        if (next.length > maxLen) {
          chunks.push(buf);
          buf = word;
        } else {
          buf = next;
        }
      }
      if (buf) chunks.push(buf);
      continue;
    }

    const combined = current ? `${current} ${segment}` : segment;
    if (combined.length > maxLen) {
      chunks.push(current);
      current = segment;
    } else {
      current = combined;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

async function playAudioBlobSequential(
  chunks: string[],
  ttsLangParam: string,
  sessionId: number
): Promise<boolean> {
  if (typeof fetch === 'undefined' || typeof Audio === 'undefined') {
    return false;
  }

  for (const chunk of chunks) {
    if (sessionId !== playbackSessionId) {
      return true;
    }

    const controller = new AbortController();
    activeAbortController = controller;

    const res = await fetch(
      `/api/tts?lang=${encodeURIComponent(ttsLangParam)}&text=${encodeURIComponent(chunk)}`,
      { signal: controller.signal }
    );
    activeAbortController = null;

    if (!res.ok) {
      throw new Error(`TTS endpoint failed with HTTP ${res.status}`);
    }

    const blob = await res.blob();
    if (sessionId !== playbackSessionId) {
      return true;
    }
    if (blob.size === 0) {
      throw new Error('Empty audio blob received from /api/tts');
    }

    const objectUrl = URL.createObjectURL(blob);
    activeObjectUrl = objectUrl;

    await new Promise<void>((resolve, reject) => {
      const audio = new Audio(objectUrl);
      activeAudio = audio;

      const clearCurrent = () => {
        audio.onended = null;
        audio.onerror = null;
        if (activeAudio === audio) activeAudio = null;
        if (activeObjectUrl === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          activeObjectUrl = null;
        }
      };

      audio.onended = () => {
        clearCurrent();
        resolve();
      };
      audio.onerror = () => {
        clearCurrent();
        reject(new Error('HTMLAudioElement failed playing TTS audio'));
      };

      audio.play().catch((err) => {
        clearCurrent();
        reject(err);
      });
    });
  }

  return true;
}

function speakOfflineRegionalFallback(
  text: string,
  language: AppLanguage,
  sessionId: number,
  onDone: () => void
): void {
  if (!isSpeechSynthesisSupported() || sessionId !== playbackSessionId) {
    onDone();
    return;
  }

  const effectiveLang: AppLanguage = language === 'hinglish' ? 'hi' : language;
  const selected = selectRegionalBrowserVoice(effectiveLang);

  // Strictly refuse assigning an English voice to non-English regional text
  if (!selected.matchedRegion || !selected.voice) {
    onDone();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selected.voice;
    utterance.lang = selected.effectiveLang;
    utterance.rate = 0.94;
    utterance.pitch = 1;
    utterance.onend = onDone;
    utterance.onerror = onDone;
    window.speechSynthesis.speak(utterance);
  } catch {
    onDone();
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
    onFallbackUsed,
    onEnd,
  } = options;

  stopSpeaking();

  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  const resolvedText =
    language === 'hinglish' && !hasDevanagari && hindiFallbackText?.trim()
      ? hindiFallbackText.trim()
      : text.trim();

  if (muted || (respectAutoSpeak && !isAutoSpeakEnabled()) || !resolvedText) {
    onEnd?.();
    return;
  }

  const sessionId = playbackSessionId;
  const ttsLangParam = language === 'hinglish' ? 'hi' : language;
  const chunks = splitSpeechChunks(resolvedText, 160);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  setIsSpeaking(true);
  onFallbackUsed?.(null);

  void playAudioBlobSequential(chunks, ttsLangParam, sessionId)
    .then((played) => {
      if (sessionId !== playbackSessionId) return;
      if (played) {
        setIsSpeaking(false);
        onEnd?.();
      }
    })
    .catch(() => {
      if (sessionId !== playbackSessionId) return;
      cleanupActiveAudio();
      speakOfflineRegionalFallback(resolvedText, language, sessionId, () => {
        if (sessionId === playbackSessionId) {
          setIsSpeaking(false);
          onEnd?.();
        }
      });
    });
}
