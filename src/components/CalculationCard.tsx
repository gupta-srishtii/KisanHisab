import { getCropDisplayName, TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage, SaleDeductions, SaleUnit } from '../types/sale';
import { calculateSaleTotals, formatINRPlain } from '../utils/calculations';

interface CalculationCardProps {
  language: AppLanguage;
  crop: string;
  quantity: number | null;
  unit: SaleUnit;
  ratePerUnit: number | null;
  deductions: SaleDeductions;
  actualReceived?: number;
}

const LABELS: Record<
  AppLanguage,
  {
    heading: string;
    grossValue: string;
    deductionsTitle: string;
    noDeductions: string;
    transport: string;
    labour: string;
    commission: string;
    other: string;
    expectedPay: string;
    receivedNow: string;
    balanceDue: string;
  }
> = {
  hi: {
    heading: 'हिसाब का पूरा ब्यौरा',
    grossValue: 'कुल फसल कीमत',
    deductionsTitle: 'मंडी खर्च कटा',
    noDeductions: 'कोई खर्च नहीं कटा',
    transport: 'ट्रांसपोर्ट / भाड़ा',
    labour: 'मजदूरी / पल्लेदारी',
    commission: 'कमीशन / आढ़त',
    other: 'अन्य खर्च',
    expectedPay: 'आपको मिलने वाला पैसा',
    receivedNow: 'अभी मिल चुका पैसा',
    balanceDue: 'बकाया पैसा',
  },
  hinglish: {
    heading: 'Hisaab Ka Poora Byora',
    grossValue: 'Kul Fasal Keemat',
    deductionsTitle: 'Mandi Kharch Kata',
    noDeductions: 'Koi kharch nahi kata',
    transport: 'Transport / Bhada',
    labour: 'Labour / Majdoori',
    commission: 'Commission / Arhat',
    other: 'Anya Kharch',
    expectedPay: 'Aapko Milne Wala Paisa',
    receivedNow: 'Abhi Mil Chuka Paisa',
    balanceDue: 'Baaki Paisa',
  },
  en: {
    heading: 'Step-by-Step Calculation',
    grossValue: 'Gross Crop Value',
    deductionsTitle: 'Total Deductions',
    noDeductions: 'No deductions',
    transport: 'Transport',
    labour: 'Labour',
    commission: 'Commission',
    other: 'Other',
    expectedPay: 'Expected Final Payment',
    receivedNow: 'Already Received',
    balanceDue: 'Remaining Balance',
  },
};

export function CalculationCard({
  language,
  crop,
  quantity,
  unit,
  ratePerUnit,
  deductions,
  actualReceived = 0,
}: CalculationCardProps) {
  const t = TRANSLATIONS[language];
  const l = LABELS[language];
  const qty = quantity && quantity > 0 ? quantity : 0;
  const rate = ratePerUnit && ratePerUnit > 0 ? ratePerUnit : 0;
  const totals = calculateSaleTotals(qty, rate, deductions, actualReceived);

  const deductionRows: Array<{ label: string; value: number }> = [
    { label: l.transport, value: deductions.transport },
    { label: l.labour, value: deductions.labour },
    { label: l.commission, value: deductions.commission },
    { label: l.other, value: deductions.other },
  ].filter((row) => row.value > 0);

  return (
    <div className="rounded-3xl bg-white border-2 border-harvest-600/30 p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide text-harvest-800">
          {l.heading}
        </p>
        {crop && (
          <span className="px-2.5 py-0.5 rounded-full bg-harvest-100 text-harvest-800 text-xs font-extrabold">
            {getCropDisplayName(crop, language)}
          </span>
        )}
      </div>

      {/* Step 1: Quantity x Rate = Total Sale Value */}
      <div className="rounded-2xl bg-cream-100 px-3.5 py-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-stone-500">{l.grossValue}</p>
          <p className="text-sm font-extrabold text-stone-800 mt-0.5">
            {qty} {t.units[unit]} × {formatINRPlain(rate)}
          </p>
        </div>
        <p className="text-lg font-extrabold text-stone-900">
          {formatINRPlain(totals.totalSaleValue)}
        </p>
      </div>

      {/* Step 2: Deductions breakdown */}
      <div className="rounded-2xl bg-amberwarm-50/70 border border-amberwarm-500/25 px-3.5 py-2.5 space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-amberwarm-700">{l.deductionsTitle}</p>
          <p className="text-sm font-extrabold text-amberwarm-700">
            − {formatINRPlain(totals.totalDeductions)}
          </p>
        </div>
        {deductionRows.length === 0 ? (
          <p className="text-xs font-medium text-stone-500">{l.noDeductions}</p>
        ) : (
          <div className="pt-1 border-t border-amberwarm-500/20 space-y-1">
            {deductionRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between text-xs font-semibold text-stone-700"
              >
                <span>{row.label}</span>
                <span>− {formatINRPlain(row.value)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Step 3: Expected Final Payment */}
      <div className="rounded-2xl bg-harvest-700 text-white px-4 py-3.5 flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold">{l.expectedPay}</span>
        <span className="text-2xl font-extrabold">
          {formatINRPlain(totals.expectedPayment)}
        </span>
      </div>

      {totals.actualReceived > 0 && (
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2">
            <p className="text-[11px] font-bold text-harvest-800">{l.receivedNow}</p>
            <p className="text-sm font-extrabold text-harvest-900">
              {formatINRPlain(totals.actualReceived)}
            </p>
          </div>
          <div className="rounded-xl bg-amberwarm-50 border border-amberwarm-500/30 px-3 py-2">
            <p className="text-[11px] font-bold text-amberwarm-700">{l.balanceDue}</p>
            <p className="text-sm font-extrabold text-stone-900">
              {formatINRPlain(totals.balance)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
