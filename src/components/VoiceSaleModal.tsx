import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Mic,
  MicOff,
  RotateCcw,
  Save,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getCropDisplayName, QUICK_CROPS } from '../i18n/translations';
import type { AppLanguage, SaleUnit } from '../types/sale';
import {
  buildConfirmationSummary,
  type SaleDraftInput,
} from '../utils/calculations';
import {
  isSpeechRecognitionSupported,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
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
import { CalculationCard } from './CalculationCard';

interface VoiceSaleModalProps {
  isOpen: boolean;
  language: AppLanguage;
  onClose: () => void;
  onConfirmSave: (draft: SaleDraftInput) => void;
  onSaveDraft: (draft: SaleDraftInput) => void;
}

type VoiceStage = 'capture' | 'followup' | 'confirm';

const DEMO_PHRASES: Record<AppLanguage, string> = {
  hi: 'मैंने 20 क्विंटल गेहूँ 2400 रुपये प्रति क्विंटल बेचा और ट्रांसपोर्ट के 1000 रुपये काटे गए',
  hinglish:
    'Maine 20 quintal gehun 2400 rupaye per quintal becha aur transport ke 1000 rupaye kaate gaye',
  en: 'Sold 20 quintal wheat at 2400 rupees per quintal with 1000 transport deduction',
};

const COPY: Record<
  AppLanguage,
  {
    title: string;
    listeningStatus: string;
    tapMicHint: string;
    transcriptLabel: string;
    transcriptEmpty: string;
    demoLabel: string;
    textFallbackPlaceholder: string;
    analyzeBtn: string;
    unsupportedNotice: string;
    micBlockedNotice: string;
    noSpeechNotice: string;
    followupBadge: string;
    understoodSoFar: string;
    confirmBadge: string;
    voiceCommandHint: string;
    speakReplyBtn: string;
    editDetailsBtn: string;
    hideEditBtn: string;
    confirmSaveBtn: string;
    saveDraftBtn: string;
    startOverBtn: string;
    cancelBtn: string;
    muteAudio: string;
    replayAudio: string;
    voiceUnknownHint: string;
    cropLabel: string;
    qtyLabel: string;
    rateLabel: string;
    transportLabel: string;
    labourLabel: string;
    commissionLabel: string;
    receivedLabel: string;
    mandiLabel: string;
  }
> = {
  hi: {
    title: 'बोलकर बिक्री लिखें',
    listeningStatus: 'सुन रहा हूँ... बोलिए',
    tapMicHint: 'माइक दबाकर फसल, वजन, भाव और खर्च बताएं',
    transcriptLabel: 'आपने यह बोला:',
    transcriptEmpty: 'यहाँ आपकी बोली हुई बात दिखेगी...',
    demoLabel: 'उदाहरण दबाकर आज़माएं:',
    textFallbackPlaceholder: 'या यहाँ लिखें (जैसे: 20 क्विंटल गेहूँ 2400 भाव)...',
    analyzeBtn: 'हिसाब देखें',
    unsupportedNotice: 'इस ब्राउज़र में माइक उपलब्ध नहीं है — नीचे लिखकर या उदाहरण से चलाएं।',
    micBlockedNotice: 'माइक की अनुमति नहीं मिली — नीचे लिखकर हिसाब बनाएं।',
    noSpeechNotice: 'आवाज़ साफ़ नहीं सुनाई दी — कृपया दोबारा बोलें या लिखें।',
    followupBadge: 'बस एक जानकारी और चाहिए',
    understoodSoFar: 'अब तक समझा गया:',
    confirmBadge: 'बोलकर या बटन दबाकर पक्का करें',
    voiceCommandHint: 'बोलें: "सही है" / "सेव करो" या सुधारें: "ट्रांसपोर्ट 1500 था"',
    speakReplyBtn: 'बोलकर जवाब दें',
    editDetailsBtn: 'हाथ से बदलें',
    hideEditBtn: 'बदलाव बंद करें',
    confirmSaveBtn: 'सही है, सेव करें',
    saveDraftBtn: 'कच्चा सेव (Draft)',
    startOverBtn: 'फिर से बोलें',
    cancelBtn: 'रद्द करें',
    muteAudio: 'आवाज़ बंद',
    replayAudio: 'दोबारा सुनें',
    voiceUnknownHint: 'समझ नहीं आया — "हाँ सही है" बोलें या नीचे बटन दबाएं।',
    cropLabel: 'फसल',
    qtyLabel: 'मात्रा',
    rateLabel: 'भाव (₹)',
    transportLabel: 'ट्रांसपोर्ट (₹)',
    labourLabel: 'मजदूरी (₹)',
    commissionLabel: 'कमीशन (₹)',
    receivedLabel: 'मिला पैसा (₹)',
    mandiLabel: 'मंडी / खरीदार',
  },
  hinglish: {
    title: 'Bolkar Bikri Likhein',
    listeningStatus: 'Sun raha hoon... boliye',
    tapMicHint: 'Mic dabakar fasal, wajan, bhav aur kharch batayein',
    transcriptLabel: 'Aapne yeh bola:',
    transcriptEmpty: 'Yahan aapki boli hui baat dikhegi...',
    demoLabel: 'Demo dabakar try karein:',
    textFallbackPlaceholder: 'Ya yahan likhein (jaise: 20 quintal gehun 2400 bhav)...',
    analyzeBtn: 'Hisaab Dekhein',
    unsupportedNotice: 'Is browser mein mic support nahi hai — neeche likhkar ya demo chip se try karein.',
    micBlockedNotice: 'Mic permission nahi mili — neeche likhkar hisaab banayein.',
    noSpeechNotice: 'Awaaz sunayi nahi di — dobara bolein ya neeche likhein.',
    followupBadge: 'Bas ek jaankari aur chahiye',
    understoodSoFar: 'Ab tak samjha gaya:',
    confirmBadge: 'Bolkar ya button dabakar pakka karein',
    voiceCommandHint: 'Bolein: "Haan sahi hai" / "Save karo" ya badlein: "Transport 1500 tha"',
    speakReplyBtn: 'Bolkar Jawab Dein',
    editDetailsBtn: 'Haath Se Badlein',
    hideEditBtn: 'Edit Band Karein',
    confirmSaveBtn: 'Confirm & Save',
    saveDraftBtn: 'Save as Draft',
    startOverBtn: 'Dobara Bolein',
    cancelBtn: 'Cancel',
    muteAudio: 'Mute',
    replayAudio: 'Phir Sunein',
    voiceUnknownHint: 'Samajh nahi aaya — "Haan sahi hai" bolein ya Confirm button dabayein.',
    cropLabel: 'Fasal',
    qtyLabel: 'Matra',
    rateLabel: 'Rate (₹)',
    transportLabel: 'Transport (₹)',
    labourLabel: 'Labour (₹)',
    commissionLabel: 'Commission (₹)',
    receivedLabel: 'Mila Paisa (₹)',
    mandiLabel: 'Mandi / Buyer',
  },
  en: {
    title: 'Voice Sale Recording',
    listeningStatus: 'Listening... speak now',
    tapMicHint: 'Tap mic and state crop, weight, rate, and any deductions',
    transcriptLabel: 'Recognized speech:',
    transcriptEmpty: 'Your spoken words will appear here...',
    demoLabel: 'Tap-to-try demo speech:',
    textFallbackPlaceholder: 'Or type here (e.g., 20 quintal wheat 2400 rate)...',
    analyzeBtn: 'Check Calculation',
    unsupportedNotice: 'Microphone speech API not available in this browser — use text input or demo chip below.',
    micBlockedNotice: 'Microphone permission blocked — use text input below.',
    noSpeechNotice: 'Did not hear speech clearly — tap mic again or type below.',
    followupBadge: 'One detail needed',
    understoodSoFar: 'Captured so far:',
    confirmBadge: 'Confirm by voice or button',
    voiceCommandHint: 'Say "Yes / Save it" or correct: "Transport was 1500"',
    speakReplyBtn: 'Answer by Voice',
    editDetailsBtn: 'Edit Manually',
    hideEditBtn: 'Done Editing',
    confirmSaveBtn: 'Confirm & Save',
    saveDraftBtn: 'Save as Draft',
    startOverBtn: 'Start Over',
    cancelBtn: 'Cancel',
    muteAudio: 'Mute',
    replayAudio: 'Replay Audio',
    voiceUnknownHint: 'Didn’t catch that — say "Yes" or tap Confirm & Save below.',
    cropLabel: 'Crop',
    qtyLabel: 'Quantity',
    rateLabel: 'Rate (₹)',
    transportLabel: 'Transport (₹)',
    labourLabel: 'Labour (₹)',
    commissionLabel: 'Commission (₹)',
    receivedLabel: 'Received (₹)',
    mandiLabel: 'Mandi / Buyer',
  },
};

export function VoiceSaleModal({
  isOpen,
  language,
  onClose,
  onConfirmSave,
  onSaveDraft,
}: VoiceSaleModalProps) {
  const c = COPY[language];
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const lastSpokenSummaryRef = useRef<string>('');

  const [stage, setStage] = useState<VoiceStage>('capture');
  const [draft, setDraft] = useState<SaleDraftInput>(() => createEmptyDraftInput());
  const [missingField, setMissingField] = useState<RequiredSaleField | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [showInlineEdit, setShowInlineEdit] = useState(false);

  const speechSupported = isSpeechRecognitionSupported();

  // Reset modal state whenever opened
  useEffect(() => {
    if (!isOpen) {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      stopSpeaking();
      return;
    }
    setStage('capture');
    setDraft(createEmptyDraftInput());
    setMissingField(null);
    setLiveTranscript('');
    setManualText('');
    setIsListening(false);
    setStatusNotice(null);
    setShowInlineEdit(false);
    lastSpokenSummaryRef.current = '';
  }, [isOpen]);

  // Speak follow-up question or confirmation summary automatically
  useEffect(() => {
    if (!isOpen) return;

    if (stage === 'followup' && missingField) {
      const question = getFollowUpQuestion(missingField, language, draft.unit);
      if (lastSpokenSummaryRef.current !== question) {
        lastSpokenSummaryRef.current = question;
        speakText(question, language, isMuted);
      }
    } else if (stage === 'confirm') {
      const summaryText = buildConfirmationSummary(draft, language);
      if (lastSpokenSummaryRef.current !== summaryText) {
        lastSpokenSummaryRef.current = summaryText;
        speakText(summaryText, language, isMuted);
      }
    }
  }, [isOpen, stage, missingField, draft, language, isMuted]);

  if (!isOpen) return null;

  const stopListening = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsListening(false);
  };

  const evaluateDraftAndRoute = (nextDraft: SaleDraftInput) => {
    const missing = getMissingRequiredFields(nextDraft);
    if (missing.length > 0) {
      setDraft(nextDraft);
      setMissingField(missing[0]);
      setStage('followup');
      lastSpokenSummaryRef.current = '';
      return;
    }

    setDraft(nextDraft);
    setMissingField(null);
    setStage('confirm');
    lastSpokenSummaryRef.current = '';
  };

  const handleTranscriptSubmitted = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setLiveTranscript(clean);
    setManualText('');
    setStatusNotice(null);

    if (stage === 'capture') {
      const patch = parseVoiceTranscript(clean);
      const nextDraft = {
        ...mergeParsedPatch(createEmptyDraftInput(), patch),
        rawTranscript: clean,
      };
      evaluateDraftAndRoute(nextDraft);
      return;
    }

    if (stage === 'followup' && missingField) {
      const updated = parseFollowUpAnswer(clean, missingField, draft);
      evaluateDraftAndRoute(updated);
      return;
    }

    if (stage === 'confirm') {
      const intent = parseVoiceReviewCommand(clean, draft);
      if (intent.type === 'confirm') {
        stopSpeaking();
        onConfirmSave(draft);
        return;
      }
      if (intent.type === 'correction') {
        lastSpokenSummaryRef.current = '';
        evaluateDraftAndRoute(intent.updatedDraft);
        return;
      }
      setStatusNotice(c.voiceUnknownHint);
    }
  };

  const startMic = () => {
    stopSpeaking();
    setStatusNotice(null);

    if (isListening) {
      stopListening();
      return;
    }

    if (!speechSupported) {
      setStatusNotice(c.unsupportedNotice);
      return;
    }

    setIsListening(true);
    recognitionRef.current = startVoiceRecognition({
      language,
      onInterim: (text) => {
        setLiveTranscript(text);
      },
      onFinal: (finalText) => {
        setIsListening(false);
        recognitionRef.current = null;
        handleTranscriptSubmitted(finalText);
      },
      onError: (code) => {
        setIsListening(false);
        recognitionRef.current = null;
        if (code === 'not-allowed') setStatusNotice(c.micBlockedNotice);
        else if (code === 'no-speech') setStatusNotice(c.noSpeechNotice);
        else setStatusNotice(c.unsupportedNotice);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      stopSpeaking();
    } else if (stage === 'confirm') {
      speakText(buildConfirmationSummary(draft, language), language, false);
    } else if (stage === 'followup' && missingField) {
      speakText(getFollowUpQuestion(missingField, language, draft.unit), language, false);
    }
  };

  const handleReplayAudio = () => {
    if (stage === 'confirm') {
      speakText(buildConfirmationSummary(draft, language), language, false);
      setIsMuted(false);
    } else if (stage === 'followup' && missingField) {
      speakText(getFollowUpQuestion(missingField, language, draft.unit), language, false);
      setIsMuted(false);
    }
  };

  const handleResetVoiceFlow = () => {
    stopListening();
    stopSpeaking();
    setStage('capture');
    setDraft(createEmptyDraftInput());
    setMissingField(null);
    setLiveTranscript('');
    setManualText('');
    setStatusNotice(null);
    setShowInlineEdit(false);
    lastSpokenSummaryRef.current = '';
  };

  const confirmationSummary =
    stage === 'confirm' ? buildConfirmationSummary(draft, language) : '';
  const followupQuestion =
    stage === 'followup' && missingField
      ? getFollowUpQuestion(missingField, language, draft.unit)
      : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => {
        stopListening();
        stopSpeaking();
        onClose();
      }}
      className="absolute inset-0 z-40 bg-stone-950/60 backdrop-blur-[2px] flex items-end justify-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-[92%] overflow-y-auto rounded-t-3xl bg-cream-50 border-t-2 border-amber-300/70 p-4 pb-6 shadow-2xl space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-harvest-700 text-white flex items-center justify-center shrink-0">
              <Mic className="w-6 h-6" />
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-stone-900 truncate">
              {c.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {(stage === 'followup' || stage === 'confirm') && (
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={c.muteAudio}
                className="min-w-[48px] min-h-[48px] rounded-2xl bg-cream-200 text-stone-800 flex items-center justify-center active:scale-95 transition"
              >
                {isMuted ? (
                  <VolumeX className="w-5 h-5 text-red-700" />
                ) : (
                  <Volume2 className="w-5 h-5 text-harvest-800" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopListening();
                stopSpeaking();
                onClose();
              }}
              aria-label={c.cancelBtn}
              className="min-w-[48px] min-h-[48px] rounded-2xl bg-stone-200/80 text-stone-800 flex items-center justify-center active:scale-95 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* STAGE 1: CAPTURE */}
        {stage === 'capture' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center justify-center py-2">
              <button
                type="button"
                onClick={startMic}
                className={`relative w-24 h-24 rounded-full flex items-center justify-center shadow-xl border-4 transition active:scale-95 ${
                  isListening
                    ? 'bg-red-600 text-white border-red-200'
                    : 'bg-harvest-700 text-white border-amber-300'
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
              <p className="mt-3 text-base font-extrabold text-harvest-900 text-center">
                {isListening ? c.listeningStatus : c.tapMicHint}
              </p>
            </div>

            {/* Recognized transcript preview */}
            <div className="rounded-2xl bg-white border-2 border-stone-200 p-3.5">
              <p className="text-xs font-extrabold uppercase tracking-wide text-stone-500">
                {c.transcriptLabel}
              </p>
              <p className="mt-1 text-base font-bold text-stone-900 min-h-[28px]">
                {liveTranscript || (
                  <span className="text-stone-400 font-medium">{c.transcriptEmpty}</span>
                )}
              </p>
            </div>

            {statusNotice && (
              <div className="rounded-2xl bg-amberwarm-100 border border-amberwarm-500/40 px-3.5 py-2.5 text-sm font-bold text-amberwarm-700">
                {statusNotice}
              </div>
            )}

            {/* Tap-to-try Demo Chip */}
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-stone-600 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amberwarm-600" />
                {c.demoLabel}
              </p>
              <button
                type="button"
                onClick={() => handleTranscriptSubmitted(DEMO_PHRASES[language])}
                className="w-full min-h-[56px] rounded-2xl bg-amberwarm-50 hover:bg-amberwarm-100 border-2 border-amberwarm-500/40 px-3.5 py-2.5 text-left text-sm font-bold text-stone-900 active:scale-[0.98] transition"
              >
                “{DEMO_PHRASES[language]}”
              </button>
            </div>

            {/* Text fallback */}
            <div className="flex gap-2">
              <input
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && manualText.trim()) {
                    handleTranscriptSubmitted(manualText);
                  }
                }}
                placeholder={c.textFallbackPlaceholder}
                className="flex-1 min-h-[56px] rounded-2xl border-2 border-stone-200 bg-white px-3.5 text-sm font-bold text-stone-900 placeholder:text-stone-400 focus:border-harvest-700 focus:outline-none"
              />
              <button
                type="button"
                disabled={!manualText.trim()}
                onClick={() => handleTranscriptSubmitted(manualText)}
                className="min-h-[56px] px-4 rounded-2xl bg-harvest-700 disabled:bg-stone-300 text-white text-sm font-extrabold active:scale-95 transition shrink-0"
              >
                {c.analyzeBtn}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: TARGETED FOLLOW-UP FOR MISSING REQUIRED FIELD */}
        {stage === 'followup' && missingField && (
          <div className="space-y-4">
            {/* What we understood so far */}
            <div className="rounded-2xl bg-white border border-stone-200 p-3 space-y-2">
              <p className="text-xs font-extrabold text-stone-500">{c.understoodSoFar}</p>
              <div className="flex flex-wrap gap-2">
                {draft.crop && (
                  <span className="px-3 py-1 rounded-full bg-harvest-100 text-harvest-800 text-xs font-extrabold">
                    {getCropDisplayName(draft.crop, language)}
                  </span>
                )}
                {draft.quantity && (
                  <span className="px-3 py-1 rounded-full bg-harvest-100 text-harvest-800 text-xs font-extrabold">
                    {draft.quantity} {draft.unit}
                  </span>
                )}
                {draft.ratePerUnit && (
                  <span className="px-3 py-1 rounded-full bg-harvest-100 text-harvest-800 text-xs font-extrabold">
                    ₹{draft.ratePerUnit.toLocaleString('en-IN')}/{draft.unit}
                  </span>
                )}
                {draft.deductions.transport > 0 && (
                  <span className="px-3 py-1 rounded-full bg-amberwarm-100 text-amberwarm-700 text-xs font-extrabold">
                    Transport ₹{draft.deductions.transport}
                  </span>
                )}
              </div>
              {liveTranscript && (
                <p className="text-xs font-medium text-stone-500">“{liveTranscript}”</p>
              )}
            </div>

            {/* Targeted follow-up question */}
            <div className="rounded-3xl bg-amberwarm-50 border-2 border-amberwarm-500/50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amberwarm-500 text-stone-950 text-xs font-extrabold">
                  {c.followupBadge}
                </span>
                <button
                  type="button"
                  onClick={handleReplayAudio}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-amberwarm-700 px-2.5 py-1 rounded-xl bg-white border border-amberwarm-500/30"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {c.replayAudio}
                </button>
              </div>
              <p className="text-lg font-extrabold text-stone-900 leading-snug">
                {followupQuestion}
              </p>
            </div>

            {/* Quick crop chips if crop is missing */}
            {missingField === 'crop' && (
              <div className="flex flex-wrap gap-2">
                {QUICK_CROPS.slice(0, 6).map((cropName) => (
                  <button
                    key={cropName}
                    type="button"
                    onClick={() => handleTranscriptSubmitted(cropName)}
                    className="min-h-[48px] px-4 rounded-2xl bg-white border-2 border-harvest-600/30 text-sm font-extrabold text-harvest-900 active:scale-95 transition"
                  >
                    {getCropDisplayName(cropName, language)}
                  </button>
                ))}
              </div>
            )}

            {/* Answer by voice or text */}
            <button
              type="button"
              onClick={startMic}
              className={`w-full min-h-[60px] rounded-2xl flex items-center justify-center gap-2.5 text-base font-extrabold shadow transition active:scale-[0.98] ${
                isListening
                  ? 'bg-red-600 text-white'
                  : 'bg-harvest-700 text-white'
              }`}
            >
              {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              {isListening ? c.listeningStatus : c.speakReplyBtn}
            </button>

            {statusNotice && (
              <p className="text-xs font-bold text-amberwarm-700 px-1">{statusNotice}</p>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && manualText.trim()) {
                    handleTranscriptSubmitted(manualText);
                  }
                }}
                placeholder={c.textFallbackPlaceholder}
                className="flex-1 min-h-[56px] rounded-2xl border-2 border-stone-200 bg-white px-3.5 text-sm font-bold text-stone-900 focus:border-harvest-700 focus:outline-none"
              />
              <button
                type="button"
                disabled={!manualText.trim()}
                onClick={() => handleTranscriptSubmitted(manualText)}
                className="min-h-[56px] px-4 rounded-2xl bg-stone-900 disabled:bg-stone-300 text-white text-sm font-extrabold active:scale-95 transition"
              >
                OK
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  stopSpeaking();
                  onSaveDraft(draft);
                }}
                className="min-h-[56px] rounded-2xl bg-amberwarm-100 border-2 border-amberwarm-500/40 text-amberwarm-700 text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                {c.saveDraftBtn}
              </button>
              <button
                type="button"
                onClick={handleResetVoiceFlow}
                className="min-h-[56px] rounded-2xl bg-stone-200 text-stone-800 text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                {c.startOverBtn}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: SPOKEN & VISUAL CONFIRMATION BEFORE SAVING */}
        {stage === 'confirm' && (
          <div className="space-y-3.5">
            {/* Spoken summary card */}
            <div className="rounded-3xl bg-harvest-50 border-2 border-harvest-600/35 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-harvest-700 text-white text-[11px] font-extrabold">
                  {c.confirmBadge}
                </span>
                <button
                  type="button"
                  onClick={handleReplayAudio}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-harvest-800 px-2.5 py-1 rounded-xl bg-white border border-harvest-600/30"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {c.replayAudio}
                </button>
              </div>
              <p className="text-base font-bold text-stone-900 leading-relaxed">
                {confirmationSummary}
              </p>
            </div>

            {/* Step-by-step calculation breakdown */}
            <CalculationCard
              language={language}
              crop={draft.crop}
              quantity={draft.quantity}
              unit={draft.unit}
              ratePerUnit={draft.ratePerUnit}
              deductions={draft.deductions}
              actualReceived={draft.actualReceived}
            />

            {/* Voice confirm / voice correction listener */}
            <div className="rounded-2xl bg-white border border-stone-200 p-3 space-y-2">
              <p className="text-xs font-bold text-stone-600">{c.voiceCommandHint}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={startMic}
                  className={`flex-1 min-h-[56px] rounded-2xl flex items-center justify-center gap-2 text-sm font-extrabold transition active:scale-[0.98] ${
                    isListening
                      ? 'bg-red-600 text-white'
                      : 'bg-cream-200 text-stone-900 border border-stone-300'
                  }`}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-harvest-700" />}
                  {isListening ? c.listeningStatus : c.speakReplyBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setShowInlineEdit((prev) => !prev)}
                  className="min-h-[56px] px-4 rounded-2xl bg-white border-2 border-stone-200 text-stone-800 text-sm font-extrabold flex items-center gap-1.5"
                >
                  <Edit3 className="w-4 h-4" />
                  {showInlineEdit ? c.hideEditBtn : c.editDetailsBtn}
                </button>
              </div>

              {statusNotice && (
                <p className="text-xs font-bold text-amberwarm-700">{statusNotice}</p>
              )}
            </div>

            {/* Inline quick edit fields */}
            {showInlineEdit && (
              <div className="rounded-2xl bg-white border-2 border-stone-200 p-3.5 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="text-xs font-bold text-stone-600">{c.cropLabel}</span>
                    <select
                      value={draft.crop}
                      onChange={(e) => setDraft({ ...draft, crop: e.target.value })}
                      className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-3 text-sm font-bold"
                    >
                      {QUICK_CROPS.map((crop) => (
                        <option key={crop} value={crop}>
                          {getCropDisplayName(crop, language)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-stone-600">{c.qtyLabel}</span>
                    <div className="mt-1 flex gap-1">
                      <input
                        type="number"
                        min={0}
                        value={draft.quantity ?? ''}
                        onChange={(e) =>
                          setDraft({ ...draft, quantity: Number(e.target.value) || 0 })
                        }
                        className="w-full min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-2.5 text-sm font-bold"
                      />
                      <select
                        value={draft.unit}
                        onChange={(e) =>
                          setDraft({ ...draft, unit: e.target.value as SaleUnit })
                        }
                        className="min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-2 text-xs font-bold"
                      >
                        <option value="quintal">Quintal</option>
                        <option value="kg">kg</option>
                      </select>
                    </div>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="text-xs font-bold text-stone-600">{c.rateLabel}</span>
                    <input
                      type="number"
                      min={0}
                      value={draft.ratePerUnit ?? ''}
                      onChange={(e) =>
                        setDraft({ ...draft, ratePerUnit: Number(e.target.value) || 0 })
                      }
                      className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-3 text-sm font-bold"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-stone-600">{c.transportLabel}</span>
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
                      className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-3 text-sm font-bold"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="text-xs font-bold text-stone-600">{c.labourLabel}</span>
                    <input
                      type="number"
                      min={0}
                      value={draft.deductions.labour}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          deductions: {
                            ...draft.deductions,
                            labour: Math.max(0, Number(e.target.value) || 0),
                          },
                        })
                      }
                      className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-2.5 text-sm font-bold"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-stone-600">{c.commissionLabel}</span>
                    <input
                      type="number"
                      min={0}
                      value={draft.deductions.commission}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          deductions: {
                            ...draft.deductions,
                            commission: Math.max(0, Number(e.target.value) || 0),
                          },
                        })
                      }
                      className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-2.5 text-sm font-bold"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-stone-600">{c.receivedLabel}</span>
                    <input
                      type="number"
                      min={0}
                      value={draft.actualReceived}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          actualReceived: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-2.5 text-sm font-bold"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-bold text-stone-600">{c.mandiLabel}</span>
                  <input
                    type="text"
                    value={draft.buyerOrMandi}
                    onChange={(e) => setDraft({ ...draft, buyerOrMandi: e.target.value })}
                    className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 bg-cream-50 px-3 text-sm font-bold"
                  />
                </label>
              </div>
            )}

            {/* Confirm & Save / Draft / Cancel */}
            <button
              type="button"
              disabled={!draft.crop || !draft.quantity || !draft.ratePerUnit}
              onClick={() => {
                stopListening();
                stopSpeaking();
                onConfirmSave(draft);
              }}
              className="w-full min-h-[60px] rounded-2xl bg-harvest-700 hover:bg-harvest-800 disabled:bg-stone-300 text-white text-lg font-extrabold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition"
            >
              <CheckCircle2 className="w-6 h-6" strokeWidth={2.5} />
              {c.confirmSaveBtn}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  stopSpeaking();
                  onSaveDraft(draft);
                }}
                className="min-h-[56px] rounded-2xl bg-amberwarm-100 border-2 border-amberwarm-500/40 text-amberwarm-700 text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                {c.saveDraftBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  stopSpeaking();
                  onClose();
                }}
                className="min-h-[56px] rounded-2xl bg-stone-200 text-stone-800 text-sm font-extrabold"
              >
                {c.cancelBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
