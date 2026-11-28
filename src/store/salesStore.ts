import { useSyncExternalStore } from 'react';
import { SAMPLE_SALES } from '../data/sampleSales';
import type { AppLanguage, Sale, SaleDeductions, SaleStatus, SaleUnit } from '../types/sale';
import { calculateSaleTotals, getTodayISODate, sanitizeAmount } from '../utils/calculations';

const SALES_STORAGE_KEY = 'kisanhisab_sales_v1';
const LANGUAGE_STORAGE_KEY = 'kisanhisab_language_v1';
const FARMER_NAME_STORAGE_KEY = 'kisanhisab_farmer_name_v1';
const PHONE_STORAGE_KEY = 'kisanhisab_phone_v1';
const ONBOARDING_STORAGE_KEY = 'kisanhisab_onboarding_done_v1';

const VALID_LANGUAGES: readonly AppLanguage[] = [
  'hi',
  'hinglish',
  'en',
  'pa',
  'mr',
  'gu',
  'ta',
  'te',
  'bn',
];

interface StoreState {
  sales: Sale[];
  language: AppLanguage;
  farmerName: string;
  phoneNumber: string;
  onboardingDone: boolean;
}

export interface SaveSalePayload {
  id?: string;
  crop: string;
  quantity: number;
  unit: SaleUnit;
  ratePerUnit: number;
  saleDate?: string;
  buyerOrMandi?: string;
  deductions: SaleDeductions;
  actualReceived?: number;
  rawTranscript?: string;
  isDraft?: boolean;
  status?: SaleStatus;
}

const listeners = new Set<() => void>();

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage restrictions
  }
}

function seedAndLoadSales(): Sale[] {
  const raw = safeGetItem(SALES_STORAGE_KEY);
  if (raw === null) {
    const initial = SAMPLE_SALES.map((sale) => ({
      ...sale,
      deductions: { ...sale.deductions },
    }));
    safeSetItem(SALES_STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Sale[];
    }
  } catch {
    // Fall back to sample data if storage was corrupted
  }

  const fallback = SAMPLE_SALES.map((sale) => ({
    ...sale,
    deductions: { ...sale.deductions },
  }));
  safeSetItem(SALES_STORAGE_KEY, JSON.stringify(fallback));
  return fallback;
}

function loadLanguage(): AppLanguage {
  const saved = safeGetItem(LANGUAGE_STORAGE_KEY) as AppLanguage | null;
  if (saved && VALID_LANGUAGES.includes(saved)) {
    return saved;
  }
  safeSetItem(LANGUAGE_STORAGE_KEY, 'hi');
  return 'hi';
}

function loadFarmerName(): string {
  return safeGetItem(FARMER_NAME_STORAGE_KEY) ?? '';
}

function loadPhoneNumber(): string {
  return safeGetItem(PHONE_STORAGE_KEY) ?? '';
}

function loadOnboardingDone(): boolean {
  return safeGetItem(ONBOARDING_STORAGE_KEY) === 'true';
}

let state: StoreState = {
  sales: seedAndLoadSales(),
  language: loadLanguage(),
  farmerName: loadFarmerName(),
  phoneNumber: loadPhoneNumber(),
  onboardingDone: loadOnboardingDone(),
};

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function calculateSalesSummary(sales: Sale[]): {
  totalSales: number;
  pendingPayments: number;
  paidCount: number;
  unpaidCount: number;
  confirmedCount: number;
  draftCount: number;
} {
  let totalSales = 0;
  let pendingPayments = 0;
  let paidCount = 0;
  let unpaidCount = 0;
  let draftCount = 0;

  for (const sale of sales) {
    if (sale.status === 'draft') {
      draftCount += 1;
      continue;
    }
    totalSales += sale.expectedPayment;
    const balance = Math.max(0, sale.expectedPayment - sale.actualReceived);
    pendingPayments += balance;

    if (sale.status === 'paid' && balance === 0) {
      paidCount += 1;
    } else {
      unpaidCount += 1;
    }
  }

  return {
    totalSales,
    pendingPayments,
    paidCount,
    unpaidCount,
    confirmedCount: paidCount + unpaidCount,
    draftCount,
  };
}

export const salesStore = {
  getSnapshot(): StoreState {
    return state;
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  setLanguage(language: AppLanguage): void {
    if (state.language === language) return;
    safeSetItem(LANGUAGE_STORAGE_KEY, language);
    state = { ...state, language };
    emitChange();
  },

  setFarmerName(farmerName: string): void {
    safeSetItem(FARMER_NAME_STORAGE_KEY, farmerName);
    state = { ...state, farmerName };
    emitChange();
  },

  completeOnboarding(phoneNumber: string): void {
    const cleanPhone = phoneNumber.replace(/\D/g, '').slice(0, 10);
    safeSetItem(PHONE_STORAGE_KEY, cleanPhone);
    safeSetItem(ONBOARDING_STORAGE_KEY, 'true');
    state = {
      ...state,
      phoneNumber: cleanPhone,
      onboardingDone: true,
    };
    emitChange();
  },

  logout(): void {
    safeRemoveItem(PHONE_STORAGE_KEY);
    safeSetItem(ONBOARDING_STORAGE_KEY, 'false');
    state = {
      ...state,
      phoneNumber: '',
      onboardingDone: false,
    };
    emitChange();
  },

  saveSale(payload: SaveSalePayload): Sale {
    const cleanDeductions: SaleDeductions = {
      transport: sanitizeAmount(payload.deductions.transport),
      labour: sanitizeAmount(payload.deductions.labour),
      commission: sanitizeAmount(payload.deductions.commission),
      other: sanitizeAmount(payload.deductions.other),
    };

    const totals = calculateSaleTotals(
      payload.quantity,
      payload.ratePerUnit,
      cleanDeductions,
      payload.actualReceived ?? 0
    );

    const record: Sale = {
      id: payload.id ?? `sale-${Date.now()}`,
      crop: payload.crop.trim() || 'Gehun',
      quantity: payload.quantity > 0 ? payload.quantity : 0,
      unit: payload.unit,
      ratePerUnit: payload.ratePerUnit > 0 ? Math.round(payload.ratePerUnit) : 0,
      saleDate: payload.saleDate?.trim() || getTodayISODate(),
      buyerOrMandi: payload.buyerOrMandi?.trim() || 'Local Mandi',
      deductions: cleanDeductions,
      totalSaleValue: totals.totalSaleValue,
      totalDeductions: totals.totalDeductions,
      expectedPayment: totals.expectedPayment,
      actualReceived: totals.actualReceived,
      status: payload.isDraft ? 'draft' : payload.status ?? totals.status,
      rawTranscript: payload.rawTranscript?.trim() || '',
    };

    const exists = state.sales.some((s) => s.id === record.id);
    const nextSales = exists
      ? state.sales.map((s) => (s.id === record.id ? record : s))
      : [record, ...state.sales];

    safeSetItem(SALES_STORAGE_KEY, JSON.stringify(nextSales));
    state = { ...state, sales: nextSales };
    emitChange();
    return record;
  },

  updatePayment(id: string, actualReceived: number, status?: SaleStatus): Sale | null {
    const target = state.sales.find((s) => s.id === id);
    if (!target) return null;

    const cleanReceived = sanitizeAmount(actualReceived);
    const totals = calculateSaleTotals(
      target.quantity,
      target.ratePerUnit,
      target.deductions,
      cleanReceived
    );

    const nextStatus: SaleStatus = status ?? totals.status;
    const updated: Sale = {
      ...target,
      actualReceived: cleanReceived,
      status: nextStatus,
    };

    const nextSales = state.sales.map((s) => (s.id === id ? updated : s));
    safeSetItem(SALES_STORAGE_KEY, JSON.stringify(nextSales));
    state = { ...state, sales: nextSales };
    emitChange();
    return updated;
  },

  deleteSale(id: string): void {
    const nextSales = state.sales.filter((s) => s.id !== id);
    safeSetItem(SALES_STORAGE_KEY, JSON.stringify(nextSales));
    state = { ...state, sales: nextSales };
    emitChange();
  },

  resetSampleData(): void {
    const fresh = SAMPLE_SALES.map((sale) => ({
      ...sale,
      deductions: { ...sale.deductions },
    }));
    safeSetItem(SALES_STORAGE_KEY, JSON.stringify(fresh));
    state = { ...state, sales: fresh };
    emitChange();
  },
};

export function useSalesStore(): StoreState & {
  summary: ReturnType<typeof calculateSalesSummary>;
  setLanguage: (lang: AppLanguage) => void;
  setFarmerName: (name: string) => void;
  completeOnboarding: (phone: string) => void;
  logout: () => void;
  saveSale: (payload: SaveSalePayload) => Sale;
  updatePayment: (id: string, actualReceived: number, status?: SaleStatus) => Sale | null;
  deleteSale: (id: string) => void;
  resetSampleData: () => void;
} {
  const snapshot = useSyncExternalStore(
    salesStore.subscribe,
    salesStore.getSnapshot,
    salesStore.getSnapshot
  );

  const summary = calculateSalesSummary(snapshot.sales);

  return {
    ...snapshot,
    summary,
    setLanguage: salesStore.setLanguage,
    setFarmerName: salesStore.setFarmerName,
    completeOnboarding: salesStore.completeOnboarding,
    logout: salesStore.logout,
    saveSale: salesStore.saveSale,
    updatePayment: salesStore.updatePayment,
    deleteSale: salesStore.deleteSale,
    resetSampleData: salesStore.resetSampleData,
  };
}
