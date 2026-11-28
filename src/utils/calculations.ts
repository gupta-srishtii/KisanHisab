import { getCropDisplayName } from '../i18n/translations';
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

export interface LocalizedSpeechSummary {
  displayText: string;
  speechText: string;
  hindiFallbackText: string;
  englishFallbackText: string;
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
  const safeQty =
    typeof quantity === 'number' && Number.isFinite(quantity) && quantity > 0
      ? quantity
      : 0;
  const safeRate =
    typeof ratePerUnit === 'number' && Number.isFinite(ratePerUnit) && ratePerUnit > 0
      ? ratePerUnit
      : 0;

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

function buildSentenceForLanguage(
  draft: SaleDraftInput,
  language: AppLanguage
): string {
  const qty = draft.quantity ?? 0;
  const rate = draft.ratePerUnit ?? 0;
  const totals = calculateSaleTotals(
    qty,
    rate,
    draft.deductions,
    draft.actualReceived
  );
  const cropName = getCropDisplayName(draft.crop, language);
  const totalStr = formatINRPlain(totals.totalSaleValue);
  const dedStr = formatINRPlain(totals.totalDeductions);
  const rateStr = formatINRPlain(rate);
  const expectedStr = formatINRPlain(totals.expectedPayment);
  const hasDed = totals.totalDeductions > 0;

  switch (language) {
    case 'hi': {
      const unit = draft.unit === 'quintal' ? 'क्विंटल' : 'किलो';
      const dedPart = hasDed
        ? `और ${dedStr} खर्च के काटे गए`
        : 'और कोई खर्च नहीं कटा';
      return `आपने ${qty} ${unit} ${cropName} ${rateStr} प्रति ${unit} के हिसाब से बेचा है। कुल ${totalStr} हुए ${dedPart}। आपको ${expectedStr} मिलने चाहिए। क्या यह हिसाब सही है?`;
    }
    case 'hinglish': {
      const unit = draft.unit === 'quintal' ? 'quintal' : 'kg';
      const dedPart = hasDed
        ? `aur ${dedStr} kharch kaate gaye`
        : 'aur koi kharch nahi kata';
      return `Aapne ${qty} ${unit} ${cropName} ${rateStr} per ${unit} ke hisaab se becha hai. Total ${totalStr} hua ${dedPart}. Aapko ${expectedStr} milne chahiye. Kya ye hisaab sahi hai?`;
    }
    case 'pa': {
      const unit = draft.unit === 'quintal' ? 'ਕੁਇੰਟਲ' : 'ਕਿਲੋ';
      const dedPart = hasDed
        ? `ਅਤੇ ${dedStr} ਖ਼ਰਚ ਕੱਟੇ ਗਏ`
        : 'ਅਤੇ ਕੋਈ ਖ਼ਰਚ ਨਹੀਂ ਕੱਟਿਆ';
      return `ਤੁਸੀਂ ${qty} ${unit} ${cropName} ${rateStr} ਪ੍ਰਤੀ ${unit} ਦੇ ਹਿਸਾਬ ਨਾਲ ਵੇਚੀ ਹੈ। ਕੁੱਲ ${totalStr} ਬਣੇ ${dedPart}। ਤੁਹਾਨੂੰ ${expectedStr} ਮਿਲਣੇ ਚਾਹੀਦੇ ਹਨ। ਕੀ ਇਹ ਹਿਸਾਬ ਸਹੀ ਹੈ?`;
    }
    case 'mr': {
      const unit = draft.unit === 'quintal' ? 'क्विंटल' : 'किलो';
      const dedPart = hasDed
        ? `आणि ${dedStr} खर्च वजा झाले`
        : 'आणि कोणताही खर्च वजा झाला नाही';
      return `तुम्ही ${qty} ${unit} ${cropName} ${rateStr} प्रति ${unit} दराने विकले आहे. एकूण ${totalStr} झाले ${dedPart}. तुम्हाला ${expectedStr} मिळायला हवेत. हा हिशोब बरोबर आहे का?`;
    }
    case 'gu': {
      const unit = draft.unit === 'quintal' ? 'ક્વિન્ટલ' : 'કિલો';
      const dedPart = hasDed
        ? `અને ${dedStr} ખર્ચ કપાયો`
        : 'અને કોઈ ખર્ચ કપાયો નથી';
      return `તમે ${qty} ${unit} ${cropName} ${rateStr} પ્રતિ ${unit} ના ભાવે વેચ્યો છે. કુલ ${totalStr} થયા ${dedPart}. તમને ${expectedStr} મળવા જોઈએ. શું આ હિસાબ સાચો છે?`;
    }
    case 'ta': {
      const unit = draft.unit === 'quintal' ? 'குவிண்டால்' : 'கிலோ';
      const dedPart = hasDed
        ? `மற்றும் ${dedStr} செலவு கழிக்கப்பட்டது`
        : 'செலவு ஏதும் கழிக்கப்படவில்லை';
      return `நீங்கள் ${qty} ${unit} ${cropName} ${rateStr} விலையில் விற்றுள்ளீர்கள். மொத்தம் ${totalStr}, ${dedPart}. உங்களுக்கு ${expectedStr} வர வேண்டும். இந்த கணக்கு சரியா?`;
    }
    case 'te': {
      const unit = draft.unit === 'quintal' ? 'క్వింటాల్' : 'కిలో';
      const dedPart = hasDed
        ? `మరియు ${dedStr} ఖర్చులు తగ్గించబడ్డాయి`
        : 'మరియు ఎటువంటి ఖర్చులు తగ్గించబడలేదు';
      return `మీరు ${qty} ${unit} ${cropName} ${rateStr} ధరతో అమ్మారు. మొత్తం ${totalStr} అయింది ${dedPart}. మీకు ${expectedStr} రావాలి. ఈ లెక్క సరైనదేనా?`;
    }
    case 'bn': {
      const unit = draft.unit === 'quintal' ? 'কুইন্টাল' : 'কেজি';
      const dedPart = hasDed
        ? `এবং ${dedStr} খরচ কাটা হয়েছে`
        : 'এবং কোনো খরচ কাটা হয়নি';
      return `আপনি ${qty} ${unit} ${cropName} ${rateStr} দরে বিক্রি করেছেন। মোট ${totalStr} হয়েছে ${dedPart}। আপনার ${expectedStr} পাওয়ার কথা। এই হিসাব কি ঠিক আছে?`;
    }
    case 'en':
    default: {
      const dedPart = hasDed
        ? `and ${dedStr} was deducted`
        : 'with no deductions';
      return `You sold ${qty} ${draft.unit} ${cropName} at ${rateStr} per ${draft.unit}. Total is ${totalStr} ${dedPart}. You should receive ${expectedStr}. Is this calculation correct?`;
    }
  }
}

export function buildConfirmationSummary(
  draft: SaleDraftInput,
  language: AppLanguage
): LocalizedSpeechSummary {
  const displayText = buildSentenceForLanguage(draft, language);
  const hindiText = buildSentenceForLanguage(draft, 'hi');
  const englishText = buildSentenceForLanguage(draft, 'en');

  // For Hinglish, ALWAYS speak Devanagari Hindi so TTS never uses a robotic English accent
  const speechText = language === 'hinglish' ? hindiText : displayText;

  return {
    displayText,
    speechText,
    hindiFallbackText: hindiText,
    englishFallbackText: englishText,
  };
}
