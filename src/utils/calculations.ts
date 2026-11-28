import type { AppLanguage, SaleDeductions, SaleStatus, SaleUnit } from '../types/sale';

export interface SaleCalculationResult {
  totalSaleValue: number;
  totalDeductions: number;
  expectedPayment: number;
  actualReceived: number;
  balance: number;
  status: Exclude<SaleStatus, 'draft'>;
}

export interface SaleDraftInput {
  crop: string;
  quantity: number | null;
  unit: SaleUnit;
  ratePerUnit: number | null;
  saleDate: string;
  buyerOrMandi: string;
  deductions: SaleDeductions;
  actualReceived: number;
  rawTranscript: string;
}

export function formatINRPlain(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function getTodayISODate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayISODate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function sanitizeAmount(value: number | null | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.round(value);
}

export function calculateSaleTotals(
  quantity: number | null,
  ratePerUnit: number | null,
  deductions: SaleDeductions,
  actualReceived = 0
): SaleCalculationResult {
  const safeQty = typeof quantity === 'number' && Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  const safeRate = typeof ratePerUnit === 'number' && Number.isFinite(ratePerUnit) && ratePerUnit > 0 ? ratePerUnit : 0;

  const totalSaleValue = Math.round(safeQty * safeRate);
  const totalDeductions =
    sanitizeAmount(deductions.transport) +
    sanitizeAmount(deductions.labour) +
    sanitizeAmount(deductions.commission) +
    sanitizeAmount(deductions.other);

  const expectedPayment = Math.max(0, totalSaleValue - totalDeductions);
  const safeReceived = sanitizeAmount(actualReceived);
  const balance = Math.max(0, expectedPayment - safeReceived);

  let status: Exclude<SaleStatus, 'draft'> = 'pending';
  if (expectedPayment > 0 && safeReceived >= expectedPayment) {
    status = 'paid';
  } else if (safeReceived > 0 && safeReceived < expectedPayment) {
    status = 'partial';
  }

  return {
    totalSaleValue,
    totalDeductions,
    expectedPayment,
    actualReceived: safeReceived,
    balance,
    status,
  };
}

const CROP_SPEECH_NAMES: Record<string, Record<AppLanguage, string>> = {
  Gehun: { hi: 'गेहूँ', hinglish: 'gehun', en: 'Wheat' },
  Dhaan: { hi: 'धान', hinglish: 'dhaan', en: 'Paddy' },
  Sarson: { hi: 'सरसों', hinglish: 'sarson', en: 'Mustard' },
  Chana: { hi: 'चना', hinglish: 'chana', en: 'Gram' },
  Makka: { hi: 'मक्का', hinglish: 'makka', en: 'Maize' },
  Kapas: { hi: 'कपास', hinglish: 'kapas', en: 'Cotton' },
  Ganna: { hi: 'गन्ना', hinglish: 'ganna', en: 'Sugarcane' },
  Aloo: { hi: 'आलू', hinglish: 'aloo', en: 'Potato' },
  Pyaaz: { hi: 'प्याज', hinglish: 'pyaaz', en: 'Onion' },
  Soybean: { hi: 'सोयाबीन', hinglish: 'soybean', en: 'Soybean' },
  Bajra: { hi: 'बाजरा', hinglish: 'bajra', en: 'Bajra' },
  Moong: { hi: 'मूंग', hinglish: 'moong', en: 'Moong' },
  Arhar: { hi: 'अरहर', hinglish: 'arhar', en: 'Arhar' },
};

function formatDeductionParts(deductions: SaleDeductions, language: AppLanguage): string {
  const labels: Record<keyof SaleDeductions, Record<AppLanguage, string>> = {
    transport: { hi: 'ट्रांसपोर्ट', hinglish: 'transport', en: 'transport' },
    labour: { hi: 'मजदूरी', hinglish: 'labour', en: 'labour' },
    commission: { hi: 'कमीशन', hinglish: 'commission', en: 'commission' },
    other: { hi: 'अन्य खर्च', hinglish: 'baaki kharch', en: 'other charges' },
  };

  const parts: string[] = [];
  (Object.keys(labels) as Array<keyof SaleDeductions>).forEach((key) => {
    const val = sanitizeAmount(deductions[key]);
    if (val > 0) {
      parts.push(`${formatINRPlain(val)} ${labels[key][language]}`);
    }
  });

  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  const joiner = language === 'hi' ? ' और ' : language === 'hinglish' ? ' aur ' : ' and ';
  return `${parts.slice(0, -1).join(', ')}${joiner}${parts[parts.length - 1]}`;
}

export function buildConfirmationSummary(
  draft: SaleDraftInput,
  language: AppLanguage
): string {
  const qty = draft.quantity ?? 0;
  const rate = draft.ratePerUnit ?? 0;
  const totals = calculateSaleTotals(qty, rate, draft.deductions, draft.actualReceived);
  const cropName = CROP_SPEECH_NAMES[draft.crop]?.[language] ?? draft.crop;
  const unitLabel =
    language === 'hi'
      ? draft.unit === 'quintal'
        ? 'क्विंटल'
        : 'किलो'
      : draft.unit;

  const dedText = formatDeductionParts(draft.deductions, language);

  if (language === 'hi') {
    const dedSentence = dedText
      ? `और ${dedText} के काटे गए`
      : 'और कोई मंडी खर्च नहीं कटा';
    const receivedNote =
      totals.actualReceived > 0
        ? ` इसमें से ${formatINRPlain(totals.actualReceived)} मिल चुके हैं।`
        : '';
    return `आपने ${qty} ${unitLabel} ${cropName} ${formatINRPlain(rate)} प्रति ${unitLabel} के हिसाब से बेचा है। कुल ${formatINRPlain(totals.totalSaleValue)} हुए ${dedSentence}। आपको ${formatINRPlain(totals.expectedPayment)} मिलने चाहिए।${receivedNote} क्या यह हिसाब सही है?`;
  }

  if (language === 'hinglish') {
    const dedSentence = dedText
      ? `aur ${dedText} ke kaate gaye`
      : 'aur koi kharch nahi kata';
    const receivedNote =
      totals.actualReceived > 0
        ? ` Isme se ${formatINRPlain(totals.actualReceived)} mil chuke hain.`
        : '';
    return `Aapne ${qty} ${unitLabel} ${cropName} ${formatINRPlain(rate)} per ${unitLabel} ke hisaab se becha hai. Total ${formatINRPlain(totals.totalSaleValue)} hua ${dedSentence}. Aapko ${formatINRPlain(totals.expectedPayment)} milne chahiye.${receivedNote} Kya ye hisaab sahi hai?`;
  }

  const dedSentence = dedText
    ? `and ${dedText} was deducted`
    : 'with zero deductions';
  const receivedNote =
    totals.actualReceived > 0
      ? ` You have already received ${formatINRPlain(totals.actualReceived)}.`
      : '';
  return `You sold ${qty} ${unitLabel} ${cropName} at ${formatINRPlain(rate)} per ${unitLabel}. Total value is ${formatINRPlain(totals.totalSaleValue)} ${dedSentence}. You should receive ${formatINRPlain(totals.expectedPayment)}.${receivedNote} Is this calculation correct?`;
}
