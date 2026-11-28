import { useEffect, useRef, useState } from 'react';
import {
  Check,
  HelpCircle,
  Keyboard,
  Mic,
  MicOff,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import { PHASE3_COPY } from '../i18n/phase3Translations';
import {
  getCropDisplayName,
  QUICK_CROPS,
  TRANSLATIONS,
} from '../i18n/translations';
import type { AppLanguage, Sale, SaleUnit } from '../types/sale';
import {
  buildConfirmationSummary,
  calculateSaleTotals,
  formatINRPlain,
  type SaleDraftInput,
} from '../utils/calculations';
import {
  isSpeechRecognitionSupported,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
  useIsSpeaking,
  type SpeechRecognitionInstance,
} from '../utils/speech';
import {
  createEmptyDraftInput,
  getFollowUpQuestion,
  getMissingRequiredFields,
  mergeParsedPatch,
  parseFollowUpAnswer,
  parseVoiceReviewCommand,
  parseVoiceTranscript,
  type RequiredSaleField,
} from '../utils/voiceParser';
import {
  answerVoiceQuestion,
  detectVoiceIntent,
  type VoiceQAResult,
} from '../utils/voiceQA';

interface VoiceSaleModalProps {
  isOpen: boolean;
  language: AppLanguage;
  sales: Sale[];
  onClose: () => void;
  onConfirmSave: (draft: SaleDraftInput) => void;
  onSaveDraft: (draft: SaleDraftInput) => void;
}

type VoiceMode = 'sale' | 'qa';
type WizardScreen = 'speak' | 'missing' | 'confirm' | 'qa_result';

export function VoiceSaleModal({
  isOpen,
  language,
  sales,
  onClose,
  onConfirmSave,
  onSaveDraft,
}: VoiceSaleModalProps) {
  const t = TRANSLATIONS[language];
  const p3 = PHASE3_COPY[language].qa;
  const eCopy = EMPTY_AND_PROFILE_COPY[language];
  const v = t.voice;
  const isSpeaking = useIsSpeaking();

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const lastSpokenRef = useRef<string>('');

  const [mode, setMode] = useState<VoiceMode>('sale');
  const [screen, setScreen] = useState<WizardScreen>('speak');
  const [draft, setDraft] = useState<SaleDraftInput>(() => createEmptyDraftInput());
  const [missingField, setMissingField] = useState<RequiredSaleField | null>(null);
  const [qaResult, setQaResult] = useState<VoiceQAResult | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [fallbackVoiceLabel, setFallbackVoiceLabel] = useState<string | null>(null);
  const [showInlineEdit, setShowInlineEdit] = useState(false);

  const speechSupported = isSpeechRecognitionSupported();

  // Reset wizard whenever opened/closed
  useEffect(() => {
    if (!isOpen) {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      stopSpeaking();
      return;
    }
    setMode('sale');
    setScreen('speak');
    setDraft(createEmptyDraftInput());
    setMissingField(null);
    setQaResult(null);
    setLiveTranscript('');
    setShowKeyboard(false);
    setManualInput('');
    setIsListening(false);
    setNotice(null);
    setFallbackVoiceLabel(null);
    setShowInlineEdit(false);
    lastSpokenRef.current = '';
  }, [isOpen]);

  // Automatically speak follow-up, confirmation, or Q&A answer
  useEffect(() => {
    if (!isOpen) return;

    if (screen === 'missing' && missingField) {
      const q = getFollowUpQuestion(missingField, language, draft.unit);
      if (lastSpokenRef.current !== q.speechText) {
        lastSpokenRef.current = q.speechText;
        speakText({
          text: q.speechText,
          language,
          respectAutoSpeak: true,
          hindiFallbackText: q.hindiFallbackText,
          englishFallbackText: q.englishFallbackText,
          onFallbackUsed: setFallbackVoiceLabel,
        });
      }
    } else if (screen === 'confirm') {
      const summary = buildConfirmationSummary(draft, language);
      if (lastSpokenRef.current !== summary.speechText) {
        lastSpokenRef.current = summary.speechText;
        speakText({
          text: summary.speechText,
          language,
          respectAutoSpeak: true,
          hindiFallbackText: summary.hindiFallbackText,
          englishFallbackText: summary.englishFallbackText,
          onFallbackUsed: setFallbackVoiceLabel,
        });
      }
    } else if (screen === 'qa_result' && qaResult) {
      if (lastSpokenRef.current !== qaResult.speechAnswer) {
        lastSpokenRef.current = qaResult.speechAnswer;
        speakText({
          text: qaResult.speechAnswer,
          language,
          respectAutoSpeak: true,
          hindiFallbackText: qaResult.hindiFallbackText,
          englishFallbackText: qaResult.englishFallbackText,
          onFallbackUsed: setFallbackVoiceLabel,
        });
      }
    }
  }, [isOpen, screen, missingField, draft, qaResult, language]);

  if (!isOpen) return null;

  const stopListening = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsListening(false);
  };

  const closeModal = () => {
    stopListening();
    stopSpeaking();
    onClose();
  };

  const switchMode = (nextMode: VoiceMode) => {
    stopListening();
    stopSpeaking();
    setMode(nextMode);
    setScreen('speak');
    setNotice(null);
    setLiveTranscript('');
    setQaResult(null);
    setMissingField(null);
    setShowKeyboard(false);
    lastSpokenRef.current = '';
  };

  const routeDraft = (nextDraft: SaleDraftInput) => {
    const missing = getMissingRequiredFields(nextDraft);
    if (missing.length > 0) {
      setDraft(nextDraft);
      setMissingField(missing[0]);
      setScreen('missing');
      setShowKeyboard(false);
      lastSpokenRef.current = '';
      return;
    }

    setDraft(nextDraft);
    setMissingField(null);
    setScreen('confirm');
    setShowKeyboard(false);
    lastSpokenRef.current = '';
  };

  const runQuestion = (questionText: string) => {
    const result = answerVoiceQuestion(questionText, sales, language);
    setMode('qa');
    setQaResult(result);
    setScreen('qa_result');
    setShowKeyboard(false);
    lastSpokenRef.current = '';
  };

  const processTranscript = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;

    setLiveTranscript(clean);
    setManualInput('');
    setNotice(null);

    if (screen === 'speak' || screen === 'qa_result') {
      // Auto-detect question vs sale right from the main Speak screen
      const detected = detectVoiceIntent(clean);
      if (mode === 'qa' || detected === 'question') {
        // If user explicitly asked a question (even from Record Sale mode), answer it seamlessly
        const patch = parseVoiceTranscript(clean);
        const looksLikeFullSale =
          Boolean(patch.crop) &&
          Boolean(patch.quantity) &&
          Boolean(patch.ratePerUnit) &&
          detected === 'sale';

        if (!looksLikeFullSale && (detected === 'question' || mode === 'qa')) {
          runQuestion(clean);
          return;
        }
      }

      setMode('sale');
      const patch = parseVoiceTranscript(clean);
      const nextDraft = {
        ...mergeParsedPatch(createEmptyDraftInput(), patch),
        rawTranscript: clean,
      };
      routeDraft(nextDraft);
      return;
    }

    if (screen === 'missing' && missingField) {
      const updated = parseFollowUpAnswer(clean, missingField, draft);
      routeDraft(updated);
      return;
    }

    if (screen === 'confirm') {
      const intent = parseVoiceReviewCommand(clean, draft);
      if (intent.type === 'confirm') {
        stopSpeaking();
        onConfirmSave(draft);
        return;
      }
      if (intent.type === 'correction') {
        lastSpokenRef.current = '';
        routeDraft(intent.updatedDraft);
        return;
      }
      setNotice(v.voiceUnknown);
    }
  };

  const handleMicPress = () => {
    stopSpeaking();
    setNotice(null);

    if (isListening) {
      stopListening();
      return;
    }

    if (!speechSupported) {
      setNotice(v.micUnavailable);
      setShowKeyboard(true);
      return;
    }

    setIsListening(true);
    recognitionRef.current = startVoiceRecognition({
      language,
      onInterim: (text) => setLiveTranscript(text),
      onFinal: (finalText) => {
        setIsListening(false);
        recognitionRef.current = null;
        processTranscript(finalText);
      },
      onError: (code) => {
        setIsListening(false);
        recognitionRef.current = null;
        if (code === 'not-allowed') {
          setNotice(v.micDenied);
          setShowKeyboard(true);
        } else if (code === 'no-speech') {
          setNotice(v.noSpeech);
        } else {
          setNotice(v.micUnavailable);
          setShowKeyboard(true);
        }
      },
      onEnd: () => setIsListening(false),
    });
  };

  const handleReplayPrompt = () => {
    if (screen === 'speak') {
      const text = mode === 'qa' ? p3.askInstruction : v.speakInstructionAudio;
      speakText({
        text,
        language,
        hindiFallbackText:
          mode === 'qa'
            ? TRANSLATIONS.hi.voice.speakInstructionAudio
            : TRANSLATIONS.hi.voice.speakInstructionAudio,
        englishFallbackText: TRANSLATIONS.en.voice.speakInstructionAudio,
        onFallbackUsed: setFallbackVoiceLabel,
      });
    } else if (screen === 'missing' && missingField) {
      const q = getFollowUpQuestion(missingField, language, draft.unit);
      speakText({
        text: q.speechText,
        language,
        hindiFallbackText: q.hindiFallbackText,
        englishFallbackText: q.englishFallbackText,
        onFallbackUsed: setFallbackVoiceLabel,
      });
    } else if (screen === 'confirm') {
      const summary = buildConfirmationSummary(draft, language);
      speakText({
        text: summary.speechText,
        language,
        hindiFallbackText: summary.hindiFallbackText,
        englishFallbackText: summary.englishFallbackText,
        onFallbackUsed: setFallbackVoiceLabel,
      });
    } else if (screen === 'qa_result' && qaResult) {
      speakText({
        text: qaResult.speechAnswer,
        language,
        hindiFallbackText: qaResult.hindiFallbackText,
        englishFallbackText: qaResult.englishFallbackText,
        onFallbackUsed: setFallbackVoiceLabel,
      });
    }
  };

  const totals = calculateSaleTotals(
    draft.quantity,
    draft.ratePerUnit,
    draft.deductions,
    draft.actualReceived
  );

  const missingQuestion =
    screen === 'missing' && missingField
      ? getFollowUpQuestion(missingField, language, draft.unit)
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={closeModal}
      className="fixed inset-0 z-40 bg-stone-950/60 dark:bg-black/75 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-xl max-h-[92dvh] md:max-h-[86dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl bg-cream-50 dark:bg-forest-850 border-t-2 md:border-2 border-amber-300/70 dark:border-forest-700 p-5 pb-6 shadow-2xl space-y-5"
      >
        {/* Top bar: 2-pill Mode Switcher (Record Sale | Ask Hisaab) + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 grid grid-cols-2 gap-1.5 bg-cream-200 dark:bg-forest-900 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => switchMode('sale')}
              className={`min-h-[46px] rounded-xl px-2 text-xs sm:text-sm font-extrabold transition ${
                mode === 'sale'
                  ? 'bg-harvest-700 dark:bg-harvest-600 text-white shadow'
                  : 'text-stone-700 dark:text-forest-200'
              }`}
            >
              {p3.recordTab}
            </button>
            <button
              type="button"
              onClick={() => switchMode('qa')}
              className={`min-h-[46px] rounded-xl px-2 text-xs sm:text-sm font-extrabold transition ${
                mode === 'qa'
                  ? 'bg-harvest-700 dark:bg-harvest-600 text-white shadow'
                  : 'text-stone-700 dark:text-forest-200'
              }`}
            >
              {p3.askTab}
            </button>
          </div>

          <button
            type="button"
            onClick={closeModal}
            aria-label={v.cancelBtn}
            className="min-w-[48px] min-h-[48px] rounded-2xl bg-stone-200/80 dark:bg-forest-800 text-stone-800 dark:text-forest-50 flex items-center justify-center active:scale-95 transition shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Live Outgoing Native Speech Indicator + Stop Control */}
        {isSpeaking && (
          <div className="rounded-2xl bg-harvest-100 dark:bg-emerald-950/60 border border-harvest-600/30 dark:border-emerald-700/60 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-end gap-0.5 h-4 shrink-0" aria-hidden="true">
                <span className="w-1 h-2 bg-harvest-700 dark:bg-emerald-300 rounded-full animate-pulse" />
                <span className="w-1 h-4 bg-harvest-700 dark:bg-emerald-300 rounded-full animate-pulse [animation-delay:120ms]" />
                <span className="w-1 h-2.5 bg-harvest-700 dark:bg-emerald-300 rounded-full animate-pulse [animation-delay:240ms]" />
                <span className="w-1 h-3.5 bg-harvest-700 dark:bg-emerald-300 rounded-full animate-pulse [animation-delay:360ms]" />
              </span>
              <span className="text-xs font-extrabold text-harvest-900 dark:text-emerald-200 truncate">
                {eCopy.voiceSpeakingLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={stopSpeaking}
              className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-forest-800 border border-harvest-600/30 dark:border-emerald-700 text-xs font-extrabold text-harvest-900 dark:text-emerald-200 inline-flex items-center gap-1.5 shrink-0 active:scale-95 transition"
            >
              <Square className="w-3 h-3 fill-current" />
              {eCopy.voiceStopLabel}
            </button>
          </div>
        )}

        {/* SCREEN A: SPEAK (Record Sale OR Ask Hisaab) */}
        {screen === 'speak' && (
          <div className="flex flex-col items-center text-center space-y-5 pb-1">
            <button
              type="button"
              onClick={handleReplayPrompt}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-cream-200/70 dark:bg-forest-800 text-stone-900 dark:text-forest-50 active:scale-95 transition"
            >
              {isListening ? (
                <span className="inline-flex items-end gap-0.5 h-4 shrink-0" aria-hidden="true">
                  <span className="w-1 h-2 bg-red-600 dark:bg-red-400 rounded-full animate-pulse" />
                  <span className="w-1 h-4 bg-red-600 dark:bg-red-400 rounded-full animate-pulse [animation-delay:100ms]" />
                  <span className="w-1 h-3 bg-red-600 dark:bg-red-400 rounded-full animate-pulse [animation-delay:200ms]" />
                </span>
              ) : (
                <Volume2 className="w-5 h-5 text-harvest-700 dark:text-emerald-400 shrink-0" strokeWidth={2.4} />
              )}
              <span className="text-base font-extrabold leading-snug">
                {isListening
                  ? v.listening
                  : mode === 'qa'
                  ? p3.askInstruction
                  : v.speakInstruction}
              </span>
            </button>

            {/* Huge pulsing green microphone */}
            <div className="py-1">
              <button
                type="button"
                onClick={handleMicPress}
                className={`relative w-32 h-32 rounded-full flex items-center justify-center shadow-2xl border-4 transition active:scale-95 ${
                  isListening
                    ? 'bg-red-600 text-white border-red-200'
                    : 'bg-harvest-700 text-white border-amber-300 dark:border-amber-400/80'
                }`}
              >
                {isListening && (
                  <span className="absolute inset-0 rounded-full bg-red-400/50 animate-mic-ring" />
                )}
                {isListening ? (
                  <MicOff className="w-12 h-12 relative" strokeWidth={2.5} />
                ) : (
                  <Mic className="w-12 h-12 relative" strokeWidth={2.5} />
                )}
              </button>
            </div>

            {/* Large live transcript */}
            <div className="w-full rounded-2xl bg-white dark:bg-forest-800 border-2 border-stone-200 dark:border-forest-700 px-4 py-3 min-h-[60px] flex items-center justify-center">
              <p className="text-lg font-extrabold text-stone-900 dark:text-forest-50 leading-snug">
                {liveTranscript || (
                  <span className="text-sm font-semibold text-stone-400 dark:text-forest-200">
                    {v.transcriptPlaceholder}
                  </span>
                )}
              </p>
            </div>

            {notice && (
              <p className="text-xs font-extrabold text-amberwarm-700 dark:text-amber-300 px-2">{notice}</p>
            )}

            {/* Demo chip (Record Sale) OR 3 Example Question Chips (Ask Hisaab) */}
            {mode === 'sale' ? (
              <button
                type="button"
                onClick={() => processTranscript(v.demoPhrase)}
                className="w-full min-h-[56px] rounded-2xl bg-amberwarm-50 dark:bg-amber-950/30 hover:bg-amberwarm-100 dark:hover:bg-amber-950/50 border-2 border-amberwarm-500/40 dark:border-amber-500/40 px-4 py-2.5 flex items-center justify-center gap-2 text-sm font-extrabold text-stone-900 dark:text-amber-100 active:scale-[0.98] transition"
              >
                <Sparkles className="w-4 h-4 text-amberwarm-600 dark:text-amber-400 shrink-0" />
                <span>{v.trySample}</span>
              </button>
            ) : (
              <div className="w-full space-y-2">
                {p3.exampleChips.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => {
                      setLiveTranscript(question);
                      runQuestion(question);
                    }}
                    className="w-full min-h-[52px] rounded-2xl bg-amberwarm-50 dark:bg-amber-950/30 hover:bg-amberwarm-100 dark:hover:bg-amber-950/50 border-2 border-amberwarm-500/35 dark:border-amber-500/40 px-4 py-2 text-left text-sm font-extrabold text-stone-900 dark:text-amber-100 flex items-center gap-2.5 active:scale-[0.98] transition"
                  >
                    <HelpCircle className="w-4 h-4 text-amberwarm-700 dark:text-amber-400 shrink-0" />
                    <span>{question}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Subtle keyboard fallback toggle */}
            {!showKeyboard ? (
              <button
                type="button"
                onClick={() => setShowKeyboard(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 dark:text-forest-200 hover:text-stone-800 dark:hover:text-white py-1"
              >
                <Keyboard className="w-4 h-4" />
                {v.typeInstead}
              </button>
            ) : (
              <div className="w-full flex gap-2">
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && manualInput.trim()) {
                      processTranscript(manualInput);
                    }
                  }}
                  placeholder={v.typePlaceholder}
                  autoFocus
                  className="flex-1 min-h-[56px] rounded-2xl border-2 border-stone-300 dark:border-forest-700 bg-white dark:bg-forest-800 px-3.5 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/70 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={!manualInput.trim()}
                  onClick={() => processTranscript(manualInput)}
                  className="min-h-[56px] px-4 rounded-2xl bg-harvest-700 disabled:bg-stone-300 dark:disabled:bg-forest-700 text-white text-sm font-extrabold"
                >
                  {v.checkBtn}
                </button>
              </div>
            )}
          </div>
        )}

        {/* SCREEN D: ASK HISAAB ANSWER CARD */}
        {screen === 'qa_result' && qaResult && (
          <div className="space-y-4">
            {liveTranscript && (
              <p className="text-xs font-bold text-stone-500 dark:text-forest-200 px-1">
                “{liveTranscript}”
              </p>
            )}

            <div className="rounded-3xl bg-white dark:bg-forest-800 border-2 border-harvest-600/35 dark:border-emerald-700/60 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-harvest-800 dark:text-emerald-300">
                  {qaResult.title}
                </span>
                <button
                  type="button"
                  onClick={handleReplayPrompt}
                  className="min-h-[44px] px-3.5 rounded-2xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-900 dark:text-emerald-200 text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-95 transition"
                >
                  <Volume2 className="w-4 h-4" />
                  {v.replayBtn}
                </button>
              </div>

              <p className="text-3xl font-extrabold text-harvest-700 dark:text-emerald-300">
                {qaResult.primaryFigure}
              </p>

              <p className="text-xs font-bold text-stone-500 dark:text-forest-200">
                {qaResult.breakdown}
              </p>

              <p className="pt-2 border-t border-stone-100 dark:border-forest-700 text-base font-bold text-stone-900 dark:text-forest-50 leading-relaxed">
                {qaResult.displayAnswer}
              </p>

              {fallbackVoiceLabel && (
                <p className="text-[11px] font-semibold text-stone-500 dark:text-forest-200">
                  {v.fallbackVoiceHint(fallbackVoiceLabel)}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => switchMode('qa')}
              className="w-full min-h-[60px] rounded-3xl bg-harvest-700 dark:bg-harvest-600 text-white text-lg font-extrabold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition"
            >
              <Mic className="w-6 h-6" strokeWidth={2.5} />
              {p3.askAgain}
            </button>
          </div>
        )}

        {/* SCREEN B: MISSING DETAIL */}
        {screen === 'missing' && missingQuestion && (
          <div className="flex flex-col items-center text-center space-y-5 pb-2">
            <div className="w-full rounded-3xl bg-amberwarm-50 dark:bg-amber-950/35 border-2 border-amberwarm-500/45 dark:border-amber-500/40 p-5 space-y-3">
              <p className="text-2xl font-extrabold text-stone-900 dark:text-forest-50 leading-snug">
                {missingQuestion.displayText}
              </p>
              <button
                type="button"
                onClick={handleReplayPrompt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white dark:bg-forest-800 border border-amberwarm-500/40 dark:border-amber-500/40 text-xs font-extrabold text-amberwarm-700 dark:text-amber-300 active:scale-95 transition"
              >
                <Volume2 className="w-4 h-4" />
                {v.replayBtn}
              </button>
            </div>

            {fallbackVoiceLabel && (
              <p className="text-[11px] font-semibold text-stone-500 dark:text-forest-200">
                {v.fallbackVoiceHint(fallbackVoiceLabel)}
              </p>
            )}

            <button
              type="button"
              onClick={handleMicPress}
              className={`relative w-28 h-28 rounded-full flex items-center justify-center shadow-xl border-4 transition active:scale-95 ${
                isListening
                  ? 'bg-red-600 text-white border-red-200'
                  : 'bg-harvest-700 text-white border-amber-300 dark:border-amber-400/80'
              }`}
            >
              {isListening && (
                <span className="absolute inset-0 rounded-full bg-red-400/50 animate-mic-ring" />
              )}
              {isListening ? (
                <MicOff className="w-10 h-10 relative" strokeWidth={2.5} />
              ) : (
                <Mic className="w-10 h-10 relative" strokeWidth={2.5} />
              )}
            </button>

            <div className="inline-flex items-center gap-2 text-sm font-extrabold text-stone-700 dark:text-forest-200">
              {isListening && (
                <span className="inline-flex items-end gap-0.5 h-4 shrink-0" aria-hidden="true">
                  <span className="w-1 h-2 bg-red-600 dark:bg-red-400 rounded-full animate-pulse" />
                  <span className="w-1 h-4 bg-red-600 dark:bg-red-400 rounded-full animate-pulse [animation-delay:100ms]" />
                  <span className="w-1 h-3 bg-red-600 dark:bg-red-400 rounded-full animate-pulse [animation-delay:200ms]" />
                </span>
              )}
              <span>{isListening ? v.listening : v.answerPromptHint}</span>
            </div>

            {notice && (
              <p className="text-xs font-extrabold text-amberwarm-700 dark:text-amber-300">{notice}</p>
            )}

            {!showKeyboard ? (
              <button
                type="button"
                onClick={() => setShowKeyboard(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 dark:text-forest-200 hover:text-stone-800 dark:hover:text-white py-1"
              >
                <Keyboard className="w-4 h-4" />
                {v.typeInstead}
              </button>
            ) : (
              <div className="w-full flex gap-2">
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && manualInput.trim()) {
                      processTranscript(manualInput);
                    }
                  }}
                  placeholder={v.typePlaceholder}
                  autoFocus
                  className="flex-1 min-h-[56px] rounded-2xl border-2 border-stone-300 dark:border-forest-700 bg-white dark:bg-forest-800 px-3.5 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/70 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={!manualInput.trim()}
                  onClick={() => processTranscript(manualInput)}
                  className="min-h-[56px] px-4 rounded-2xl bg-harvest-700 disabled:bg-stone-300 dark:disabled:bg-forest-700 text-white text-sm font-extrabold"
                >
                  OK
                </button>
              </div>
            )}
          </div>
        )}

        {/* SCREEN C: SIMPLE 3-ROW RECEIPT + 2 HUGE BUTTONS */}
        {screen === 'confirm' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleReplayPrompt}
                className="min-h-[48px] px-4 rounded-2xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-900 dark:text-emerald-200 font-extrabold text-sm inline-flex items-center gap-2 active:scale-95 transition"
              >
                <Volume2 className="w-5 h-5" strokeWidth={2.5} />
                {v.replayBtn}
              </button>

              {fallbackVoiceLabel && (
                <span className="text-[11px] font-semibold text-stone-500 dark:text-forest-200 text-right">
                  {v.fallbackVoiceHint(fallbackVoiceLabel)}
                </span>
              )}
            </div>

            <div className="rounded-3xl bg-white dark:bg-forest-800 border-2 border-stone-200 dark:border-forest-700 p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-forest-700">
                <div className="min-w-0">
                  <p className="text-lg font-extrabold text-stone-900 dark:text-forest-50 truncate">
                    {getCropDisplayName(draft.crop, language)}
                  </p>
                  <p className="text-sm font-bold text-stone-600 dark:text-forest-200">
                    {draft.quantity} {t.units[draft.unit]} ×{' '}
                    {formatINRPlain(draft.ratePerUnit ?? 0)}
                  </p>
                </div>
                <p className="text-xl font-extrabold text-stone-900 dark:text-forest-50 shrink-0">
                  {formatINRPlain(totals.totalSaleValue)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-forest-700">
                <span className="text-base font-bold text-amberwarm-700 dark:text-amber-300">
                  {v.deductionsRowLabel}
                </span>
                <span className="text-lg font-extrabold text-amberwarm-700 dark:text-amber-300">
                  − {formatINRPlain(totals.totalDeductions)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-lg font-extrabold text-harvest-900 dark:text-emerald-200">
                  {v.youGetRowLabel}
                </span>
                <span className="text-3xl font-extrabold text-harvest-700 dark:text-emerald-300">
                  {formatINRPlain(totals.expectedPayment)}
                </span>
              </div>
            </div>

            {notice && (
              <p className="text-xs font-extrabold text-amberwarm-700 dark:text-amber-300 text-center">
                {notice}
              </p>
            )}

            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  stopSpeaking();
                  onConfirmSave(draft);
                }}
                className="w-full min-h-[64px] rounded-3xl bg-harvest-700 hover:bg-harvest-800 dark:bg-harvest-600 dark:hover:bg-harvest-700 text-white text-xl font-extrabold flex items-center justify-center gap-2.5 shadow-lg active:scale-[0.98] transition"
              >
                <Check className="w-7 h-7" strokeWidth={2.8} />
                {v.yesSaveBtn}
              </button>

              <button
                type="button"
                onClick={handleMicPress}
                className={`w-full min-h-[60px] rounded-3xl text-lg font-extrabold flex items-center justify-center gap-2.5 shadow-sm border-2 transition active:scale-[0.98] ${
                  isListening
                    ? 'bg-red-600 text-white border-red-400'
                    : 'bg-amberwarm-500 hover:bg-amberwarm-600 text-stone-950 border-amberwarm-600/30'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-6 h-6" strokeWidth={2.5} />
                ) : (
                  <Mic className="w-6 h-6" strokeWidth={2.5} />
                )}
                {isListening ? v.listening : v.fixByVoiceBtn}
              </button>
            </div>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setShowInlineEdit((prev) => !prev)}
                className="text-xs font-bold text-stone-500 dark:text-forest-200 underline underline-offset-2 py-1"
              >
                {showInlineEdit ? v.hideEditLink : v.editManuallyLink}
              </button>
            </div>

            {showInlineEdit && (
              <div className="rounded-2xl bg-white dark:bg-forest-800 border-2 border-stone-200 dark:border-forest-700 p-3.5 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={draft.crop}
                    onChange={(e) => setDraft({ ...draft, crop: e.target.value })}
                    className="min-h-[48px] rounded-xl border border-stone-300 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                  >
                    {QUICK_CROPS.map((crop) => (
                      <option key={crop} value={crop}>
                        {getCropDisplayName(crop, language)}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      min={0}
                      value={draft.quantity ?? ''}
                      onChange={(e) =>
                        setDraft({ ...draft, quantity: Number(e.target.value) || 0 })
                      }
                      className="w-full min-h-[48px] rounded-xl border border-stone-300 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                    />
                    <select
                      value={draft.unit}
                      onChange={(e) =>
                        setDraft({ ...draft, unit: e.target.value as SaleUnit })
                      }
                      className="min-h-[48px] rounded-xl border border-stone-300 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-1.5 text-xs font-bold text-stone-900 dark:text-forest-50"
                    >
                      <option value="quintal">{t.units.quintal}</option>
                      <option value="kg">{t.units.kg}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={draft.ratePerUnit ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, ratePerUnit: Number(e.target.value) || 0 })
                    }
                    placeholder={t.salesTab.rateLabel}
                    className="min-h-[48px] rounded-xl border border-stone-300 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-3 text-sm font-bold text-stone-900 dark:text-forest-50"
                  />
                  <input
                    type="number"
                    min={0}
                    value={draft.deductions.transport}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        deductions: {
                          ...draft.deductions,
                          transport: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    placeholder={t.salesTab.transport}
                    className="min-h-[48px] rounded-xl border border-stone-300 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-3 text-sm font-bold text-stone-900 dark:text-forest-50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      stopListening();
                      stopSpeaking();
                      onSaveDraft(draft);
                    }}
                    className="min-h-[48px] rounded-xl bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-200 text-xs font-extrabold"
                  >
                    {v.saveDraftBtn}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="min-h-[48px] rounded-xl bg-stone-200 dark:bg-forest-700 text-stone-800 dark:text-forest-50 text-xs font-extrabold"
                  >
                    {v.cancelBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
