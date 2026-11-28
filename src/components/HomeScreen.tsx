import {
  Camera,
  CheckCircle2,
  Clock,
  History,
  IndianRupee,
  Mic,
  PlusCircle,
  Wallet,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { formatINR } from '../store/salesStore';
import type { AppLanguage, AppTab } from '../types/sale';

export type Phase2SheetType = 'voice' | 'manual' | 'slip';

interface HomeScreenProps {
  language: AppLanguage;
  farmerName: string;
  totalSales: number;
  pendingPayments: number;
  totalCount: number;
  unpaidCount: number;
  onNavigateTab: (tab: AppTab, historyFilter?: 'all' | 'due') => void;
  onOpenSheet: (sheet: Phase2SheetType) => void;
}

export function HomeScreen({
  language,
  farmerName,
  totalSales,
  pendingPayments,
  totalCount,
  unpaidCount,
  onNavigateTab,
  onOpenSheet,
}: HomeScreenProps) {
  const t = TRANSLATIONS[language];
  const greeting = farmerName.trim()
    ? t.greetingNamed(farmerName.trim())
    : t.greetingDefault;

  return (
    <div className="px-4 py-4 space-y-5">
      {/* Greeting */}
      <div className="flex items-center justify-between px-1">
        <div>
          <p className="text-sm font-semibold text-harvest-700">{greeting}</p>
          <p className="text-xs font-medium text-stone-600">{t.subtitle}</p>
        </div>
      </div>

      {/* Hero Voice Button */}
      <button
        type="button"
        onClick={() => onOpenSheet('voice')}
        className="w-full min-h-[144px] relative overflow-hidden rounded-3xl bg-gradient-to-br from-harvest-700 via-harvest-700 to-harvest-900 p-5 text-left text-white shadow-lg shadow-harvest-900/20 border-2 border-harvest-600/60 active:scale-[0.98] transition"
      >
        <div className="flex items-center gap-4">
          <div className="relative shrink-0 flex items-center justify-center w-20 h-20">
            <span className="absolute inset-0 rounded-full bg-amber-300/40 animate-mic-ring" />
            <span className="relative flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-b from-amber-400 to-amber-500 text-stone-950 shadow-xl border-4 border-amber-200/80">
              <Mic className="w-10 h-10" strokeWidth={2.5} />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-amber-200 text-xs font-bold mb-1.5">
              {t.heroCta}
            </span>
            <h1 className="text-xl sm:text-[22px] font-extrabold leading-snug text-white">
              {t.heroPrompt}
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-emerald-100/90">
              {t.heroHint}
            </p>
          </div>
        </div>
      </button>

      {/* 2 Large Visual Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('history', 'all')}
          className="min-h-[116px] rounded-3xl bg-harvest-50 border-2 border-harvest-600/25 p-4 text-left shadow-sm active:scale-[0.98] transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-harvest-700 text-white">
              <IndianRupee className="w-5 h-5" strokeWidth={2.5} />
            </span>
            <CheckCircle2 className="w-5 h-5 text-harvest-700/70" />
          </div>
          <div className="mt-2">
            <p className="text-xs font-bold uppercase tracking-wide text-harvest-800/80">
              {t.totalSales}
            </p>
            <p className="text-2xl font-extrabold text-harvest-900 leading-tight mt-0.5">
              {formatINR(totalSales)}
            </p>
            <p className="text-xs font-semibold text-harvest-700 mt-1">
              {t.salesCountLabel(totalCount)}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('history', 'due')}
          className="min-h-[116px] rounded-3xl bg-amberwarm-50 border-2 border-amberwarm-500/40 p-4 text-left shadow-sm active:scale-[0.98] transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-amberwarm-600 text-white">
              <Clock className="w-5 h-5" strokeWidth={2.5} />
            </span>
            <Wallet className="w-5 h-5 text-amberwarm-700/70" />
          </div>
          <div className="mt-2">
            <p className="text-xs font-bold uppercase tracking-wide text-amberwarm-700">
              {t.pendingPayments}
            </p>
            <p className="text-2xl font-extrabold text-stone-900 leading-tight mt-0.5">
              {formatINR(pendingPayments)}
            </p>
            <p className="text-xs font-semibold text-amberwarm-700 mt-1">
              {unpaidCount > 0
                ? t.unpaidCountLabel(unpaidCount)
                : t.allClearLabel}
            </p>
          </div>
        </button>
      </div>

      {/* 4 Big Icon Action Tiles (2x2 Grid) */}
      <div>
        <h2 className="text-sm font-extrabold text-stone-700 px-1 mb-2.5">
          {t.quickActions}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('sales')}
            className="min-h-[104px] rounded-3xl bg-white border-2 border-stone-200 p-4 flex flex-col items-start justify-between shadow-sm hover:border-harvest-600/50 active:scale-[0.98] transition text-left"
          >
            <span className="w-11 h-11 rounded-2xl bg-harvest-100 text-harvest-800 flex items-center justify-center">
              <PlusCircle className="w-6 h-6" strokeWidth={2.4} />
            </span>
            <span className="text-base font-extrabold text-stone-900 leading-tight mt-2">
              {t.tiles.addSale}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('history', 'all')}
            className="min-h-[104px] rounded-3xl bg-white border-2 border-stone-200 p-4 flex flex-col items-start justify-between shadow-sm hover:border-harvest-600/50 active:scale-[0.98] transition text-left"
          >
            <span className="w-11 h-11 rounded-2xl bg-stone-100 text-stone-800 flex items-center justify-center">
              <History className="w-6 h-6" strokeWidth={2.4} />
            </span>
            <span className="text-base font-extrabold text-stone-900 leading-tight mt-2">
              {t.tiles.previousSales}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('history', 'due')}
            className="min-h-[104px] rounded-3xl bg-white border-2 border-stone-200 p-4 flex flex-col items-start justify-between shadow-sm hover:border-amberwarm-500/60 active:scale-[0.98] transition text-left"
          >
            <span className="w-11 h-11 rounded-2xl bg-amberwarm-100 text-amberwarm-700 flex items-center justify-center">
              <Wallet className="w-6 h-6" strokeWidth={2.4} />
            </span>
            <span className="text-base font-extrabold text-stone-900 leading-tight mt-2">
              {t.tiles.viewPayments}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSheet('slip')}
            className="min-h-[104px] rounded-3xl bg-white border-2 border-stone-200 p-4 flex flex-col items-start justify-between shadow-sm hover:border-harvest-600/50 active:scale-[0.98] transition text-left"
          >
            <span className="w-11 h-11 rounded-2xl bg-emerald-100 text-harvest-800 flex items-center justify-center">
              <Camera className="w-6 h-6" strokeWidth={2.4} />
            </span>
            <span className="text-base font-extrabold text-stone-900 leading-tight mt-2">
              {t.tiles.uploadSlip}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
