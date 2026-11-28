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
  const qty = quantity && quantity > 0 ? quantity : 0;
  const rate = ratePerUnit && ratePerUnit > 0 ? ratePerUnit : 0;
  const totals = calculateSaleTotals(qty, rate, deductions, actualReceived);

  const deductionRows: Array<{ label: string; value: number }> = [
    { label: t.salesTab.transport, value: deductions.transport },
    { label: t.salesTab.labour, value: deductions.labour },
    { label: t.salesTab.commission, value: deductions.commission },
    { label: t.salesTab.other, value: deductions.other },
  ].filter((row) => row.value > 0);

  return (
    <div className="rounded-3xl bg-white dark:bg-forest-850 border-2 border-harvest-600/30 dark:border-forest-700 p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide text-harvest-800 dark:text-emerald-300">
          {crop ? getCropDisplayName(crop, language) : t.salesTab.cropLabel}
        </p>
        <p className="text-xs font-bold text-stone-500 dark:text-forest-200">
          {qty} {t.units[unit]} × {formatINRPlain(rate)}
        </p>
      </div>

      {/* Step 1: Total Sale Value */}
      <div className="rounded-2xl bg-cream-100 dark:bg-forest-800 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-stone-700 dark:text-forest-200">{t.voice.totalRowLabel}</p>
        <p className="text-lg font-extrabold text-stone-900 dark:text-forest-50">
          {formatINRPlain(totals.totalSaleValue)}
        </p>
      </div>

      {/* Step 2: Deductions breakdown */}
      {totals.totalDeductions > 0 && (
        <div className="rounded-2xl bg-amberwarm-50/70 dark:bg-amber-950/30 border border-amberwarm-500/25 dark:border-amber-500/35 px-3.5 py-2.5 space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-amberwarm-700 dark:text-amber-300">
              {t.voice.deductionsRowLabel}
            </p>
            <p className="text-sm font-extrabold text-amberwarm-700 dark:text-amber-300">
              − {formatINRPlain(totals.totalDeductions)}
            </p>
          </div>
          <div className="pt-1 border-t border-amberwarm-500/20 dark:border-amber-500/25 space-y-0.5">
            {deductionRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-forest-200"
              >
                <span>{row.label}</span>
                <span>− {formatINRPlain(row.value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Expected Final Payment */}
      <div className="rounded-2xl bg-harvest-700 dark:bg-harvest-600 text-white px-4 py-3 flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold">{t.voice.youGetRowLabel}</span>
        <span className="text-2xl font-extrabold">
          {formatINRPlain(totals.expectedPayment)}
        </span>
      </div>

      {totals.actualReceived > 0 && (
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200 dark:border-emerald-800/60 px-3 py-2">
            <p className="text-[11px] font-bold text-harvest-800 dark:text-emerald-300">
              {t.history.receivedLabel}
            </p>
            <p className="text-sm font-extrabold text-harvest-900 dark:text-forest-50">
              {formatINRPlain(totals.actualReceived)}
            </p>
          </div>
          <div className="rounded-xl bg-amberwarm-50 dark:bg-amber-950/35 border border-amberwarm-500/30 dark:border-amber-500/35 px-3 py-2">
            <p className="text-[11px] font-bold text-amberwarm-700 dark:text-amber-300">
              {t.history.balanceLabel}
            </p>
            <p className="text-sm font-extrabold text-stone-900 dark:text-forest-50">
              {formatINRPlain(totals.balance)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
