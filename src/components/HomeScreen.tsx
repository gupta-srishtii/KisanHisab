import {
  Camera,
  Clock,
  History,
  IndianRupee,
  Mic,
  PlusCircle,
  Wallet,
} from 'lucide-react';
import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import { formatINR } from '../store/salesStore';
import type { AppLanguage, AppTab } from '../types/sale';

export type HomeSheetAction = 'voice' | 'manual' | 'slip' | 'payments';

interface HomeScreenProps {
  language: AppLanguage;
  totalSales: number;
  pendingPayments: number;
  salesCount: number;
  unpaidCount: number;
  onNavigateTab: (tab: AppTab, historyFilter?: 'all' | 'pending') => void;
  onOpenSheet: (sheet: HomeSheetAction) => void;
}

export function HomeScreen({
  language,
  totalSales,
  pendingPayments,
  salesCount,
  unpaidCount,
  onNavigateTab,
  onOpenSheet,
}: HomeScreenProps) {
  const t = TRANSLATIONS[language];
  const e = EMPTY_AND_PROFILE_COPY[language];

  return (
    <div className="py-3 md:py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left Column on Desktop: Hero Pulsing Microphone Card */}
        <div className="lg:col-span-5 flex">
          <button
            type="button"
            onClick={() => onOpenSheet('voice')}
            className="w-full min-h-[156px] lg:min-h-[300px] rounded-3xl bg-gradient-to-br from-harvest-700 to-harvest-900 px-5 py-6 lg:p-8 text-left lg:text-center text-white shadow-xl border-2 border-harvest-600/60 active:scale-[0.98] transition flex lg:flex-col items-center lg:justify-center gap-4 lg:gap-6"
          >
            <div className="relative shrink-0 flex items-center justify-center w-20 h-20 lg:w-28 lg:h-28">
              <span className="absolute inset-0 rounded-full bg-amber-300/45 animate-mic-ring" />
              <span className="relative flex items-center justify-center w-20 h-20 lg:w-28 lg:h-28 rounded-full bg-gradient-to-b from-amber-400 to-amber-500 text-stone-950 shadow-xl border-4 border-amber-200/80">
                <Mic className="w-10 h-10 lg:w-12 lg:h-12" strokeWidth={2.5} />
              </span>
            </div>

            <h1 className="text-xl sm:text-[22px] lg:text-2xl font-extrabold leading-snug text-white">
              {t.heroPrompt}
            </h1>
          </button>
        </div>

        {/* Right Column on Desktop: Summary Cards + 4 Quick Action Tiles */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* 2 Clean ₹ Summary Cards */}
          <div className="grid grid-cols-2 gap-3.5 md:gap-4">
            <button
              type="button"
              onClick={() => onNavigateTab('history', 'all')}
              className="min-h-[116px] rounded-3xl bg-harvest-50 dark:bg-forest-850 border-2 border-harvest-600/25 dark:border-emerald-700/60 p-4 md:p-5 text-left shadow-sm active:scale-[0.98] transition flex flex-col justify-between"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-harvest-700 text-white">
                <IndianRupee className="w-5 h-5" strokeWidth={2.5} />
              </span>
              <div className="mt-2">
                <p className="text-xs font-extrabold text-harvest-800/85 dark:text-emerald-300">
                  {t.totalSales}
                </p>
                <p className="text-2xl md:text-3xl font-extrabold text-harvest-900 dark:text-forest-50 leading-tight mt-0.5">
                  {formatINR(totalSales)}
                </p>
                <p className="text-xs font-bold text-harvest-700/80 dark:text-forest-200 mt-0.5">
                  {e.homeSalesCount(salesCount)}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('history', 'pending')}
              className="min-h-[116px] rounded-3xl bg-amberwarm-50 dark:bg-forest-850 border-2 border-amberwarm-500/40 dark:border-amber-500/45 p-4 md:p-5 text-left shadow-sm active:scale-[0.98] transition flex flex-col justify-between"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-amberwarm-600 text-white">
                <Clock className="w-5 h-5" strokeWidth={2.5} />
              </span>
              <div className="mt-2">
                <p className="text-xs font-extrabold text-amberwarm-700 dark:text-amber-300">
                  {t.pendingPayments}
                </p>
                <p className="text-2xl md:text-3xl font-extrabold text-stone-900 dark:text-forest-50 leading-tight mt-0.5">
                  {formatINR(pendingPayments)}
                </p>
                <p className="text-xs font-bold text-amberwarm-700/80 dark:text-amber-200/80 mt-0.5">
                  {e.homePendingCount(unpaidCount)}
                </p>
              </div>
            </button>
          </div>

          {/* 4 Simple Icon Action Tiles (2x2 Grid) */}
          <div className="grid grid-cols-2 gap-3.5 md:gap-4 flex-1">
            <button
              type="button"
              onClick={() => onNavigateTab('sales')}
              className="min-h-[104px] rounded-3xl bg-white dark:bg-forest-850 border-2 border-stone-200 dark:border-forest-700 p-4 md:p-5 flex flex-col items-start justify-between shadow-sm active:scale-[0.98] transition text-left"
            >
              <span className="w-11 h-11 rounded-2xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 flex items-center justify-center">
                <PlusCircle className="w-6 h-6" strokeWidth={2.4} />
              </span>
              <span className="text-base font-extrabold text-stone-900 dark:text-forest-50 leading-tight mt-2">
                {t.tiles.addSale}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('history', 'all')}
              className="min-h-[104px] rounded-3xl bg-white dark:bg-forest-850 border-2 border-stone-200 dark:border-forest-700 p-4 md:p-5 flex flex-col items-start justify-between shadow-sm active:scale-[0.98] transition text-left"
            >
              <span className="w-11 h-11 rounded-2xl bg-stone-100 dark:bg-forest-800 text-stone-800 dark:text-forest-200 flex items-center justify-center">
                <History className="w-6 h-6" strokeWidth={2.4} />
              </span>
              <span className="text-base font-extrabold text-stone-900 dark:text-forest-50 leading-tight mt-2">
                {t.tiles.previousSales}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSheet('payments')}
              className="min-h-[104px] rounded-3xl bg-white dark:bg-forest-850 border-2 border-stone-200 dark:border-forest-700 p-4 md:p-5 flex flex-col items-start justify-between shadow-sm active:scale-[0.98] transition text-left"
            >
              <span className="w-11 h-11 rounded-2xl bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-300 flex items-center justify-center">
                <Wallet className="w-6 h-6" strokeWidth={2.4} />
              </span>
              <span className="text-base font-extrabold text-stone-900 dark:text-forest-50 leading-tight mt-2">
                {t.tiles.viewPayments}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSheet('slip')}
              className="min-h-[104px] rounded-3xl bg-white dark:bg-forest-850 border-2 border-stone-200 dark:border-forest-700 p-4 md:p-5 flex flex-col items-start justify-between shadow-sm active:scale-[0.98] transition text-left"
            >
              <span className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 flex items-center justify-center">
                <Camera className="w-6 h-6" strokeWidth={2.4} />
              </span>
              <span className="text-base font-extrabold text-stone-900 dark:text-forest-50 leading-tight mt-2">
                {t.tiles.uploadSlip}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
