export type SaleUnit = 'quintal' | 'kg';

export type SaleStatus = 'paid' | 'partial' | 'pending' | 'mismatch' | 'draft';

export interface SaleDeductions {
  transport: number;
  labour: number;
  commission: number;
  other: number;
}

export interface Sale {
  id: string;
  crop: string;
  quantity: number;
  unit: SaleUnit;
  ratePerUnit: number;
  saleDate: string;
  buyerOrMandi: string;
  deductions: SaleDeductions;
  totalSaleValue: number;
  totalDeductions: number;
  expectedPayment: number;
  actualReceived: number;
  status: SaleStatus;
  rawTranscript: string;
}

export type AppLanguage =
  | 'hi'
  | 'hinglish'
  | 'en'
  | 'pa'
  | 'mr'
  | 'gu'
  | 'ta'
  | 'te'
  | 'bn';

export type AppTab = 'home' | 'sales' | 'history' | 'profile';

export type AppTheme = 'light' | 'dark';
