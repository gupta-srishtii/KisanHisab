import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  Mic,
  Search,
  Sprout,
  Wheat,
} from 'lucide-react';
import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import { PHASE3_COPY } from '../i18n/phase3Translations';
import { getCropDisplayName, TRANSLATIONS } from '../i18n/translations';
import { formatINR } from '../store/salesStore';
import type { AppLanguage, Sale, SaleStatus } from '../types/sale';

export type HistoryStatusFilter = 'all' | 'paid' | 'partial' | 'pending' | 'mismatch';

interface HistoryScreenProps {
  language: AppLanguage;
  sales: Sale[];
  filter: HistoryStatusFilter;
  onChangeFilter: (filter: HistoryStatusFilter) => void;
  onSelectSale: (sale: Sale) => void;
  onOpenVoiceModal: () => void;
}

const STATUS_STYLE: Record<
  SaleStatus,
  { badge: string; border: string; Icon: typeof CheckCircle2 }
> = {
  paid: {
    badge:
      'bg-emerald-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    border: 'border-stone-200 dark:border-forest-700',
    Icon: CheckCircle2,
  },
  partial: {
    badge:
      'bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-300 border-amberwarm-500/40 dark:border-amber-600/50',
    border: 'border-amberwarm-500/40 dark:border-amber-600/50',
    Icon: Clock,
  },
  pending: {
    badge:
      'bg-orange-100 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700/60',
    border: 'border-orange-300/80 dark:border-orange-700/60',
    Icon: Clock,
  },
  mismatch: {
    badge:
      'bg-red-100 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800/70',
    border: 'border-red-300 dark:border-red-800/70',
    Icon: AlertTriangle,
  },
  draft: {
    badge:
      'bg-stone-100 dark:bg-forest-800 text-stone-700 dark:text-forest-200 border-stone-300 dark:border-forest-700',
    border: 'border-stone-200 dark:border-forest-700',
    Icon: Clock,
  },
};

function CropIcon({ crop }: { crop: string }) {
  const isOilseed = crop.toLowerCase() === 'sarson';
  if (isOilseed) {
    return (
      <div className="w-12 h-12 rounded-2xl bg-amberwarm-100 dark:bg-amber-950/50 text-amberwarm-700 dark:text-amber-300 flex items-center justify-center shrink-0">
        <Sprout className="w-6 h-6" strokeWidth={2.4} />
      </div>
    );
  }
  return (
    <div className="w-12 h-12 rounded-2xl bg-harvest-100 dark:bg-emerald-950/60 text-harvest-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
      <Wheat className="w-6 h-6" strokeWidth={2.4} />
    </div>
  );
}

function withinDays(dateStr: string, days: number): boolean {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return true;
  const now = new Date();
  const diffMs = now.getTime() - parsed.getTime();
  return diffMs <= days * 24 * 60 * 60 * 1000;
}

export function HistoryScreen({
  language,
  sales,
  filter,
  onChangeFilter,
  onSelectSale,
  onOpenVoiceModal,
}: HistoryScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [cropFilter, setCropFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<'all' | '7d' | '30d'>('all');

  const t = TRANSLATIONS[language];
  const h3 = PHASE3_COPY[language].historyExtra;
  const emptyCopy = EMPTY_AND_PROFILE_COPY[language];

  const uniqueCrops = Array.from(new Set(sales.map((s) => s.crop))).filter(Boolean);

  const filteredSales = sales.filter((sale) => {
    if (filter !== 'all' && sale.status !== filter) return false;
    if (cropFilter !== 'all' && sale.crop !== cropFilter) return false;
    if (dateRange === '7d' && !withinDays(sale.saleDate, 7)) return false;
    if (dateRange === '30d' && !withinDays(sale.saleDate, 30)) return false;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = [
        sale.crop,
        getCropDisplayName(sale.crop, language),
        sale.buyerOrMandi,
        sale.rawTranscript,
        String(sale.expectedPayment),
        String(sale.ratePerUnit),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const statusPills: Array<{ id: HistoryStatusFilter; label: string }> = [
    { id: 'all', label: t.history.filterAll },
    { id: 'paid', label: t.statusLabels.paid },
    { id: 'partial', label: t.statusLabels.partial },
    { id: 'pending', label: t.statusLabels.pending },
    { id: 'mismatch', label: h3.statusCheckDiff },
  ];

  return (
    <div className="py-2 md:py-4 space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900 dark:text-forest-50">
        {t.history.title}
      </h1>

      {/* Search + Crop & Date Selectors responsive row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
        <div className="md:col-span-6 flex items-center rounded-2xl bg-white dark:bg-forest-850 border-2 border-stone-200 dark:border-forest-700 focus-within:border-harvest-700 dark:focus-within:border-emerald-400 px-3.5 shadow-sm">
          <Search className="w-5 h-5 text-stone-400 dark:text-forest-200 shrink-0" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={h3.searchPlaceholder}
            className="w-full min-h-[50px] bg-transparent pl-2.5 text-sm font-bold text-stone-900 dark:text-forest-50 placeholder:text-stone-400 dark:placeholder:text-forest-200/70 focus:outline-none"
          />
        </div>

        <div className="md:col-span-6 grid grid-cols-2 gap-2">
          <select
            aria-label="Filter by crop"
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="min-h-[50px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-850 px-3 text-xs font-extrabold text-stone-800 dark:text-forest-50 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
          >
            <option value="all">{h3.allCrops}</option>
            {uniqueCrops.map((crop) => (
              <option key={crop} value={crop}>
                {getCropDisplayName(crop, language)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by date"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as 'all' | '7d' | '30d')}
            className="min-h-[50px] rounded-2xl border-2 border-stone-200 dark:border-forest-700 bg-white dark:bg-forest-850 px-3 text-xs font-extrabold text-stone-800 dark:text-forest-50 focus:border-harvest-700 dark:focus:border-emerald-400 focus:outline-none"
          >
            <option value="all">{h3.allTime}</option>
            <option value="7d">{h3.last7Days}</option>
            <option value="30d">{h3.last30Days}</option>
          </select>
        </div>
      </div>

      {/* Large Scrollable Status Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {statusPills.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeFilter(item.id)}
              className={`min-h-[48px] px-4 rounded-2xl text-xs sm:text-sm font-extrabold border-2 whitespace-nowrap shrink-0 transition active:scale-95 ${active
                ? 'bg-harvest-700 dark:bg-harvest-600 text-white border-harvest-700 dark:border-emerald-500 shadow-sm'
                : 'bg-white dark:bg-forest-850 text-stone-700 dark:text-forest-200 border-stone-200 dark:border-forest-700'
                }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Sales Cards or Clean Empty State */}
      {sales.length === 0 ? (
        <div className="max-w-lg mx-auto rounded-3xl bg-white dark:bg-forest-850 border-2 border-harvest-600/25 dark:border-forest-700 p-6 md:p-8 text-center space-y-4 shadow-sm mt-2">
          <div className="w-20 h-20 rounded-full bg-harvest-100 dark:bg-emerald-950/60 text-harvest-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
            <Mic className="w-10 h-10" strokeWidth={2.4} />
          </div>
          <p className="text-lg font-extrabold text-stone-900 dark:text-forest-50 leading-snug">
            {emptyCopy.historyNoSalesYet}
          </p>
          <button
            type="button"
            onClick={onOpenVoiceModal}
            className="w-full min-h-[60px] rounded-2xl bg-harvest-700 hover:bg-harvest-800 dark:bg-harvest-600 dark:hover:bg-harvest-700 text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition"
          >
            <Mic className="w-5 h-5" strokeWidth={2.5} />
            {emptyCopy.historySpeakFirstSaleBtn}
          </button>
        </div>
      ) : filteredSales.length === 0 ? (
        <div className="max-w-lg mx-auto rounded-3xl bg-white dark:bg-forest-850 border-2 border-dashed border-stone-300 dark:border-forest-700 p-8 text-center">
          <p className="text-base font-extrabold text-stone-700 dark:text-forest-200">
            {emptyCopy.historyNoMatchText}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredSales.map((sale) => {
            const style = STATUS_STYLE[sale.status];
            const StatusIcon = style.Icon;
            const balance = Math.max(0, sale.expectedPayment - sale.actualReceived);

            return (
              <article
                key={sale.id}
                className={`rounded-3xl bg-white dark:bg-forest-850 border-2 ${style.border} p-4 shadow-sm transition`}
              >
                <button
                  type="button"
                  onClick={() => onSelectSale(sale)}
                  className="w-full text-left active:scale-[0.99] transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CropIcon crop={sale.crop} />
                      <div className="min-w-0">
                        <h2 className="text-lg font-extrabold text-stone-900 dark:text-forest-50 truncate">
                          {getCropDisplayName(sale.crop, language)}
                        </h2>
                        <p className="text-sm font-bold text-stone-700 dark:text-forest-200">
                          {sale.quantity} {t.units[sale.unit]} ×{' '}
                          {formatINR(sale.ratePerUnit)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold border shrink-0 ${style.badge}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
                      {t.statusLabels[sale.status]}
                    </span>
                  </div>

                  {/* Expected vs Balance bar */}
                  <div className="mt-3.5 pt-3 border-t border-stone-100 dark:border-forest-700 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-stone-500 dark:text-forest-200">
                        {t.history.expectedLabel}
                      </p>
                      <p className="text-xl font-extrabold text-stone-900 dark:text-forest-50">
                        {formatINR(sale.expectedPayment)}
                      </p>
                    </div>

                    {balance > 0 ? (
                      <div className="text-right">
                        <p className="text-xs font-semibold text-amberwarm-700 dark:text-amber-300">
                          {t.history.balanceLabel}
                        </p>
                        <p className="text-lg font-extrabold text-amberwarm-700 dark:text-amber-300">
                          {formatINR(balance)}
                        </p>
                      </div>
                    ) : (
                      <div className="text-right">
                        <p className="text-xs font-semibold text-harvest-700 dark:text-emerald-300">
                          {t.history.receivedLabel}
                        </p>
                        <p className="text-lg font-extrabold text-harvest-700 dark:text-emerald-300">
                          {formatINR(sale.actualReceived)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Meta line */}
                  <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-stone-500 dark:text-forest-200 gap-2">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{sale.buyerOrMandi}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                      {sale.saleDate}
                      <ChevronRight className="w-4 h-4 ml-0.5 text-stone-400 dark:text-forest-200" />
                    </span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
