import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Sprout,
  Wheat,
} from 'lucide-react';
import { getCropDisplayName, TRANSLATIONS } from '../i18n/translations';
import { formatINR } from '../store/salesStore';
import type { AppLanguage, Sale, SaleStatus } from '../types/sale';

interface HistoryScreenProps {
  language: AppLanguage;
  sales: Sale[];
  filter: 'all' | 'due' | 'paid';
  onChangeFilter: (filter: 'all' | 'due' | 'paid') => void;
}

const STATUS_STYLE: Record<
  SaleStatus,
  { badge: string; border: string; Icon: typeof CheckCircle2 }
> = {
  paid: {
    badge: 'bg-emerald-100 text-harvest-800 border-emerald-300',
    border: 'border-stone-200',
    Icon: CheckCircle2,
  },
  partial: {
    badge: 'bg-amberwarm-100 text-amberwarm-700 border-amberwarm-500/40',
    border: 'border-amberwarm-500/40',
    Icon: Clock,
  },
  pending: {
    badge: 'bg-orange-100 text-orange-800 border-orange-300',
    border: 'border-orange-300/80',
    Icon: Clock,
  },
  mismatch: {
    badge: 'bg-red-100 text-red-800 border-red-300',
    border: 'border-red-300',
    Icon: AlertTriangle,
  },
  draft: {
    badge: 'bg-stone-100 text-stone-700 border-stone-300',
    border: 'border-stone-200',
    Icon: Clock,
  },
};

function CropIcon({ crop }: { crop: string }) {
  const isOilseed = crop.toLowerCase() === 'sarson';
  if (isOilseed) {
    return (
      <div className="w-12 h-12 rounded-2xl bg-amberwarm-100 text-amberwarm-700 flex items-center justify-center shrink-0">
        <Sprout className="w-6 h-6" strokeWidth={2.4} />
      </div>
    );
  }
  return (
    <div className="w-12 h-12 rounded-2xl bg-harvest-100 text-harvest-800 flex items-center justify-center shrink-0">
      <Wheat className="w-6 h-6" strokeWidth={2.4} />
    </div>
  );
}

export function HistoryScreen({
  language,
  sales,
  filter,
  onChangeFilter,
}: HistoryScreenProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const t = TRANSLATIONS[language];

  const filteredSales = sales.filter((sale) => {
    if (filter === 'paid') return sale.status === 'paid';
    if (filter === 'due') return sale.status !== 'paid';
    return true;
  });

  const filters: Array<{ id: 'all' | 'due' | 'paid'; label: string }> = [
    { id: 'all', label: t.history.filterAll },
    { id: 'due', label: t.history.filterDue },
    { id: 'paid', label: t.history.filterPaid },
  ];

  return (
    <div className="px-4 py-4 space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">
          {t.history.title}
        </h1>
        <p className="text-sm font-medium text-stone-600 mt-0.5">
          {t.history.subtitle}
        </p>
      </div>

      {/* Filter pills */}
      <div className="grid grid-cols-3 gap-2">
        {filters.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeFilter(item.id)}
              className={`min-h-[56px] rounded-2xl px-2 text-sm font-bold border-2 transition active:scale-95 ${
                active
                  ? 'bg-harvest-700 text-white border-harvest-700 shadow-sm'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-cream-200/50'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Sales Cards */}
      {filteredSales.length === 0 ? (
        <div className="rounded-3xl bg-white border-2 border-dashed border-stone-300 p-8 text-center">
          <p className="text-lg font-extrabold text-stone-800">
            {t.history.emptyTitle}
          </p>
          <p className="text-sm font-medium text-stone-600 mt-1">
            {t.history.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSales.map((sale) => {
            const style = STATUS_STYLE[sale.status];
            const StatusIcon = style.Icon;
            const balance = Math.max(0, sale.expectedPayment - sale.actualReceived);
            const isExpanded = expandedId === sale.id;

            return (
              <article
                key={sale.id}
                className={`rounded-3xl bg-white border-2 ${style.border} p-4 shadow-sm transition`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : sale.id)
                  }
                  className="w-full text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CropIcon crop={sale.crop} />
                      <div className="min-w-0">
                        <h2 className="text-lg font-extrabold text-stone-900 truncate">
                          {getCropDisplayName(sale.crop, language)}
                        </h2>
                        <p className="text-sm font-bold text-stone-700">
                          {sale.quantity} {t.units[sale.unit]} ×{' '}
                          {formatINR(sale.ratePerUnit)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border shrink-0 ${style.badge}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
                      {t.statusLabels[sale.status]}
                    </span>
                  </div>

                  {/* Expected vs Balance bar */}
                  <div className="mt-3.5 pt-3 border-t border-stone-100 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-stone-500">
                        {t.history.expectedLabel}
                      </p>
                      <p className="text-xl font-extrabold text-stone-900">
                        {formatINR(sale.expectedPayment)}
                      </p>
                    </div>

                    {balance > 0 ? (
                      <div className="text-right">
                        <p className="text-xs font-semibold text-amberwarm-700">
                          {t.history.balanceLabel}
                        </p>
                        <p className="text-lg font-extrabold text-amberwarm-700">
                          {formatINR(balance)}
                        </p>
                      </div>
                    ) : (
                      <div className="text-right">
                        <p className="text-xs font-semibold text-harvest-700">
                          {t.history.receivedLabel}
                        </p>
                        <p className="text-lg font-extrabold text-harvest-700">
                          {formatINR(sale.actualReceived)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Meta line */}
                  <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-stone-500 gap-2">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{sale.buyerOrMandi}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                      {sale.saleDate}
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 ml-1" />
                      ) : (
                        <ChevronDown className="w-4 h-4 ml-1" />
                      )}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-stone-100 space-y-2 text-xs text-stone-700">
                    <div className="flex items-center justify-between font-semibold bg-cream-100 rounded-xl px-3 py-2">
                      <span>{t.history.deductionsLabel}</span>
                      <span className="font-extrabold text-stone-900">
                        − {formatINR(sale.totalDeductions)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between font-semibold bg-cream-100 rounded-xl px-3 py-2">
                      <span>{t.history.receivedLabel}</span>
                      <span className="font-extrabold text-stone-900">
                        {formatINR(sale.actualReceived)}
                      </span>
                    </div>
                    {sale.rawTranscript && (
                      <div className="bg-harvest-50/70 rounded-xl px-3 py-2">
                        <p className="font-bold text-harvest-800 mb-0.5">
                          {t.history.mandiNoteLabel}
                        </p>
                        <p className="text-stone-700 leading-relaxed">
                          “{sale.rawTranscript}”
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
