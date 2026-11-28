import { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Trash2,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import { PHASE3_COPY } from '../i18n/phase3Translations';
import {
  getCropDisplayName,
  QUICK_CROPS,
  TRANSLATIONS,
} from '../i18n/translations';
import type { SaveSalePayload } from '../store/salesStore';
import { formatINR } from '../store/salesStore';
import type { AppLanguage, Sale, SaleUnit } from '../types/sale';
import { buildConfirmationSummary } from '../utils/calculations';
import { speakText, stopSpeaking } from '../utils/speech';
import { CalculationCard } from './CalculationCard';

interface SaleDetailModalProps {
  sale: Sale | null;
  language: AppLanguage;
  onClose: () => void;
  onOpenPayment: (saleId: string) => void;
  onSaveEdit: (payload: SaveSalePayload) => void;
  onDelete: (id: string) => void;
}

export function SaleDetailModal({
  sale,
  language,
  onClose,
  onOpenPayment,
  onSaveEdit,
  onDelete,
}: SaleDetailModalProps) {
  const t = TRANSLATIONS[language];
  const d = PHASE3_COPY[language].detail;

  const [mode, setMode] = useState<'view' | 'edit' | 'confirm_delete'>('view');
  const [crop, setCrop] = useState('Gehun');
  const [quantity, setQuantity] = useState('0');
  const [unit, setUnit] = useState<SaleUnit>('quintal');
  const [ratePerUnit, setRatePerUnit] = useState('0');
  const [buyerOrMandi, setBuyerOrMandi] = useState('');
  const [saleDate, setSaleDate] = useState('');
  const [transport, setTransport] = useState('0');
  const [labour, setLabour] = useState('0');
  const [commission, setCommission] = useState('0');
  const [other, setOther] = useState('0');
  const [actualReceived, setActualReceived] = useState('0');

  useEffect(() => {
    if (!sale) {
      stopSpeaking();
      return;
    }
    setMode('view');
    setCrop(sale.crop);
    setQuantity(String(sale.quantity));
    setUnit(sale.unit);
    setRatePerUnit(String(sale.ratePerUnit));
    setBuyerOrMandi(sale.buyerOrMandi);
    setSaleDate(sale.saleDate);
    setTransport(String(sale.deductions.transport));
    setLabour(String(sale.deductions.labour));
    setCommission(String(sale.deductions.commission));
    setOther(String(sale.deductions.other));
    setActualReceived(String(sale.actualReceived));
  }, [sale]);

  if (!sale) return null;

  const diffOrBalance = Math.abs(sale.expectedPayment - sale.actualReceived);

  const handleListen = () => {
    const summary = buildConfirmationSummary(
      {
        crop: sale.crop,
        quantity: sale.quantity,
        unit: sale.unit,
        ratePerUnit: sale.ratePerUnit,
        saleDate: sale.saleDate,
        buyerOrMandi: sale.buyerOrMandi,
        deductions: sale.deductions,
        actualReceived: sale.actualReceived,
        rawTranscript: sale.rawTranscript,
      },
      language
    );
    speakText({
      text: summary.speechText,
      language,
      hindiFallbackText: summary.hindiFallbackText,
      englishFallbackText: summary.englishFallbackText,
    });
  };

  const handleSaveChanges = () => {
    const qtyNum = Math.max(0, Number(quantity) || 0);
    const rateNum = Math.max(0, Number(ratePerUnit) || 0);
    if (!crop.trim() || qtyNum <= 0 || rateNum <= 0) return;

    onSaveEdit({
      id: sale.id,
      crop,
      quantity: qtyNum,
      unit,
      ratePerUnit: rateNum,
      saleDate,
      buyerOrMandi,
      deductions: {
        transport: Math.max(0, Number(transport) || 0),
        labour: Math.max(0, Number(labour) || 0),
        commission: Math.max(0, Number(commission) || 0),
        other: Math.max(0, Number(other) || 0),
      },
      actualReceived: Math.max(0, Number(actualReceived) || 0),
      rawTranscript: sale.rawTranscript,
      isDraft: false,
    });
    setMode('view');
  };

  const editDeductions = {
    transport: Math.max(0, Number(transport) || 0),
    labour: Math.max(0, Number(labour) || 0),
    commission: Math.max(0, Number(commission) || 0),
    other: Math.max(0, Number(other) || 0),
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => {
        stopSpeaking();
        onClose();
      }}
      className="fixed inset-0 z-40 bg-stone-950/60 dark:bg-black/75 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-lg max-h-[92dvh] md:max-h-[86dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl bg-cream-50 dark:bg-forest-850 border-t-2 md:border-2 border-amber-300/70 dark:border-forest-700 p-5 pb-6 shadow-2xl space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-stone-900 dark:text-forest-50 truncate">
              {getCropDisplayName(sale.crop, language)}
            </h2>
            <p className="text-xs font-bold text-stone-500 dark:text-forest-200">
              {sale.saleDate} • {sale.buyerOrMandi}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleListen}
              className="min-h-[46px] px-3 rounded-2xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-900 dark:text-emerald-200 text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-95 transition"
            >
              <Volume2 className="w-4 h-4" />
              {d.listenBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onClose();
              }}
              aria-label={t.modals.closeBtn}
              className="min-w-[46px] min-h-[46px] rounded-2xl bg-stone-200/80 dark:bg-forest-800 text-stone-800 dark:text-forest-50 flex items-center justify-center active:scale-95 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* VIEW MODE */}
        {mode === 'view' && (
          <div className="space-y-4">
            <CalculationCard
              language={language}
              crop={sale.crop}
              quantity={sale.quantity}
              unit={sale.unit}
              ratePerUnit={sale.ratePerUnit}
              deductions={sale.deductions}
              actualReceived={sale.actualReceived}
            />

            {diffOrBalance > 0 && (
              <div className="rounded-2xl bg-amberwarm-50 dark:bg-amber-950/35 border border-amberwarm-500/40 dark:border-amber-500/40 px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-extrabold text-amberwarm-700 dark:text-amber-300">
                  {d.differenceLabel}
                </span>
                <span className="text-lg font-extrabold text-stone-900 dark:text-forest-50">
                  {formatINR(diffOrBalance)}
                </span>
              </div>
            )}

            {sale.rawTranscript && (
              <div className="rounded-2xl bg-white dark:bg-forest-800 border border-stone-200 dark:border-forest-700 px-4 py-3">
                <p className="text-xs font-extrabold text-stone-500 dark:text-forest-200 mb-1">
                  {t.history.mandiNoteLabel}
                </p>
                <p className="text-sm font-medium text-stone-800 dark:text-forest-50">
                  “{sale.rawTranscript}”
                </p>
              </div>
            )}

            {/* 3 Clear Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onOpenPayment(sale.id);
                }}
                className="w-full min-h-[58px] rounded-2xl bg-harvest-700 hover:bg-harvest-800 dark:bg-harvest-600 dark:hover:bg-harvest-700 text-white text-base font-extrabold flex items-center justify-center gap-2 shadow active:scale-[0.98] transition"
              >
                <Wallet className="w-5 h-5" />
                {d.updatePaymentBtn}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMode('edit')}
                  className="min-h-[56px] rounded-2xl bg-white dark:bg-forest-800 border-2 border-stone-200 dark:border-forest-700 text-stone-900 dark:text-forest-50 text-sm font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
                >
                  <Edit3 className="w-4 h-4 text-harvest-700 dark:text-emerald-400" />
                  {d.editSaleBtn}
                </button>

                <button
                  type="button"
                  onClick={() => setMode('confirm_delete')}
                  className="min-h-[56px] rounded-2xl bg-red-50 dark:bg-red-950/40 border-2 border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-sm font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
                >
                  <Trash2 className="w-4 h-4" />
                  {d.deleteSaleBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDIT MODE */}
        {mode === 'edit' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.cropLabel}</span>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="mt-1 w-full min-h-[48px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                >
                  {QUICK_CROPS.map((item) => (
                    <option key={item} value={item}>
                      {getCropDisplayName(item, language)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{d.dateLabel}</span>
                <input
                  type="date"
                  value={saleDate}
                  onChange={(e) => setSaleDate(e.target.value)}
                  className="mt-1 w-full min-h-[48px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.qtyLabel}</span>
                <div className="mt-1 flex gap-1">
                  <input
                    type="number"
                    min={0}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full min-h-[48px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                  />
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as SaleUnit)}
                    className="min-h-[48px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-1.5 text-xs font-bold text-stone-900 dark:text-forest-50"
                  >
                    <option value="quintal">{t.units.quintal}</option>
                    <option value="kg">{t.units.kg}</option>
                  </select>
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.rateLabel}</span>
                <input
                  type="number"
                  min={0}
                  value={ratePerUnit}
                  onChange={(e) => setRatePerUnit(e.target.value)}
                  className="mt-1 w-full min-h-[48px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{d.mandiLabel}</span>
              <input
                type="text"
                value={buyerOrMandi}
                onChange={(e) => setBuyerOrMandi(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-3 text-sm font-bold text-stone-900 dark:text-forest-50"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.transport}</span>
                <input
                  type="number"
                  min={0}
                  value={transport}
                  onChange={(e) => setTransport(e.target.value)}
                  className="mt-1 w-full min-h-[46px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.labour}</span>
                <input
                  type="number"
                  min={0}
                  value={labour}
                  onChange={(e) => setLabour(e.target.value)}
                  className="mt-1 w-full min-h-[46px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.commission}</span>
                <input
                  type="number"
                  min={0}
                  value={commission}
                  onChange={(e) => setCommission(e.target.value)}
                  className="mt-1 w-full min-h-[46px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-stone-600 dark:text-forest-200">{t.salesTab.receivedLabel}</span>
                <input
                  type="number"
                  min={0}
                  value={actualReceived}
                  onChange={(e) => setActualReceived(e.target.value)}
                  className="mt-1 w-full min-h-[46px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-800 px-2.5 text-sm font-bold text-stone-900 dark:text-forest-50"
                />
              </label>
            </div>

            <CalculationCard
              language={language}
              crop={crop}
              quantity={Number(quantity) || 0}
              unit={unit}
              ratePerUnit={Number(ratePerUnit) || 0}
              deductions={editDeductions}
              actualReceived={Number(actualReceived) || 0}
            />

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleSaveChanges}
                className="min-h-[56px] rounded-2xl bg-harvest-700 dark:bg-harvest-600 text-white text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <Check className="w-5 h-5" />
                {d.saveChangesBtn}
              </button>
              <button
                type="button"
                onClick={() => setMode('view')}
                className="min-h-[56px] rounded-2xl bg-stone-200 dark:bg-forest-800 text-stone-800 dark:text-forest-50 text-sm font-extrabold"
              >
                {d.deleteCancel}
              </button>
            </div>
          </div>
        )}

        {/* DELETE CONFIRMATION PROMPT */}
        {mode === 'confirm_delete' && (
          <div className="rounded-3xl bg-red-50 dark:bg-red-950/35 border-2 border-red-300 dark:border-red-900/70 p-5 space-y-4 text-center">
            <Trash2 className="w-10 h-10 text-red-700 dark:text-red-300 mx-auto" />
            <p className="text-lg font-extrabold text-stone-900 dark:text-forest-50">
              {d.deleteConfirmPrompt}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onDelete(sale.id);
                  onClose();
                }}
                className="min-h-[56px] rounded-2xl bg-red-600 text-white text-base font-extrabold"
              >
                {d.deleteConfirmYes}
              </button>
              <button
                type="button"
                onClick={() => setMode('view')}
                className="min-h-[56px] rounded-2xl bg-white dark:bg-forest-800 border-2 border-stone-300 dark:border-forest-700 text-stone-800 dark:text-forest-50 text-base font-extrabold"
              >
                {d.deleteCancel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
