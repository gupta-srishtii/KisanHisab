import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileText,
  Mic,
  Save,
  Trash2,
} from 'lucide-react';
import {
  getCropDisplayName,
  QUICK_CROPS,
  TRANSLATIONS,
} from '../i18n/translations';
import { formatINR } from '../store/salesStore';
import type { AppLanguage, Sale, SaleUnit } from '../types/sale';
import { getTodayISODate, type SaleDraftInput } from '../utils/calculations';
import { CalculationCard } from './CalculationCard';

interface SalesScreenProps {
  language: AppLanguage;
  drafts: Sale[];
  onOpenVoiceModal: () => void;
  onConfirmSave: (draft: SaleDraftInput, editingId?: string) => void;
  onSaveDraft: (draft: SaleDraftInput, editingId?: string) => void;
  onDeleteDraft: (id: string) => void;
}

export function SalesScreen({
  language,
  drafts,
  onOpenVoiceModal,
  onConfirmSave,
  onSaveDraft,
  onDeleteDraft,
}: SalesScreenProps) {
  const t = TRANSLATIONS[language];
  const s = t.salesTab;

  // Collapsible manual entry — kept closed by default so screen stays uncluttered
  const [manualOpen, setManualOpen] = useState(false);

  const [editingDraftId, setEditingDraftId] = useState<string | undefined>(undefined);
  const [crop, setCrop] = useState<string>('Gehun');
  const [quantity, setQuantity] = useState<string>('');
  const [unit, setUnit] = useState<SaleUnit>('quintal');
  const [ratePerUnit, setRatePerUnit] = useState<string>('');
  const [buyerOrMandi, setBuyerOrMandi] = useState<string>('');
  const [transport, setTransport] = useState<string>('');
  const [labour, setLabour] = useState<string>('');
  const [commission, setCommission] = useState<string>('');
  const [other, setOther] = useState<string>('');
  const [actualReceived, setActualReceived] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const qtyNum = Number(quantity) || 0;
  const rateNum = Number(ratePerUnit) || 0;
  const deductions = {
    transport: Math.max(0, Number(transport) || 0),
    labour: Math.max(0, Number(labour) || 0),
    commission: Math.max(0, Number(commission) || 0),
    other: Math.max(0, Number(other) || 0),
  };
  const receivedNum = Math.max(0, Number(actualReceived) || 0);

  const buildInput = (): SaleDraftInput => ({
    crop,
    quantity: qtyNum > 0 ? qtyNum : null,
    unit,
    ratePerUnit: rateNum > 0 ? rateNum : null,
    saleDate: getTodayISODate(),
    buyerOrMandi,
    deductions,
    actualReceived: receivedNum,
    rawTranscript: '',
  });

  const resetForm = () => {
    setEditingDraftId(undefined);
    setCrop('Gehun');
    setQuantity('');
    setUnit('quintal');
    setRatePerUnit('');
    setBuyerOrMandi('');
    setTransport('');
    setLabour('');
    setCommission('');
    setOther('');
    setActualReceived('');
    setErrorMsg(null);
  };

  const handleLoadDraft = (sale: Sale) => {
    setEditingDraftId(sale.id);
    setCrop(sale.crop || 'Gehun');
    setQuantity(sale.quantity > 0 ? String(sale.quantity) : '');
    setUnit(sale.unit);
    setRatePerUnit(sale.ratePerUnit > 0 ? String(sale.ratePerUnit) : '');
    setBuyerOrMandi(sale.buyerOrMandi === 'Local Mandi' ? '' : sale.buyerOrMandi);
    setTransport(sale.deductions.transport > 0 ? String(sale.deductions.transport) : '');
    setLabour(sale.deductions.labour > 0 ? String(sale.deductions.labour) : '');
    setCommission(sale.deductions.commission > 0 ? String(sale.deductions.commission) : '');
    setOther(sale.deductions.other > 0 ? String(sale.deductions.other) : '');
    setActualReceived(sale.actualReceived > 0 ? String(sale.actualReceived) : '');
    setManualOpen(true);
    setErrorMsg(null);
    setFeedback(null);
  };

  const handleConfirm = () => {
    if (!crop.trim() || qtyNum <= 0 || rateNum <= 0) {
      setErrorMsg(s.missingAlert);
      return;
    }
    setErrorMsg(null);
    onConfirmSave(buildInput(), editingDraftId);
    resetForm();
    setManualOpen(false);
    setFeedback(s.savedBanner);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const handleDraft = () => {
    setErrorMsg(null);
    onSaveDraft(buildInput(), editingDraftId);
    resetForm();
    setManualOpen(false);
    setFeedback(s.draftSavedBanner);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  return (
    <div className="py-3 md:py-4 space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900 dark:text-forest-50">{s.title}</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 items-start">
        <div className="md:col-span-5 space-y-4">
          {/* Choice 1: Giant Speak Sale (Mic) Button */}
          <button
            type="button"
            onClick={onOpenVoiceModal}
            className="w-full min-h-[124px] rounded-3xl bg-gradient-to-br from-harvest-700 to-harvest-900 text-white p-5 flex items-center gap-4 text-left shadow-lg border-2 border-harvest-600/60 active:scale-[0.98] transition"
          >
            <div className="w-16 h-16 rounded-full bg-amber-400 text-stone-950 flex items-center justify-center shrink-0 shadow-md border-2 border-amber-200">
              <Mic className="w-8 h-8" strokeWidth={2.5} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-extrabold leading-tight">{s.speakSaleTitle}</h2>
              <p className="text-sm font-medium text-emerald-100 mt-1">{s.speakSaleSub}</p>
            </div>
          </button>

          {feedback && (
            <div className="rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border-2 border-emerald-400 dark:border-emerald-700 px-4 py-3 flex items-center gap-2 text-harvest-900 dark:text-emerald-200 font-extrabold text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              {feedback}
            </div>
          )}

          {/* Saved Drafts */}
          {drafts.length > 0 && (
            <section className="space-y-2.5 pt-1">
              <h2 className="text-sm font-extrabold text-stone-700 dark:text-forest-200 flex items-center gap-1.5 px-1">
                <FileText className="w-4 h-4 text-amberwarm-700 dark:text-amber-300" />
                {s.draftsHeading} ({drafts.length})
              </h2>
              <div className="space-y-2">
                {drafts.map((draft) => (
                  <div
                    key={draft.id}
                    className="rounded-2xl bg-amberwarm-50 dark:bg-forest-850 border-2 border-amberwarm-500/40 dark:border-amber-500/40 p-3.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-base font-extrabold text-stone-900 dark:text-forest-50 truncate">
                        {getCropDisplayName(draft.crop, language)}
                      </p>
                      <p className="text-xs font-bold text-stone-600 dark:text-forest-200">
                        {draft.quantity > 0 ? `${draft.quantity} ${t.units[draft.unit]}` : '—'} •{' '}
                        {draft.ratePerUnit > 0 ? formatINR(draft.ratePerUnit) : '—'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadDraft(draft)}
                        className="min-h-[48px] px-3.5 rounded-xl bg-harvest-700 dark:bg-harvest-600 text-white text-xs font-extrabold active:scale-95 transition"
                      >
                        {s.resumeDraft}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.id)}
                        aria-label="Delete draft"
                        className="min-w-[48px] min-h-[48px] rounded-xl bg-white dark:bg-forest-800 border border-stone-200 dark:border-forest-700 text-red-700 dark:text-red-300 flex items-center justify-center active:scale-95 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Choice 2: Collapsible Type Sale Manually Toggle */}
        <div className="md:col-span-7 rounded-3xl bg-white dark:bg-forest-850 border-2 border-stone-200 dark:border-forest-700 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setManualOpen((prev) => !prev)}
            aria-expanded={manualOpen}
            className="w-full min-h-[72px] px-5 py-4 flex items-center justify-between gap-3 text-left active:bg-cream-100 dark:active:bg-forest-800 transition"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Edit3 className="w-6 h-6" strokeWidth={2.4} />
              </span>
              <span className="text-lg font-extrabold text-stone-900 dark:text-forest-50">
                {s.manualToggleTitle}
              </span>
            </div>
            {manualOpen ? (
              <ChevronUp className="w-6 h-6 text-stone-500 dark:text-forest-200 shrink-0" />
            ) : (
              <ChevronDown className="w-6 h-6 text-stone-500 dark:text-forest-200 shrink-0" />
            )}
          </button>

          {manualOpen && (
            <div className="px-4 pb-5 pt-2 border-t border-stone-100 dark:border-forest-700 space-y-4">
              {/* Crop Chips */}
              <div className="space-y-2">
                <p className="text-sm font-extrabold text-stone-800 dark:text-forest-50">{s.cropLabel}</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_CROPS.map((item) => {
                    const active = crop === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCrop(item)}
                        className={`min-h-[48px] px-3.5 rounded-2xl text-sm font-extrabold border-2 transition active:scale-95 ${active
                          ? 'bg-harvest-700 dark:bg-harvest-600 text-white border-harvest-700 dark:border-emerald-500 shadow-sm'
                          : 'bg-cream-50 dark:bg-forest-800 text-stone-800 dark:text-forest-50 border-stone-200 dark:border-forest-700'
                          }`}
                      >
                        {getCropDisplayName(item, language)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity + Unit */}
              <div className="space-y-1.5">
                <label htmlFor="manual-qty" className="block text-sm font-extrabold text-stone-800 dark:text-forest-50">
                  {s.qtyLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="manual-qty"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="20"
                    className="flex-1 min-h-[56px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-4 text-lg font-extrabold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/60 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-1 bg-cream-200 dark:bg-forest-900 p-1 rounded-2xl shrink-0">
                    <button
                      type="button"
                      onClick={() => setUnit('quintal')}
                      className={`min-h-[48px] px-3 rounded-xl text-xs font-extrabold ${unit === 'quintal' ? 'bg-harvest-700 dark:bg-harvest-600 text-white shadow' : 'text-stone-700 dark:text-forest-200'
                        }`}
                    >
                      {t.units.quintal}
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnit('kg')}
                      className={`min-h-[48px] px-3 rounded-xl text-xs font-extrabold ${unit === 'kg' ? 'bg-harvest-700 dark:bg-harvest-600 text-white shadow' : 'text-stone-700 dark:text-forest-200'
                        }`}
                    >
                      {t.units.kg}
                    </button>
                  </div>
                </div>
              </div>

              {/* Rate */}
              <div className="space-y-1.5">
                <label htmlFor="manual-rate" className="block text-sm font-extrabold text-stone-800 dark:text-forest-50">
                  {s.rateLabel}
                </label>
                <input
                  id="manual-rate"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={ratePerUnit}
                  onChange={(e) => setRatePerUnit(e.target.value)}
                  placeholder="2400"
                  className="w-full min-h-[56px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-4 text-lg font-extrabold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/60 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                />
              </div>

              {/* Mandi / Buyer */}
              <div className="space-y-1.5">
                <label htmlFor="manual-mandi" className="block text-xs font-extrabold text-stone-700 dark:text-forest-200">
                  {s.mandiLabel}
                </label>
                <input
                  id="manual-mandi"
                  type="text"
                  value={buyerOrMandi}
                  onChange={(e) => setBuyerOrMandi(e.target.value)}
                  placeholder={s.mandiPlaceholder}
                  className="w-full min-h-[52px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-4 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/60 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                />
              </div>

              {/* Deductions */}
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold text-stone-700 dark:text-forest-200">{s.deductionsHeading}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={transport}
                    onChange={(e) => setTransport(e.target.value)}
                    placeholder={s.transport}
                    className="min-h-[50px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-3 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/60 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={labour}
                    onChange={(e) => setLabour(e.target.value)}
                    placeholder={s.labour}
                    className="min-h-[50px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-3 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/60 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={commission}
                    onChange={(e) => setCommission(e.target.value)}
                    placeholder={s.commission}
                    className="min-h-[50px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-3 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/60 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={other}
                    onChange={(e) => setOther(e.target.value)}
                    placeholder={s.other}
                    className="min-h-[50px] rounded-xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-3 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/60 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Received */}
              <div className="space-y-1.5">
                <label htmlFor="manual-received" className="block text-xs font-extrabold text-stone-700 dark:text-forest-200">
                  {s.receivedLabel}
                </label>
                <input
                  id="manual-received"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={actualReceived}
                  onChange={(e) => setActualReceived(e.target.value)}
                  placeholder="0"
                  className="w-full min-h-[52px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-cream-50 dark:bg-forest-900 px-4 text-base font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/60 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
                />
              </div>

              {(qtyNum > 0 || rateNum > 0) && (
                <CalculationCard
                  language={language}
                  crop={crop}
                  quantity={qtyNum}
                  unit={unit}
                  ratePerUnit={rateNum}
                  deductions={deductions}
                  actualReceived={receivedNum}
                />
              )}

              {errorMsg && (
                <p className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900/60 px-3.5 py-2.5 text-sm font-extrabold text-red-800 dark:text-red-200">
                  {errorMsg}
                </p>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="w-full min-h-[58px] rounded-2xl bg-harvest-700 hover:bg-harvest-800 dark:bg-harvest-600 dark:hover:bg-harvest-700 text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition"
                >
                  <CheckCircle2 className="w-5 h-5" strokeWidth={2.5} />
                  {s.confirmSaveBtn}
                </button>

                <button
                  type="button"
                  onClick={handleDraft}
                  className="w-full min-h-[56px] rounded-2xl bg-amberwarm-100 dark:bg-amber-950/45 border-2 border-amberwarm-500/40 dark:border-amber-500/40 text-amberwarm-700 dark:text-amber-200 text-sm font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <Save className="w-4 h-4" />
                  {s.saveDraftBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
