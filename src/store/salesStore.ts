import { useSyncExternalStore } from 'react';
import { SAMPLE_SALES } from '../data/sampleSales';
import type {
  AppLanguage,
  AppTheme,
  Sale,
  SaleDeductions,
  SaleStatus,
  SaleUnit,
} from '../types/sale';
import { calculateSaleTotals, getTodayISODate, sanitizeAmount } from '../utils/calculations';
import { validateIndianMobile } from '../utils/phoneValidation';

const LEGACY_SALES_STORAGE_KEY = 'kisanhisab_sales_v1';
const LANGUAGE_STORAGE_KEY = 'kisanhisab_language_v1';
const FARMER_NAME_STORAGE_KEY = 'kisanhisab_farmer_name_v1';
const PHONE_STORAGE_KEY = 'kisanhisab_phone_v1';
const ONBOARDING_STORAGE_KEY = 'kisanhisab_onboarding_done_v1';
const THEME_STORAGE_KEY = 'kisanhisab_theme_v1';
const AUTO_SPEAK_STORAGE_KEY = 'kisanhisab_autospeak_v1';

const SAMPLE_SALE_IDS = new Set(SAMPLE_SALES.map((sale) => sale.id));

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
  theme: AppTheme;
  autoSpeak: boolean;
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

function getSalesStorageKey(phoneNumber: string): string {
  const clean = phoneNumber.replace(/\D/g, '').slice(0, 10);
  return clean ? `kisanhisab_sales_${clean}` : 'kisanhisab_sales_guest';
}

function getDemoFlagKey(phoneNumber: string): string {
  const clean = phoneNumber.replace(/\D/g, '').slice(0, 10);
  return clean ? `kisanhisab_demo_loaded_${clean}` : 'kisanhisab_demo_loaded_guest';
}

function parseSalesArray(raw: string | null): Sale[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Sale[]) : [];
  } catch {
    return [];
  }
}

function loadSalesForPhone(phoneNumber: string): Sale[] {
  const clean = phoneNumber.replace(/\D/g, '').slice(0, 10);
  if (!clean) return [];

  const key = getSalesStorageKey(clean);
  const demoExplicitlyLoaded = safeGetItem(getDemoFlagKey(clean)) === 'true';

  const legacyRaw = safeGetItem(LEGACY_SALES_STORAGE_KEY);
  const scopedRaw = safeGetItem(key);

  if (scopedRaw === null && legacyRaw !== null) {
    const legacySales = parseSalesArray(legacyRaw).filter(
      (sale) => !SAMPLE_SALE_IDS.has(sale.id)
    );
    safeSetItem(key, JSON.stringify(legacySales));
    safeRemoveItem(LEGACY_SALES_STORAGE_KEY);
    return legacySales;
  }

  if (legacyRaw !== null) {
    safeRemoveItem(LEGACY_SALES_STORAGE_KEY);
  }

  const parsed = parseSalesArray(scopedRaw);
  if (!demoExplicitlyLoaded) {
    const cleaned = parsed.filter((sale) => !SAMPLE_SALE_IDS.has(sale.id));
    if (cleaned.length !== parsed.length) {
      safeSetItem(key, JSON.stringify(cleaned));
    }
    return cleaned;
  }

  return parsed;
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

function loadTheme(): AppTheme {
  return safeGetItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
}

function loadAutoSpeak(): boolean {
  return safeGetItem(AUTO_SPEAK_STORAGE_KEY) !== 'false';
}

function applyThemeToDocument(theme: AppTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

const initialPhone = loadPhoneNumber();
const initialOnboarding = loadOnboardingDone();
const initialTheme = loadTheme();
applyThemeToDocument(initialTheme);

let state: StoreState = {
  sales: initialOnboarding && initialPhone ? loadSalesForPhone(initialPhone) : [],
  language: loadLanguage(),
  farmerName: loadFarmerName(),
  phoneNumber: initialPhone,
  onboardingDone: initialOnboarding,
  theme: initialTheme,
  autoSpeak: loadAutoSpeak(),
};

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function syncSalesToBackend(phoneNumber: string, sales: Sale[]): void {
  if (typeof fetch === 'undefined') return;
  const check = validateIndianMobile(phoneNumber);
  if (!check.valid) return;

  void fetch(`/api/sales?phone=${encodeURIComponent(check.digits)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sales }),
  }).catch(() => {
    // Offline-first: silently ignore when running without Node sales backend
  });
}

function hydrateSalesFromBackend(phoneNumber: string): void {
  if (typeof fetch === 'undefined') return;
  const check = validateIndianMobile(phoneNumber);
  if (!check.valid) return;

  void fetch(`/api/sales?phone=${encodeURIComponent(check.digits)}`, {
    method: 'GET',
  })
    .then(async (res) => {
      if (!res.ok) return null;
      return (await res.json()) as { sales?: unknown };
    })
    .then((payload) => {
      if (!payload || !Array.isArray(payload.sales)) return;
      if (state.phoneNumber !== check.digits || !state.onboardingDone) return;

      const remoteSales = payload.sales as Sale[];
      if (remoteSales.length > 0 && state.sales.length === 0) {
        safeSetItem(getSalesStorageKey(check.digits), JSON.stringify(remoteSales));
        state = { ...state, sales: remoteSales };
        emitChange();
      } else if (state.sales.length > 0 && remoteSales.length === 0) {
        syncSalesToBackend(check.digits, state.sales);
      }
    })
    .catch(() => {
      // Offline or serverless deployment without persistent disk: localStorage remains truth
    });
}

if (initialOnboarding && initialPhone) {
  hydrateSalesFromBackend(initialPhone);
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

  setTheme(theme: AppTheme): void {
    if (state.theme === theme) return;
    safeSetItem(THEME_STORAGE_KEY, theme);
    applyThemeToDocument(theme);
    state = { ...state, theme };
    emitChange();
  },

  setAutoSpeak(autoSpeak: boolean): void {
    if (state.autoSpeak === autoSpeak) return;
    safeSetItem(AUTO_SPEAK_STORAGE_KEY, String(autoSpeak));
    state = { ...state, autoSpeak };
    emitChange();
  },

  completeOnboarding(phoneNumber: string): void {
    const cleanPhone = phoneNumber.replace(/\D/g, '').slice(0, 10);
    safeSetItem(PHONE_STORAGE_KEY, cleanPhone);
    safeSetItem(ONBOARDING_STORAGE_KEY, 'true');
    const userSales = loadSalesForPhone(cleanPhone);
    state = {
      ...state,
      phoneNumber: cleanPhone,
      onboardingDone: true,
      sales: userSales,
    };
    emitChange();
    hydrateSalesFromBackend(cleanPhone);
  },

  logout(): void {
    safeRemoveItem(PHONE_STORAGE_KEY);
    safeSetItem(ONBOARDING_STORAGE_KEY, 'false');
    state = {
      ...state,
      phoneNumber: '',
      onboardingDone: false,
      sales: [],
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

    safeSetItem(getSalesStorageKey(state.phoneNumber), JSON.stringify(nextSales));
    state = { ...state, sales: nextSales };
    emitChange();
    syncSalesToBackend(state.phoneNumber, nextSales);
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
    safeSetItem(getSalesStorageKey(state.phoneNumber), JSON.stringify(nextSales));
    state = { ...state, sales: nextSales };
    emitChange();
    syncSalesToBackend(state.phoneNumber, nextSales);
    return updated;
  },

  deleteSale(id: string): void {
    const nextSales = state.sales.filter((s) => s.id !== id);
    safeSetItem(getSalesStorageKey(state.phoneNumber), JSON.stringify(nextSales));
    state = { ...state, sales: nextSales };
    emitChange();
    syncSalesToBackend(state.phoneNumber, nextSales);
  },

  clearAllMyData(): void {
    safeSetItem(getSalesStorageKey(state.phoneNumber), JSON.stringify([]));
    safeRemoveItem(getDemoFlagKey(state.phoneNumber));
    state = { ...state, sales: [] };
    emitChange();
    syncSalesToBackend(state.phoneNumber, []);
  },

  loadDemoData(): void {
    const fresh = SAMPLE_SALES.map((sale) => ({
      ...sale,
      deductions: { ...sale.deductions },
    }));
    safeSetItem(getDemoFlagKey(state.phoneNumber), 'true');
    safeSetItem(getSalesStorageKey(state.phoneNumber), JSON.stringify(fresh));
    state = { ...state, sales: fresh };
    emitChange();
    syncSalesToBackend(state.phoneNumber, fresh);
  },
};

export function useSalesStore(): StoreState & {
  summary: ReturnType<typeof calculateSalesSummary>;
  setLanguage: (lang: AppLanguage) => void;
  setFarmerName: (name: string) => void;
  setTheme: (theme: AppTheme) => void;
  setAutoSpeak: (enabled: boolean) => void;
  completeOnboarding: (phone: string) => void;
  logout: () => void;
  saveSale: (payload: SaveSalePayload) => Sale;
  updatePayment: (id: string, actualReceived: number, status?: SaleStatus) => Sale | null;
  deleteSale: (id: string) => void;
  clearAllMyData: () => void;
  loadDemoData: () => void;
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
    setTheme: salesStore.setTheme,
    setAutoSpeak: salesStore.setAutoSpeak,
    completeOnboarding: salesStore.completeOnboarding,
    logout: salesStore.logout,
    saveSale: salesStore.saveSale,
    updatePayment: salesStore.updatePayment,
    deleteSale: salesStore.deleteSale,
    clearAllMyData: salesStore.clearAllMyData,
    loadDemoData: salesStore.loadDemoData,
  };
}
