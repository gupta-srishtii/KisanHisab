import { useState } from 'react';
import { CheckCircle2, FileText, Mic, Save, Trash2 } from 'lucide-react';
import { getCropDisplayName, QUICK_CROPS } from '../i18n/translations';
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

const LABELS: Record<
  AppLanguage,
  {
    pageTitle: string;
    pageSubtitle: string;
    voiceHeroBtn: string;
    voiceHeroSub: string;
    draftsHeading: string;
    resumeDraft: string;
    manualHeading: string;
    manualSub: string;
    cropLabel: string;
    qtyLabel: string;
    unitQuintal: string;
    unitKg: string;
    rateLabel: string;
    mandiLabel: string;
    mandiPlaceholder: string;
    deductionsHeading: string;
    transport: string;
    labour: string;
    commission: string;
    other: string;
    receivedLabel: string;
    confirmSaveBtn: string;
    saveDraftBtn: string;
    missingAlert: string;
    savedBanner: string;
    draftSavedBanner: string;
  }
> = {
  hi: {
    pageTitle: 'बिक्री दर्ज करें',
    pageSubtitle: 'बोलकर लिखें या नीचे हाथ से भरें',
    voiceHeroBtn: 'आवाज़ से बिक्री लिखें',
    voiceHeroSub: 'माइक दबाएं और बोलें — पूरा हिसाब अपने आप बनेगा',
    draftsHeading: 'अधूरी / कच्ची बिक्री (Drafts)',
    resumeDraft: 'पूरा करें',
    manualHeading: 'हाथ से बिक्री लिखें',
    manualSub: 'शोर वाली मंडी या बिना माइक के लिए आसान फॉर्म',
    cropLabel: '1. फसल चुनें',
    qtyLabel: '2. वजन / मात्रा',
    unitQuintal: 'क्विंटल',
    unitKg: 'किलो',
    rateLabel: '3. भाव (प्रति इकाई ₹)',
    mandiLabel: 'मंडी या खरीदार (वैकल्पिक)',
    mandiPlaceholder: 'जैसे: सीहोर मंडी / शर्मा जी',
    deductionsHeading: 'मंडी खर्च (अगर कटा हो)',
    transport: 'ट्रांसपोर्ट (₹)',
    labour: 'मजदूरी (₹)',
    commission: 'कमीशन (₹)',
    other: 'अन्य (₹)',
    receivedLabel: 'अभी मिला पैसा (₹)',
    confirmSaveBtn: 'पक्का करें और सेव करें',
    saveDraftBtn: 'कच्चा सेव (Draft)',
    missingAlert: 'कृपया फसल, वजन और भाव भरें',
    savedBanner: 'बिक्री सफलतापूर्वक सेव हो गई!',
    draftSavedBanner: 'कच्ची बिक्री (Draft) सेव हो गई!',
  },
  hinglish: {
    pageTitle: 'Bikri Darj Karein',
    pageSubtitle: 'Bolkar likhein ya neeche haath se bharein',
    voiceHeroBtn: 'Voice se Bikri Likhein',
    voiceHeroSub: 'Mic dabayein aur bolein — poora hisaab apne aap banega',
    draftsHeading: 'Adhoori Bikri (Drafts)',
    resumeDraft: 'Poora Karein',
    manualHeading: 'Haath Se Likhein',
    manualSub: 'Shor wali mandi ya offline ke liye aasaan form',
    cropLabel: '1. Fasal Chunein',
    qtyLabel: '2. Wajan / Matra',
    unitQuintal: 'Quintal',
    unitKg: 'Kg',
    rateLabel: '3. Bhav / Rate (₹)',
    mandiLabel: 'Mandi ya Buyer (Optional)',
    mandiPlaceholder: 'Jaise: Sehore mandi / Sharma ji',
    deductionsHeading: 'Mandi Kharch (Agar kata ho)',
    transport: 'Transport (₹)',
    labour: 'Labour (₹)',
    commission: 'Commission (₹)',
    other: 'Anya (₹)',
    receivedLabel: 'Abhi Mila Paisa (₹)',
    confirmSaveBtn: 'Confirm & Save',
    saveDraftBtn: 'Save as Draft',
    missingAlert: 'Kripya fasal, wajan aur bhav bharein',
    savedBanner: 'Bikri hisaab mein save ho gayi!',
    draftSavedBanner: 'Draft save ho gaya!',
  },
  en: {
    pageTitle: 'Record Crop Sale',
    pageSubtitle: 'Speak naturally or use the manual form below',
    voiceHeroBtn: 'Voice se Bikri Likhein',
    voiceHeroSub: 'Tap mic & speak — auto-calculates totals & deductions',
    draftsHeading: 'Saved Drafts',
    resumeDraft: 'Resume',
    manualHeading: 'Manual Entry',
    manualSub: 'Simple fallback for noisy mandis or offline use',
    cropLabel: '1. Select Crop',
    qtyLabel: '2. Quantity',
    unitQuintal: 'Quintal',
    unitKg: 'kg',
    rateLabel: '3. Rate per unit (₹)',
    mandiLabel: 'Mandi / Buyer (Optional)',
    mandiPlaceholder: 'e.g. Azadpur Mandi / Sharma ji',
    deductionsHeading: 'Mandi Deductions (if any)',
    transport: 'Transport (₹)',
    labour: 'Labour (₹)',
    commission: 'Commission (₹)',
    other: 'Other (₹)',
    receivedLabel: 'Amount Received Now (₹)',
    confirmSaveBtn: 'Confirm & Save',
    saveDraftBtn: 'Save as Draft',
    missingAlert: 'Please enter crop, quantity, and rate',
    savedBanner: 'Sale confirmed and saved!',
    draftSavedBanner: 'Saved as draft!',
  },
};

export function SalesScreen({
  language,
  drafts,
  onOpenVoiceModal,
  onConfirmSave,
  onSaveDraft,
  onDeleteDraft,
}: SalesScreenProps) {
  const l = LABELS[language];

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
    setErrorMsg(null);
    setFeedback(null);
  };

  const handleConfirm = () => {
    if (!crop.trim() || qtyNum <= 0 || rateNum <= 0) {
      setErrorMsg(l.missingAlert);
      return;
    }
    setErrorMsg(null);
    onConfirmSave(buildInput(), editingDraftId);
    resetForm();
    setFeedback(l.savedBanner);
    window.setTimeout(() => setFeedback(null), 2800);
  };

  const handleDraft = () => {
    setErrorMsg(null);
    onSaveDraft(buildInput(), editingDraftId);
    resetForm();
    setFeedback(l.draftSavedBanner);
    window.setTimeout(() => setFeedback(null), 2800);
  };

  return (
    <div className="px-4 py-4 space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">{l.pageTitle}</h1>
        <p className="text-sm font-medium text-stone-600 mt-0.5">{l.pageSubtitle}</p>
      </div>

      {/* Top Hero Action: Big Green Voice Button */}
      <button
        type="button"
        onClick={onOpenVoiceModal}
        className="w-full min-h-[116px] rounded-3xl bg-gradient-to-br from-harvest-700 to-harvest-900 text-white p-5 flex items-center gap-4 text-left shadow-lg border-2 border-harvest-600/60 active:scale-[0.98] transition"
      >
        <div className="w-16 h-16 rounded-full bg-amber-400 text-stone-950 flex items-center justify-center shrink-0 shadow-md border-2 border-amber-200">
          <Mic className="w-8 h-8" strokeWidth={2.5} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-extrabold leading-tight">{l.voiceHeroBtn}</h2>
          <p className="text-sm font-medium text-emerald-100 mt-1">
            {l.voiceHeroSub}
          </p>
        </div>
      </button>

      {feedback && (
        <div className="rounded-2xl bg-emerald-100 border-2 border-emerald-400 px-4 py-3 flex items-center gap-2 text-harvest-900 font-extrabold text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          {feedback}
        </div>
      )}

      {/* Saved Drafts Section */}
      {drafts.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-sm font-extrabold text-stone-700 flex items-center gap-1.5 px-1">
            <FileText className="w-4 h-4 text-amberwarm-700" />
            {l.draftsHeading} ({drafts.length})
          </h2>
          <div className="space-y-2">
            {drafts.map((draft) => (
              <div
                key={draft.id}
                className="rounded-2xl bg-amberwarm-50 border-2 border-amberwarm-500/40 p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-stone-900 truncate">
                    {getCropDisplayName(draft.crop, language)}
                  </p>
                  <p className="text-xs font-bold text-stone-600">
                    {draft.quantity > 0 ? `${draft.quantity} ${draft.unit}` : '—'} •{' '}
                    {draft.ratePerUnit > 0 ? formatINR(draft.ratePerUnit) : 'Rate ?'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLoadDraft(draft)}
                    className="min-h-[48px] px-3.5 rounded-xl bg-harvest-700 text-white text-xs font-extrabold active:scale-95 transition"
                  >
                    {l.resumeDraft}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDraft(draft.id)}
                    aria-label="Delete draft"
                    className="min-w-[48px] min-h-[48px] rounded-xl bg-white border border-stone-200 text-red-700 flex items-center justify-center active:scale-95 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Manual Entry Fallback Form */}
      <section className="rounded-3xl bg-white border-2 border-stone-200 p-4 space-y-4 shadow-sm">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">{l.manualHeading}</h2>
          <p className="text-xs font-medium text-stone-500">{l.manualSub}</p>
        </div>

        {/* Crop Quick-Select Chips */}
        <div className="space-y-2">
          <p className="text-sm font-extrabold text-stone-800">{l.cropLabel}</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_CROPS.map((item) => {
              const active = crop === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCrop(item)}
                  className={`min-h-[48px] px-3.5 rounded-2xl text-sm font-extrabold border-2 transition active:scale-95 ${
                    active
                      ? 'bg-harvest-700 text-white border-harvest-700 shadow-sm'
                      : 'bg-cream-50 text-stone-800 border-stone-200 hover:border-harvest-600/40'
                  }`}
                >
                  {getCropDisplayName(item, language)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity + Unit Toggle */}
        <div className="space-y-2">
          <label htmlFor="manual-qty" className="block text-sm font-extrabold text-stone-800">
            {l.qtyLabel}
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
              className="flex-1 min-h-[56px] rounded-2xl border-2 border-stone-200 bg-cream-50 px-4 text-lg font-extrabold text-stone-900 focus:border-harvest-700 focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-1 bg-cream-200 p-1 rounded-2xl shrink-0">
              <button
                type="button"
                onClick={() => setUnit('quintal')}
                className={`min-h-[48px] px-3 rounded-xl text-xs font-extrabold transition ${
                  unit === 'quintal'
                    ? 'bg-harvest-700 text-white shadow'
                    : 'text-stone-700'
                }`}
              >
                {l.unitQuintal}
              </button>
              <button
                type="button"
                onClick={() => setUnit('kg')}
                className={`min-h-[48px] px-3 rounded-xl text-xs font-extrabold transition ${
                  unit === 'kg'
                    ? 'bg-harvest-700 text-white shadow'
                    : 'text-stone-700'
                }`}
              >
                {l.unitKg}
              </button>
            </div>
          </div>
        </div>

        {/* Rate Per Unit */}
        <div className="space-y-2">
          <label htmlFor="manual-rate" className="block text-sm font-extrabold text-stone-800">
            {l.rateLabel}
          </label>
          <input
            id="manual-rate"
            type="number"
            inputMode="numeric"
            min={0}
            value={ratePerUnit}
            onChange={(e) => setRatePerUnit(e.target.value)}
            placeholder="2400"
            className="w-full min-h-[56px] rounded-2xl border-2 border-stone-200 bg-cream-50 px-4 text-lg font-extrabold text-stone-900 focus:border-harvest-700 focus:outline-none"
          />
        </div>

        {/* Buyer / Mandi */}
        <div className="space-y-1.5">
          <label htmlFor="manual-mandi" className="block text-xs font-extrabold text-stone-700">
            {l.mandiLabel}
          </label>
          <input
            id="manual-mandi"
            type="text"
            value={buyerOrMandi}
            onChange={(e) => setBuyerOrMandi(e.target.value)}
            placeholder={l.mandiPlaceholder}
            className="w-full min-h-[52px] rounded-2xl border-2 border-stone-200 bg-cream-50 px-4 text-sm font-bold text-stone-900 focus:border-harvest-700 focus:outline-none"
          />
        </div>

        {/* Deductions */}
        <div className="space-y-2">
          <p className="text-xs font-extrabold text-stone-700">{l.deductionsHeading}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="text-xs font-bold text-stone-500">{l.transport}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                placeholder="0"
                className="mt-1 w-full min-h-[50px] rounded-xl border-2 border-stone-200 bg-cream-50 px-3 text-base font-bold text-stone-900 focus:border-harvest-700 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-stone-500">{l.labour}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={labour}
                onChange={(e) => setLabour(e.target.value)}
                placeholder="0"
                className="mt-1 w-full min-h-[50px] rounded-xl border-2 border-stone-200 bg-cream-50 px-3 text-base font-bold text-stone-900 focus:border-harvest-700 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-stone-500">{l.commission}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
                placeholder="0"
                className="mt-1 w-full min-h-[50px] rounded-xl border-2 border-stone-200 bg-cream-50 px-3 text-base font-bold text-stone-900 focus:border-harvest-700 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-stone-500">{l.other}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={other}
                onChange={(e) => setOther(e.target.value)}
                placeholder="0"
                className="mt-1 w-full min-h-[50px] rounded-xl border-2 border-stone-200 bg-cream-50 px-3 text-base font-bold text-stone-900 focus:border-harvest-700 focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Already received */}
        <div className="space-y-1.5">
          <label htmlFor="manual-received" className="block text-xs font-extrabold text-stone-700">
            {l.receivedLabel}
          </label>
          <input
            id="manual-received"
            type="number"
            inputMode="numeric"
            min={0}
            value={actualReceived}
            onChange={(e) => setActualReceived(e.target.value)}
            placeholder="0"
            className="w-full min-h-[52px] rounded-2xl border-2 border-stone-200 bg-cream-50 px-4 text-base font-bold text-stone-900 focus:border-harvest-700 focus:outline-none"
          />
        </div>

        {/* Live auto-calculated breakdown card */}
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
          <p className="rounded-2xl bg-red-50 border border-red-300 px-3.5 py-2.5 text-sm font-extrabold text-red-800">
            {errorMsg}
          </p>
        )}

        {/* Confirm & Save + Save as Draft */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full min-h-[58px] rounded-2xl bg-harvest-700 hover:bg-harvest-800 text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition"
          >
            <CheckCircle2 className="w-5 h-5" strokeWidth={2.5} />
            {l.confirmSaveBtn}
          </button>

          <button
            type="button"
            onClick={handleDraft}
            className="w-full min-h-[56px] rounded-2xl bg-amberwarm-100 border-2 border-amberwarm-500/40 text-amberwarm-700 text-sm font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition"
          >
            <Save className="w-4 h-4" />
            {l.saveDraftBtn}
          </button>
        </div>
      </section>
    </div>
  );
}
