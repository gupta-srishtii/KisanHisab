import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Mic,
  MicOff,
  Wallet,
  X,
} from 'lucide-react';
import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import { PHASE3_COPY } from '../i18n/phase3Translations';
import { getCropDisplayName, TRANSLATIONS } from '../i18n/translations';
import { formatINR } from '../store/salesStore';
import type { AppLanguage, Sale, SaleStatus } from '../types/sale';
import {
  isSpeechRecognitionSupported,
  startVoiceRecognition,
  type SpeechRecognitionInstance,
} from '../utils/speech';
import { normalizeNumberWords } from '../utils/voiceParser';

interface PaymentModalProps {
  isOpen: boolean;
  language: AppLanguage;
  sales: Sale[];
  initialSaleId?: string | null;
  onSavePayment: (id: string, actualReceived: number, status: SaleStatus) => void;
  onClose: () => void;
}

const STATUS_PRIORITY: Record<SaleStatus, number> = {
  pending: 0,
  partial: 1,
  mismatch: 2,
  paid: 3,
  draft: 4,
};

export function PaymentModal({
  isOpen,
  language,
  sales,
  initialSaleId = null,
  onSavePayment,
  onClose,
}: PaymentModalProps) {
  const t = TRANSLATIONS[language];
  const p = PHASE3_COPY[language].payments;

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(initialSaleId);
  const [amountInput, setAmountInput] = useState<string>('');
  const [diffMode, setDiffMode] = useState<'partial' | 'mismatch'>('partial');
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      setIsListening(false);
      return;
    }
    setSelectedSaleId(initialSaleId);
    if (initialSaleId) {
      const target = sales.find((s) => s.id === initialSaleId);
      if (target) {
        setAmountInput(target.actualReceived > 0 ? String(target.actualReceived) : '');
        setDiffMode(target.status === 'mismatch' ? 'mismatch' : 'partial');
      }
    } else {
      setAmountInput('');
    }
  }, [isOpen, initialSaleId, sales]);

  if (!isOpen) return null;

  const confirmedSales = sales
    .filter((s) => s.status !== 'draft')
    .sort((a, b) => STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]);

  const activeSale = selectedSaleId
    ? confirmedSales.find((s) => s.id === selectedSaleId) ?? null
    : null;

  const handleSelectSale = (sale: Sale) => {
    setSelectedSaleId(sale.id);
    setAmountInput(sale.actualReceived > 0 ? String(sale.actualReceived) : '');
    setDiffMode(sale.status === 'mismatch' ? 'mismatch' : 'partial');
  };

  const handleVoiceAmount = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    if (!isSpeechRecognitionSupported()) return;

    setIsListening(true);
    recognitionRef.current = startVoiceRecognition({
      language,
      onInterim: () => { },
      onFinal: (text) => {
        setIsListening(false);
        recognitionRef.current = null;
        const normalized = normalizeNumberWords(text);
        const numMatch = normalized.match(/(\d+)/);
        if (numMatch?.[1]) {
          setAmountInput(numMatch[1]);
        }
      },
      onError: () => {
        setIsListening(false);
        recognitionRef.current = null;
      },
      onEnd: () => setIsListening(false),
    });
  };

  const receivedVal = Math.max(0, Math.round(Number(amountInput) || 0));
  const expectedVal = activeSale?.expectedPayment ?? 0;
  const diffAbs = Math.abs(expectedVal - receivedVal);

  let derivedStatus: SaleStatus = 'pending';
  if (activeSale) {
    if (receivedVal === expectedVal && expectedVal > 0) {
      derivedStatus = 'paid';
    } else if (receivedVal === 0) {
      derivedStatus = 'pending';
    } else if (receivedVal > expectedVal) {
      derivedStatus = 'mismatch';
    } else {
      derivedStatus = diffMode;
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="absolute inset-0 z-40 bg-stone-950/60 dark:bg-black/75 backdrop-blur-[2px] flex items-end justify-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-[92%] overflow-y-auto rounded-t-3xl bg-cream-50 dark:bg-forest-850 border-t-2 border-amber-300/70 dark:border-forest-700 p-5 pb-6 shadow-2xl space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {activeSale && !initialSaleId && (
              <button
                type="button"
                onClick={() => setSelectedSaleId(null)}
                aria-label={p.backToList}
                className="min-w-[44px] min-h-[44px] rounded-2xl bg-cream-200 dark:bg-forest-800 text-stone-800 dark:text-forest-50 flex items-center justify-center active:scale-95 transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <span className="w-11 h-11 rounded-2xl bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" strokeWidth={2.4} />
            </span>
            <h2 className="text-xl font-extrabold text-stone-900 dark:text-forest-50 truncate">
              {p.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeBtn}
            className="min-w-[48px] min-h-[48px] rounded-2xl bg-stone-200/80 dark:bg-forest-800 text-stone-800 dark:text-forest-50 flex items-center justify-center active:scale-95 transition shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* VIEW 1: PAYMENTS LIST (Pending / Partial / Mismatch first) */}
        {!activeSale && (
          <div className="space-y-3">
            {confirmedSales.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-forest-800 border-2 border-stone-200 dark:border-forest-700 p-8 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-300 flex items-center justify-center mx-auto">
                  <Wallet className="w-8 h-8" strokeWidth={2.3} />
                </div>
                <p className="text-lg font-extrabold text-stone-800 dark:text-forest-50">
                  {EMPTY_AND_PROFILE_COPY[language].paymentsNoPendingYet}
                </p>
              </div>
            ) : (
              <>
                {confirmedSales.every(
                  (s) => s.status === 'paid' && s.actualReceived === s.expectedPayment
                ) && (
                  <div className="rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-4 py-3 text-sm font-extrabold text-harvest-900 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    {p.allSettled}
                  </div>
                )}

                {confirmedSales.map((sale) => {
                  const balance = Math.max(0, sale.expectedPayment - sale.actualReceived);
                  const isPaid = sale.status === 'paid' && balance === 0;
                  const isMismatch = sale.status === 'mismatch';

                  return (
                    <button
                      key={sale.id}
                      type="button"
                      onClick={() => handleSelectSale(sale)}
                      className={`w-full rounded-3xl bg-white dark:bg-forest-800 border-2 p-4 text-left shadow-sm active:scale-[0.98] transition flex items-center justify-between gap-3 ${
                        isPaid
                          ? 'border-stone-200 dark:border-forest-700 opacity-85'
                          : isMismatch
                          ? 'border-red-300 dark:border-red-800/70'
                          : 'border-amberwarm-500/50 dark:border-amber-600/50'
                        }`}
                    >
                      <div className="min-w-0">
                        <p className="text-lg font-extrabold text-stone-900 dark:text-forest-50 truncate">
                          {getCropDisplayName(sale.crop, language)}
                        </p>
                        <p className="text-xs font-bold text-stone-500 dark:text-forest-200 truncate">
                          {sale.buyerOrMandi} • {sale.saleDate}
                        </p>
                        <span
                          className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            isPaid
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300'
                              : isMismatch
                              ? 'bg-red-100 dark:bg-red-950/50 text-red-800 dark:text-red-300'
                              : 'bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-300'
                            }`}
                        >
                          {t.statusLabels[sale.status]}
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-stone-500 dark:text-forest-200">
                          {t.history.expectedLabel}
                        </p>
                        <p className="text-xl font-extrabold text-stone-900 dark:text-forest-50">
                          {formatINR(sale.expectedPayment)}
                        </p>
                        {!isPaid && (
                          <p
                            className={`text-sm font-extrabold mt-0.5 ${
                              isMismatch ? 'text-red-700 dark:text-red-300' : 'text-amberwarm-700 dark:text-amber-300'
                            }`}
                          >
                            {formatINR(balance)}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* VIEW 2: UPDATE PAYMENT FOR SELECTED SALE */}
        {activeSale && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-white dark:bg-forest-800 border-2 border-stone-200 dark:border-forest-700 p-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-lg font-extrabold text-stone-900 dark:text-forest-50 truncate">
                  {getCropDisplayName(activeSale.crop, language)}
                </p>
                <p className="text-xs font-bold text-stone-500 dark:text-forest-200 truncate">
                  {activeSale.buyerOrMandi}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-bold text-stone-500 dark:text-forest-200">
                  {t.history.expectedLabel}
                </p>
                <p className="text-2xl font-extrabold text-harvest-800 dark:text-emerald-300">
                  {formatINR(activeSale.expectedPayment)}
                </p>
              </div>
            </div>

            {/* Amount Received Input + Voice Mic */}
            <div className="space-y-2">
              <label
                htmlFor="payment-received-input"
                className="block text-sm font-extrabold text-stone-800 dark:text-forest-50"
              >
                {p.enterReceived}
              </label>

              <div className="flex gap-2">
                <div className="flex-1 flex items-center rounded-2xl bg-white dark:bg-forest-800 border-2 border-stone-300 dark:border-forest-700 focus-within:border-harvest-700 dark:focus-within:border-emerald-400 px-3.5">
                  <span className="text-xl font-extrabold text-stone-500 dark:text-forest-200 pr-2">₹</span>
                  <input
                    id="payment-received-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[60px] bg-transparent text-2xl font-extrabold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/70 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleVoiceAmount}
                  aria-label={p.speakAmountHint}
                  className={`min-w-[60px] min-h-[60px] rounded-2xl flex items-center justify-center shadow transition active:scale-95 ${
                    isListening
                      ? 'bg-red-600 text-white'
                      : 'bg-harvest-700 dark:bg-harvest-600 text-white'
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-6 h-6" />
                  ) : (
                    <Mic className="w-6 h-6" />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setAmountInput(String(activeSale.expectedPayment))}
                className="w-full min-h-[52px] rounded-2xl bg-harvest-50 dark:bg-emerald-950/45 border-2 border-harvest-600/30 dark:border-emerald-700/60 text-harvest-800 dark:text-emerald-200 text-sm font-extrabold active:scale-[0.98] transition"
              >
                {p.fullAmountBtn} ({formatINR(activeSale.expectedPayment)})
              </button>
            </div>

            {/* Partial vs Mismatch Choice when 0 < received < expected */}
            {receivedVal > 0 && receivedVal < expectedVal && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDiffMode('partial')}
                  className={`min-h-[52px] rounded-2xl px-2.5 text-xs font-extrabold border-2 transition ${
                    diffMode === 'partial'
                      ? 'bg-amberwarm-500 text-stone-950 border-amberwarm-600'
                      : 'bg-white dark:bg-forest-800 text-stone-700 dark:text-forest-200 border-stone-200 dark:border-forest-700'
                  }`}
                >
                  {p.partialChoice}
                </button>
                <button
                  type="button"
                  onClick={() => setDiffMode('mismatch')}
                  className={`min-h-[52px] rounded-2xl px-2.5 text-xs font-extrabold border-2 transition ${
                    diffMode === 'mismatch'
                      ? 'bg-red-600 text-white border-red-700'
                      : 'bg-white dark:bg-forest-800 text-stone-700 dark:text-forest-200 border-stone-200 dark:border-forest-700'
                  }`}
                >
                  {p.mismatchChoice}
                </button>
              </div>
            )}

            {/* Simple Visual Comparison Card */}
            <div
              className={`rounded-3xl border-2 p-4 space-y-1.5 ${
                derivedStatus === 'paid'
                  ? 'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-400 dark:border-emerald-700'
                  : derivedStatus === 'mismatch'
                  ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800'
                  : 'bg-amberwarm-50 dark:bg-amber-950/35 border-amberwarm-500/40 dark:border-amber-600/45'
                }`}
            >
              <div className="flex items-center gap-2 font-extrabold text-base">
                {derivedStatus === 'paid' ? (
                  <CheckCircle2 className="w-5 h-5 text-harvest-700 dark:text-emerald-300 shrink-0" />
                ) : derivedStatus === 'mismatch' ? (
                  <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-300 shrink-0" />
                ) : (
                  <Clock className="w-5 h-5 text-amberwarm-700 dark:text-amber-300 shrink-0" />
                )}
                <span
                  className={
                    derivedStatus === 'paid'
                      ? 'text-harvest-900 dark:text-emerald-200'
                      : derivedStatus === 'mismatch'
                      ? 'text-red-900 dark:text-red-200'
                      : 'text-amberwarm-700 dark:text-amber-200'
                  }
                >
                  {derivedStatus === 'paid'
                    ? p.statusComplete
                    : derivedStatus === 'mismatch'
                      ? p.statusMismatch(formatINR(diffAbs))
                      : p.statusPartial(formatINR(diffAbs))}
                </span>
              </div>
              {derivedStatus === 'mismatch' && (
                <p className="text-xs font-semibold text-red-800 dark:text-red-200 pl-7">
                  {p.checkMandiNote}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onSavePayment(activeSale.id, receivedVal, derivedStatus);
                if (initialSaleId) {
                  onClose();
                } else {
                  setSelectedSaleId(null);
                }
              }}
              className="w-full min-h-[60px] rounded-3xl bg-harvest-700 hover:bg-harvest-800 dark:bg-harvest-600 dark:hover:bg-harvest-700 text-white text-lg font-extrabold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition"
            >
              <Check className="w-6 h-6" strokeWidth={2.8} />
              {p.savePaymentBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
