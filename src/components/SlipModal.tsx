import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  GitCompare,
  Image as ImageIcon,
  Mic,
  MicOff,
  Sparkles,
  X,
} from 'lucide-react';
import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import { PHASE3_COPY } from '../i18n/phase3Translations';
import {
  getCropDisplayName,
  QUICK_CROPS,
  TRANSLATIONS,
} from '../i18n/translations';
import { formatINR, type SaveSalePayload } from '../store/salesStore';
import type { AppLanguage, Sale, SaleUnit } from '../types/sale';
import { calculateSaleTotals, getTodayISODate } from '../utils/calculations';
import {
  generateSampleMandiSlipDataUrl,
  runSlipOcr,
  type SlipMissingField,
} from '../utils/slipOcr';
import {
  isSpeechRecognitionSupported,
  startVoiceRecognition,
  type SpeechRecognitionInstance,
} from '../utils/speech';
import { normalizeNumberWords, parseVoiceTranscript } from '../utils/voiceParser';

interface SlipModalProps {
  isOpen: boolean;
  language: AppLanguage;
  sales: Sale[];
  onClose: () => void;
  onSaveNewSale: (payload: SaveSalePayload) => void;
  onUpdateExistingSale: (payload: SaveSalePayload) => void;
}

type SlipStage = 'pick' | 'scanning' | 'review' | 'compare';

export function SlipModal({
  isOpen,
  language,
  sales,
  onClose,
  onSaveNewSale,
  onUpdateExistingSale,
}: SlipModalProps) {
  const t = TRANSLATIONS[language];
  const s = PHASE3_COPY[language].slip;

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [stage, setStage] = useState<SlipStage>('pick');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [crop, setCrop] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [unit, setUnit] = useState<SaleUnit>('quintal');
  const [ratePerUnit, setRatePerUnit] = useState<string>('');
  const [buyerOrMandi, setBuyerOrMandi] = useState<string>('');
  const [transport, setTransport] = useState<string>('0');
  const [labour, setLabour] = useState<string>('0');
  const [commission, setCommission] = useState<string>('0');
  const [other, setOther] = useState<string>('0');
  const [actualReceived, setActualReceived] = useState<string>('');
  const [unreadableFields, setUnreadableFields] = useState<SlipMissingField[]>([]);
  const [isListening, setIsListening] = useState(false);

  const [compareSaleId, setCompareSaleId] = useState<string>('');

  useEffect(() => {
    if (!isOpen) {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      setIsListening(false);
      return;
    }
    setStage('pick');
    setPreviewUrl('');
    setProgress(0);
    setErrorMsg(null);
    setCrop('');
    setQuantity('');
    setUnit('quintal');
    setRatePerUnit('');
    setBuyerOrMandi('');
    setTransport('0');
    setLabour('0');
    setCommission('0');
    setOther('0');
    setActualReceived('');
    setUnreadableFields([]);
    setCompareSaleId('');
  }, [isOpen]);

  if (!isOpen) return null;

  const confirmedSales = sales.filter((item) => item.status !== 'draft');

  const processSlipImage = async (source: File | string, preview: string) => {
    setPreviewUrl(preview);
    setStage('scanning');
    setProgress(5);
    setErrorMsg(null);

    try {
      const parsed = await runSlipOcr(source, setProgress);
      setCrop(parsed.crop ?? '');
      setQuantity(parsed.quantity !== null ? String(parsed.quantity) : '');
      setUnit(parsed.unit);
      setRatePerUnit(parsed.ratePerUnit !== null ? String(parsed.ratePerUnit) : '');
      setBuyerOrMandi(parsed.buyerOrMandi);
      setTransport(String(parsed.deductions.transport));
      setLabour(String(parsed.deductions.labour));
      setCommission(String(parsed.deductions.commission));
      setOther(String(parsed.deductions.other));
      setActualReceived(
        parsed.actualReceived !== null ? String(parsed.actualReceived) : ''
      );
      setUnreadableFields(parsed.unreadableFields);

      // Pre-select best matching saved sale if crop matches
      if (parsed.crop) {
        const match = confirmedSales.find(
          (item) => item.crop.toLowerCase() === parsed.crop?.toLowerCase()
        );
        if (match) setCompareSaleId(match.id);
      } else if (confirmedSales[0]) {
        setCompareSaleId(confirmedSales[0].id);
      }

      setStage('review');
    } catch {
      setErrorMsg(s.unreadableWarning);
      setUnreadableFields(['crop', 'quantity', 'ratePerUnit', 'actualReceived']);
      setStage('review');
    }
  };

  const handleFilePicked = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === 'string' ? reader.result : '';
      void processSlipImage(file, url);
    };
    reader.readAsDataURL(file);
  };

  const handleSampleSlip = () => {
    const dataUrl = generateSampleMandiSlipDataUrl();
    if (!dataUrl) return;
    void processSlipImage(dataUrl, dataUrl);
  };

  const handleVoiceFill = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    if (!isSpeechRecognitionSupported()) return;

    setIsListening(true);
    recognitionRef.current = startVoiceRecognition({
      language,
      onInterim: () => {},
      onFinal: (text) => {
        setIsListening(false);
        recognitionRef.current = null;
        const patch = parseVoiceTranscript(text);
        if (patch.crop) setCrop(patch.crop);
        if (patch.quantity) setQuantity(String(patch.quantity));
        if (patch.unit) setUnit(patch.unit);
        if (patch.ratePerUnit) setRatePerUnit(String(patch.ratePerUnit));
        if (patch.deductions?.transport !== undefined) {
          setTransport(String(patch.deductions.transport));
        }
        if (patch.deductions?.labour !== undefined) {
          setLabour(String(patch.deductions.labour));
        }
        if (patch.actualReceived !== undefined) {
          setActualReceived(String(patch.actualReceived));
        } else if (actualReceived === '') {
          const n = normalizeNumberWords(text).match(/(\d+)/);
          if (n?.[1] && crop && quantity && ratePerUnit) {
            setActualReceived(n[1]);
          }
        }
      },
      onError: () => {
        setIsListening(false);
        recognitionRef.current = null;
      },
      onEnd: () => setIsListening(false),
    });
  };

  const qtyNum = Number(quantity) || 0;
  const rateNum = Number(ratePerUnit) || 0;
  const paidNum = Math.max(0, Number(actualReceived) || 0);
  const deductionsObj = {
    transport: Math.max(0, Number(transport) || 0),
    labour: Math.max(0, Number(labour) || 0),
    commission: Math.max(0, Number(commission) || 0),
    other: Math.max(0, Number(other) || 0),
  };
  const slipTotals = calculateSaleTotals(qtyNum, rateNum, deductionsObj, paidNum);
  const canConfirm = Boolean(crop.trim()) && qtyNum > 0 && rateNum > 0;

  const comparedSale = confirmedSales.find((item) => item.id === compareSaleId) ?? null;

  const isFieldWarning = (field: SlipMissingField, emptyCheck: boolean) =>
    unreadableFields.includes(field) && emptyCheck;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-40 bg-stone-950/60 dark:bg-black/75 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-xl max-h-[92dvh] md:max-h-[86dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl bg-cream-50 dark:bg-forest-850 border-t-2 md:border-2 border-amber-300/70 dark:border-forest-700 p-5 pb-6 shadow-2xl space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-harvest-700 text-white flex items-center justify-center shrink-0">
              <Camera className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-stone-900 dark:text-forest-50 truncate">
              {t.modals.slipTitle}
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

        {/* Hidden file inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFilePicked(e.target.files?.[0])}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFilePicked(e.target.files?.[0])}
        />

        {/* STAGE 1: PICK PHOTO OR SAMPLE SLIP */}
        {stage === 'pick' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="w-full min-h-[72px] rounded-3xl bg-harvest-700 hover:bg-harvest-800 dark:bg-harvest-600 dark:hover:bg-harvest-700 text-white px-5 flex items-center gap-4 text-lg font-extrabold shadow-lg active:scale-[0.98] transition"
            >
              <Camera className="w-7 h-7 shrink-0" strokeWidth={2.5} />
              <span>{s.takePhotoBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="w-full min-h-[68px] rounded-3xl bg-white dark:bg-forest-800 border-2 border-stone-200 dark:border-forest-700 text-stone-900 dark:text-forest-50 px-5 flex items-center gap-4 text-lg font-extrabold shadow-sm active:scale-[0.98] transition"
            >
              <ImageIcon className="w-7 h-7 text-harvest-700 dark:text-emerald-400 shrink-0" strokeWidth={2.4} />
              <span>{s.uploadGalleryBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleSampleSlip}
              className="w-full min-h-[60px] rounded-3xl bg-amberwarm-50 dark:bg-amber-950/30 hover:bg-amberwarm-100 dark:hover:bg-amber-950/50 border-2 border-amberwarm-500/45 dark:border-amber-500/40 text-stone-900 dark:text-amber-100 px-5 flex items-center justify-center gap-2.5 text-base font-extrabold active:scale-[0.98] transition"
            >
              <Sparkles className="w-5 h-5 text-amberwarm-700 dark:text-amber-400 shrink-0" />
              <span>{s.sampleSlipBtn}</span>
            </button>
          </div>
        )}

        {/* STAGE 2: OCR SCANNING PROGRESS */}
        {stage === 'scanning' && (
          <div className="space-y-4 py-2">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Mandi slip preview"
                className="w-full max-h-56 object-contain rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-900"
              />
            )}
            <div className="rounded-2xl bg-white dark:bg-forest-800 border-2 border-harvest-600/30 dark:border-emerald-700/60 p-4 space-y-2.5">
              <p className="text-base font-extrabold text-harvest-900 dark:text-emerald-200 text-center">
                {s.scanningLabel(progress)}
              </p>
              <div className="w-full h-3.5 rounded-full bg-cream-200 dark:bg-forest-900 overflow-hidden">
                <div
                  className="h-full bg-harvest-700 dark:bg-emerald-500 transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3: REVIEW & CONFIRM EXTRACTED VALUES */}
        {stage === 'review' && (
          <div className="space-y-3.5">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Scanned mandi slip"
                className="w-full max-h-40 object-contain rounded-2xl border border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-900"
              />
            )}

            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold text-stone-900 dark:text-forest-50">
                {s.confirmHeading}
              </p>
              <button
                type="button"
                onClick={handleVoiceFill}
                className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-extrabold inline-flex items-center gap-1.5 ${
                  isListening
                    ? 'bg-red-600 text-white'
                    : 'bg-harvest-100 dark:bg-emerald-950/60 text-harvest-900 dark:text-emerald-200'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {t.voice.fixByVoiceBtn}
              </button>
            </div>

            {errorMsg && (
              <p className="text-xs font-extrabold text-amberwarm-700 dark:text-amber-300 bg-amberwarm-50 dark:bg-amber-950/40 border border-amberwarm-500/40 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            {/* Crop */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.cropLabel}</label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className={`w-full min-h-[50px] rounded-2xl border-2 px-3 text-sm font-extrabold text-stone-900 dark:text-forest-50 ${
                  isFieldWarning('crop', !crop)
                    ? 'border-amberwarm-600 bg-amberwarm-50 dark:bg-amber-950/35'
                    : 'border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800'
                }`}
              >
                <option value="">—</option>
                {QUICK_CROPS.map((item) => (
                  <option key={item} value={item}>
                    {getCropDisplayName(item, language)}
                  </option>
                ))}
              </select>
              {isFieldWarning('crop', !crop) && (
                <p className="text-xs font-bold text-amberwarm-700 dark:text-amber-300 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {s.unreadableWarning}
                </p>
              )}
            </div>

            {/* Quantity & Rate */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.qtyLabel}</label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    min={0}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="?"
                    className={`w-full min-h-[50px] rounded-2xl border-2 px-3 text-base font-extrabold text-stone-900 dark:text-forest-50 ${
                      isFieldWarning('quantity', !quantity)
                        ? 'border-amberwarm-600 bg-amberwarm-50 dark:bg-amber-950/35'
                        : 'border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800'
                    }`}
                  />
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as SaleUnit)}
                    className="min-h-[50px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2 text-xs font-bold text-stone-900 dark:text-forest-50"
                  >
                    <option value="quintal">{t.units.quintal}</option>
                    <option value="kg">{t.units.kg}</option>
                  </select>
                </div>
                {isFieldWarning('quantity', !quantity) && (
                  <p className="text-[11px] font-bold text-amberwarm-700 dark:text-amber-300">
                    {s.unreadableWarning}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.rateLabel}</label>
                <input
                  type="number"
                  min={0}
                  value={ratePerUnit}
                  onChange={(e) => setRatePerUnit(e.target.value)}
                  placeholder="?"
                  className={`w-full min-h-[50px] rounded-2xl border-2 px-3 text-base font-extrabold text-stone-900 dark:text-forest-50 ${
                    isFieldWarning('ratePerUnit', !ratePerUnit)
                      ? 'border-amberwarm-600 bg-amberwarm-50 dark:bg-amber-950/35'
                      : 'border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800'
                  }`}
                />
                {isFieldWarning('ratePerUnit', !ratePerUnit) && (
                  <p className="text-[11px] font-bold text-amberwarm-700 dark:text-amber-300">
                    {s.unreadableWarning}
                  </p>
                )}
              </div>
            </div>

            {/* Deductions & Paid Amount */}
            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="text-[11px] font-bold text-stone-600 dark:text-forest-200">{t.salesTab.transport}</span>
                <input
                  type="number"
                  min={0}
                  value={transport}
                  onChange={(e) => setTransport(e.target.value)}
                  className="mt-1 w-full min-h-[46px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-stone-600 dark:text-forest-200">{t.salesTab.labour}</span>
                <input
                  type="number"
                  min={0}
                  value={labour}
                  onChange={(e) => setLabour(e.target.value)}
                  className="mt-1 w-full min-h-[46px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-stone-600 dark:text-forest-200">{t.salesTab.commission}</span>
                <input
                  type="number"
                  min={0}
                  value={commission}
                  onChange={(e) => setCommission(e.target.value)}
                  className="mt-1 w-full min-h-[46px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-600 dark:text-forest-200">
                {t.salesTab.receivedLabel}
              </label>
              <input
                type="number"
                min={0}
                value={actualReceived}
                onChange={(e) => setActualReceived(e.target.value)}
                placeholder="?"
                className={`w-full min-h-[50px] rounded-2xl border-2 px-3 text-base font-extrabold text-stone-900 dark:text-forest-50 ${
                  isFieldWarning('actualReceived', actualReceived === '')
                    ? 'border-amberwarm-600 bg-amberwarm-50 dark:bg-amber-950/35'
                    : 'border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800'
                }`}
              />
              {isFieldWarning('actualReceived', actualReceived === '') && (
                <p className="text-[11px] font-bold text-amberwarm-700 dark:text-amber-300 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {s.unreadableWarning}
                </p>
              )}
            </div>

            {/* Action Choices */}
            <div className="space-y-2.5 pt-1">
              {confirmedSales.length === 0 && (
                <p className="text-xs font-bold text-stone-600 dark:text-forest-200 bg-cream-200/70 dark:bg-forest-800 rounded-xl px-3 py-2 text-center">
                  {EMPTY_AND_PROFILE_COPY[language].slipNoSavedSalesNote}
                </p>
              )}

              {confirmedSales.length > 0 && (
                <button
                  type="button"
                  disabled={!canConfirm}
                  onClick={() => {
                    if (!compareSaleId && confirmedSales[0]) {
                      setCompareSaleId(confirmedSales[0].id);
                    }
                    setStage('compare');
                  }}
                  className="w-full min-h-[58px] rounded-2xl bg-amberwarm-500 hover:bg-amberwarm-600 disabled:bg-stone-300 dark:disabled:bg-forest-700 text-stone-950 text-base font-extrabold flex items-center justify-center gap-2 shadow active:scale-[0.98] transition"
                >
                  <GitCompare className="w-5 h-5" />
                  {s.compareExistingBtn}
                </button>
              )}

              <button
                type="button"
                disabled={!canConfirm}
                onClick={() => {
                  onSaveNewSale({
                    crop,
                    quantity: qtyNum,
                    unit,
                    ratePerUnit: rateNum,
                    saleDate: getTodayISODate(),
                    buyerOrMandi: buyerOrMandi || 'Mandi Slip',
                    deductions: deductionsObj,
                    actualReceived: paidNum,
                    rawTranscript: 'Scanned from mandi slip',
                    isDraft: false,
                  });
                  onClose();
                }}
                className="w-full min-h-[58px] rounded-2xl bg-harvest-700 hover:bg-harvest-800 dark:bg-harvest-600 dark:hover:bg-harvest-700 disabled:bg-stone-300 dark:disabled:bg-forest-700 text-white text-base font-extrabold flex items-center justify-center gap-2 shadow active:scale-[0.98] transition"
              >
                <Check className="w-5 h-5" strokeWidth={2.6} />
                {s.saveNewBtn}
              </button>

              <button
                type="button"
                onClick={() => setStage('pick')}
                className="w-full min-h-[46px] text-xs font-bold text-stone-500 dark:text-forest-200 underline underline-offset-2"
              >
                {s.scanAnotherBtn}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4: SIDE-BY-SIDE COMPARISON WITH EXISTING SAVED SALE */}
        {stage === 'compare' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-stone-600 dark:text-forest-200">
                {s.pickSavedSale}
              </label>
              <select
                value={compareSaleId}
                onChange={(e) => setCompareSaleId(e.target.value)}
                className="w-full min-h-[50px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-3 text-sm font-extrabold text-stone-900 dark:text-forest-50"
              >
                {confirmedSales.map((item) => (
                  <option key={item.id} value={item.id}>
                    {getCropDisplayName(item.crop, language)} — {item.quantity}{' '}
                    {t.units[item.unit]} ({formatINR(item.expectedPayment)})
                  </option>
                ))}
              </select>
            </div>

            {comparedSale && (
              <div className="rounded-3xl bg-white dark:bg-forest-800 border-2 border-stone-200 dark:border-forest-700 overflow-hidden shadow-sm">
                <div className="grid grid-cols-3 bg-cream-200/70 dark:bg-forest-900 px-3.5 py-2.5 text-xs font-extrabold text-stone-700 dark:text-forest-200">
                  <span />
                  <span className="text-right">{s.savedCol}</span>
                  <span className="text-right">{s.slipCol}</span>
                </div>

                {[
                  {
                    label: t.salesTab.qtyLabel,
                    saved: `${comparedSale.quantity} ${t.units[comparedSale.unit]}`,
                    slip: `${qtyNum} ${t.units[unit]}`,
                    diff: comparedSale.quantity !== qtyNum,
                  },
                  {
                    label: t.salesTab.rateLabel,
                    saved: formatINR(comparedSale.ratePerUnit),
                    slip: formatINR(rateNum),
                    diff: comparedSale.ratePerUnit !== rateNum,
                  },
                  {
                    label: t.voice.deductionsRowLabel,
                    saved: formatINR(comparedSale.totalDeductions),
                    slip: formatINR(slipTotals.totalDeductions),
                    diff: comparedSale.totalDeductions !== slipTotals.totalDeductions,
                  },
                  {
                    label: t.history.receivedLabel,
                    saved: formatINR(comparedSale.actualReceived),
                    slip: formatINR(paidNum),
                    diff: comparedSale.actualReceived !== paidNum,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className={`grid grid-cols-3 px-3.5 py-3 border-t border-stone-100 dark:border-forest-700 text-xs sm:text-sm items-center ${
                      row.diff ? 'bg-amberwarm-50/70 dark:bg-amber-950/30' : ''
                    }`}
                  >
                    <span className="font-bold text-stone-700 dark:text-forest-200">{row.label}</span>
                    <span className="text-right font-extrabold text-stone-900 dark:text-forest-50">
                      {row.saved}
                    </span>
                    <span
                      className={`text-right font-extrabold ${
                        row.diff ? 'text-amberwarm-700 dark:text-amber-300' : 'text-harvest-700 dark:text-emerald-300'
                      }`}
                    >
                      {row.slip}
                    </span>
                  </div>
                ))}

                {/* Expected / Paid Difference Summary */}
                <div className="border-t-2 border-stone-200 dark:border-forest-700 px-3.5 py-3 bg-cream-50 dark:bg-forest-900 flex items-center justify-between">
                  {comparedSale.expectedPayment === slipTotals.expectedPayment &&
                  comparedSale.actualReceived === paidNum ? (
                    <span className="text-sm font-extrabold text-harvest-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {s.noDiff}
                    </span>
                  ) : (
                    <>
                      <span className="text-sm font-extrabold text-amberwarm-700 dark:text-amber-300">
                        {s.diffLabel}
                      </span>
                      <span className="text-lg font-extrabold text-stone-900 dark:text-forest-50">
                        {formatINR(
                          Math.abs(comparedSale.expectedPayment - slipTotals.expectedPayment) +
                            (comparedSale.expectedPayment === slipTotals.expectedPayment
                              ? Math.abs(comparedSale.actualReceived - paidNum)
                              : 0)
                        )}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {comparedSale && (
              <button
                type="button"
                onClick={() => {
                  const hasExpectedDiff =
                    comparedSale.expectedPayment !== slipTotals.expectedPayment;
                  onUpdateExistingSale({
                    id: comparedSale.id,
                    crop,
                    quantity: qtyNum,
                    unit,
                    ratePerUnit: rateNum,
                    saleDate: comparedSale.saleDate,
                    buyerOrMandi: comparedSale.buyerOrMandi,
                    deductions: deductionsObj,
                    actualReceived: paidNum,
                    rawTranscript: comparedSale.rawTranscript,
                    status: hasExpectedDiff ? 'mismatch' : undefined,
                  });
                  onClose();
                }}
                className="w-full min-h-[58px] rounded-2xl bg-harvest-700 dark:bg-harvest-600 text-white text-base font-extrabold flex items-center justify-center gap-2 shadow"
              >
                <Check className="w-5 h-5" />
                {s.updateSavedBtn}
              </button>
            )}

            <button
              type="button"
              onClick={() => setStage('review')}
              className="w-full min-h-[48px] rounded-2xl bg-stone-200 dark:bg-forest-800 text-stone-800 dark:text-forest-50 text-sm font-extrabold"
            >
              ← {s.confirmHeading}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
