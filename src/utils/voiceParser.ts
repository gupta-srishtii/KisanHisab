import type { AppLanguage, SaleDeductions, SaleUnit } from '../types/sale';
import {
  getTodayISODate,
  getYesterdayISODate,
  type SaleDraftInput,
} from './calculations';

export type RequiredSaleField = 'crop' | 'quantity' | 'ratePerUnit';

export interface ParsedSalePatch {
  crop?: string;
  quantity?: number;
  unit?: SaleUnit;
  ratePerUnit?: number;
  saleDate?: string;
  buyerOrMandi?: string;
  deductions?: Partial<SaleDeductions>;
  actualReceived?: number;
}

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const WORD_NUMBERS: Record<string, number> = {
  ek: 1,
  एक: 1,
  one: 1,
  do: 2,
  दो: 2,
  two: 2,
  teen: 3,
  तीन: 3,
  three: 3,
  chaar: 4,
  char: 4,
  चार: 4,
  four: 4,
  paanch: 5,
  panch: 5,
  पांच: 5,
  पाँच: 5,
  five: 5,
  chhah: 6,
  chhe: 6,
  che: 6,
  छह: 6,
  छे: 6,
  six: 6,
  saat: 7,
  sat: 7,
  सात: 7,
  seven: 7,
  aath: 8,
  ath: 8,
  आठ: 8,
  eight: 8,
  nau: 9,
  नौ: 9,
  nine: 9,
  das: 10,
  दस: 10,
  ten: 10,
  gyarah: 11,
  ग्यारह: 11,
  barah: 12,
  बारह: 12,
  twelve: 12,
  terah: 13,
  तेरह: 13,
  chaudah: 14,
  चौदह: 14,
  pandrah: 15,
  पंद्रह: 15,
  पन्द्रह: 15,
  fifteen: 15,
  solah: 16,
  सोलह: 16,
  satrah: 17,
  सत्रह: 17,
  atharah: 18,
  अठारह: 18,
  unnis: 19,
  उन्नीस: 19,
  bees: 20,
  बीस: 20,
  twenty: 20,
  pachees: 25,
  pachis: 25,
  पच्चीस: 25,
  tees: 30,
  तीस: 30,
  thirty: 30,
  paintees: 35,
  पैंतीस: 35,
  chaalis: 40,
  chalis: 40,
  चालीस: 40,
  forty: 40,
  pachaas: 50,
  pachas: 50,
  पचास: 50,
  fifty: 50,
  saath: 60,
  साठ: 60,
  sixty: 60,
  sattar: 70,
  सत्तर: 70,
  seventy: 70,
  assi: 80,
  अस्सी: 80,
  eighty: 80,
  nabbe: 90,
  नब्बे: 90,
  ninety: 90,
  dedh: 1.5,
  डेढ़: 1.5,
  dhai: 2.5,
  ढाई: 2.5,
};

const SCALE_WORDS: Record<string, number> = {
  sau: 100,
  सौ: 100,
  hundred: 100,
  hazaar: 1000,
  hazar: 1000,
  हजार: 1000,
  हज़ार: 1000,
  thousand: 1000,
  lakh: 100000,
  लाख: 100000,
};

const CROP_ALIASES: Array<{ canonical: string; aliases: string[] }> = [
  { canonical: 'Gehun', aliases: ['gehun', 'gehu', 'gehoon', 'wheat', 'गेहूं', 'गेहूँ'] },
  { canonical: 'Dhaan', aliases: ['dhaan', 'dhan', 'paddy', 'chawal', 'rice', 'धान', 'चावल'] },
  { canonical: 'Sarson', aliases: ['sarson', 'sarso', 'mustard', 'सरसों', 'सरसो'] },
  { canonical: 'Chana', aliases: ['chana', 'gram', 'chickpea', 'चना'] },
  { canonical: 'Makka', aliases: ['makka', 'maize', 'corn', 'भुट्टा', 'मक्का'] },
  { canonical: 'Kapas', aliases: ['kapas', 'cotton', 'narma', 'कपास', 'नरमा'] },
  { canonical: 'Ganna', aliases: ['ganna', 'sugarcane', 'गन्ना'] },
  { canonical: 'Aloo', aliases: ['aloo', 'alu', 'potato', 'आलू'] },
  { canonical: 'Pyaaz', aliases: ['pyaaz', 'pyaj', 'pyaz', 'onion', 'प्याज', 'प्याज़'] },
  { canonical: 'Soybean', aliases: ['soybean', 'soya', 'soyabean', 'सोयाबीन'] },
  { canonical: 'Bajra', aliases: ['bajra', 'millet', 'बाजरा'] },
  { canonical: 'Moong', aliases: ['moong', 'mung', 'मूंग', 'मूँग'] },
  { canonical: 'Arhar', aliases: ['arhar', 'tur', 'toor', 'अरहर', 'तूर'] },
];

function toAsciiDigits(input: string): string {
  return input.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);
}

/**
 * Converts spoken Hindi/Hinglish/English number phrases in a text into numeric strings
 * (e.g., "do hazaar chaar sau" -> "2400", "bees quintal" -> "20 quintal").
 */
export function normalizeNumberWords(rawText: string): string {
  const ascii = toAsciiDigits(rawText)
    .replace(/(\d),(\d)/g, '$1$2')
    .replace(/₹/g, ' ₹ ');

  const tokens = ascii.split(/\s+/).filter(Boolean);
  const output: string[] = [];

  let i = 0;
  while (i < tokens.length) {
    const clean = tokens[i].toLowerCase().replace(/[.,!?।]+$/g, '');
    const suffix = tokens[i].slice(clean.length);

    const isNumericToken = /^\d+(\.\d+)?$/.test(clean);
    const wordVal = WORD_NUMBERS[clean];
    const scaleVal = SCALE_WORDS[clean];

    if (isNumericToken || wordVal !== undefined || scaleVal !== undefined) {
      let total = 0;
      let current = 0;
      let consumed = false;

      let j = i;
      while (j < tokens.length) {
        const tClean = tokens[j].toLowerCase().replace(/[.,!?।]+$/g, '');
        if (/^\d+(\.\d+)?$/.test(tClean)) {
          if (current > 0 && j > i) break;
          current += Number(tClean);
          consumed = true;
          j += 1;
        } else if (WORD_NUMBERS[tClean] !== undefined) {
          current += WORD_NUMBERS[tClean];
          consumed = true;
          j += 1;
        } else if (SCALE_WORDS[tClean] !== undefined) {
          const scale = SCALE_WORDS[tClean];
          const base = current === 0 ? 1 : current;
          total += base * scale;
          current = 0;
          consumed = true;
          j += 1;
        } else {
          break;
        }
      }

      if (consumed) {
        const value = total + current;
        output.push(`${value}${suffix}`);
        i = j;
        continue;
      }
    }

    output.push(tokens[i]);
    i += 1;
  }

  return output.join(' ');
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function extractCrop(text: string): string | undefined {
  const lower = text.toLowerCase();
  for (const entry of CROP_ALIASES) {
    for (const alias of entry.aliases) {
      const pattern = new RegExp(`(^|[\\s,।.])${escapeRegex(alias)}($|[\\s,।.])`, 'i');
      if (pattern.test(lower)) {
        return entry.canonical;
      }
    }
  }
  return undefined;
}

interface NumberMatch {
  value: number;
  start: number;
  end: number;
}

function extractFirstNumberNear(
  text: string,
  patterns: RegExp[]
): NumberMatch | undefined {
  for (const regex of patterns) {
    const match = regex.exec(text);
    if (match && match[1]) {
      const val = Number(match[1]);
      if (Number.isFinite(val) && val >= 0) {
        const numOffset = match[0].indexOf(match[1]);
        const start = match.index + Math.max(0, numOffset);
        return {
          value: val,
          start,
          end: start + match[1].length,
        };
      }
    }
  }
  return undefined;
}

function overlaps(a: NumberMatch, list: NumberMatch[]): boolean {
  return list.some((b) => a.start < b.end && a.end > b.start);
}

export function parseVoiceTranscript(rawTranscript: string): ParsedSalePatch {
  const normalized = normalizeNumberWords(rawTranscript);
  const patch: ParsedSalePatch = {};
  const consumedSpans: NumberMatch[] = [];

  const crop = extractCrop(normalized);
  if (crop) {
    patch.crop = crop;
  }

  // Date detection ("kal" / "yesterday" when referring to sale day, not "kal aayega")
  if (
    /\byesterday\b/i.test(normalized) ||
    /(?:^|\s)(?:kal|कल)(?!\s*(?:aayega|aaega|milega|आएगा|मिलेगा))(?:\s|$)/i.test(normalized)
  ) {
    patch.saleDate = getYesterdayISODate();
  }

  // Buyer / Mandi extraction
  const mandiMatch =
    normalized.match(/([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s+(?:mandi|मंडी)/i);
  if (mandiMatch?.[0]) {
    const rawMandi = mandiMatch[0].trim();
    if (!/^(ki|ke|ka|mein|me|se|में|से)$/i.test(mandiMatch[1].trim())) {
      patch.buyerOrMandi = rawMandi.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  } else {
    const buyerMatch = normalized.match(
      /([a-zA-Z\u0900-\u097F]+\s+(?:ji|जी|traders|agro|mill))/i
    );
    if (buyerMatch?.[1]) {
      patch.buyerOrMandi = buyerMatch[1].trim();
    }
  }

  // 1. Deductions (extracted before rate & quantity so numbers aren't confused)
  const deductions: Partial<SaleDeductions> = {};

  const transportMatch = extractFirstNumberNear(normalized, [
    /(?:transport|bhada|gadi|gaadi|kiraya|ट्रांसपोर्ट|भाड़ा|भाड़ा|गाड़ी|किराया)[^0-9]{0,20}(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹)?\s*(?:ka|ke|ki)?\s*(?:transport|bhada|gadi|gaadi|kiraya|ट्रांसपोर्ट|भाड़ा|गाड़ी|किराया)/i,
  ]);
  if (transportMatch) {
    deductions.transport = Math.round(transportMatch.value);
    consumedSpans.push(transportMatch);
  }

  const labourMatch = extractFirstNumberNear(normalized, [
    /(?:labour|labor|majdoori|mazdoori|palledari|hamali|तौलाई|मजदूरी|मज़दूरी|पल्लेदारी|हमाली)[^0-9]{0,20}(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹)?\s*(?:ka|ke|ki)?\s*(?:labour|labor|majdoori|mazdoori|palledari|hamali|मजदूरी|पल्लेदारी|हमाली)/i,
  ]);
  if (labourMatch && !overlaps(labourMatch, consumedSpans)) {
    deductions.labour = Math.round(labourMatch.value);
    consumedSpans.push(labourMatch);
  }

  const commissionMatch = extractFirstNumberNear(normalized, [
    /(?:commission|arhat|aadhat|dalali|कमीशन|आढ़त|दलाली)[^0-9]{0,20}(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹)?\s*(?:ka|ke|ki)?\s*(?:commission|arhat|aadhat|dalali|कमीशन|आढ़त|दलाली)/i,
  ]);
  if (commissionMatch && !overlaps(commissionMatch, consumedSpans)) {
    deductions.commission = Math.round(commissionMatch.value);
    consumedSpans.push(commissionMatch);
  }

  const otherMatch = extractFirstNumberNear(normalized, [
    /(?:other|kharcha|kharch|katoti|अन्य|खर्चा|खर्च|कटौती)[^0-9]{0,20}(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹)?\s*(?:ka|ke|ki)?\s*(?:other|kharcha|kharch|katoti|खर्चा|कटौती)/i,
  ]);
  if (otherMatch && !overlaps(otherMatch, consumedSpans)) {
    deductions.other = Math.round(otherMatch.value);
    consumedSpans.push(otherMatch);
  }

  if (Object.keys(deductions).length > 0) {
    patch.deductions = deductions;
  }

  // 2. Actual received amount
  const receivedMatch = extractFirstNumberNear(normalized, [
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹)?\s*(?:mil\s*gaye|mila|mile|mile\s*hain|received|प्राप्त|मिल\s*गए|मिला|मिले)/i,
    /(?:received|mila|mile|mil\s*gaye|मिला|मिले)[^0-9]{0,16}(\d+(?:\.\d+)?)/i,
  ]);
  if (receivedMatch && !overlaps(receivedMatch, consumedSpans)) {
    patch.actualReceived = Math.round(receivedMatch.value);
    consumedSpans.push(receivedMatch);
  }

  // 3. Quantity & Unit
  const qtyRegex =
    /(\d+(?:\.\d+)?)\s*(quintal|kwintal|quntal|qtl|क्विंटल|किवंटल|kg|kilo|kilogram|किलो|किग्रा)\b/i;
  const qtyMatch = qtyRegex.exec(normalized);
  if (qtyMatch && qtyMatch[1]) {
    const qtyVal = Number(qtyMatch[1]);
    const qtySpan: NumberMatch = {
      value: qtyVal,
      start: qtyMatch.index,
      end: qtyMatch.index + qtyMatch[1].length,
    };
    if (Number.isFinite(qtyVal) && qtyVal > 0 && !overlaps(qtySpan, consumedSpans)) {
      patch.quantity = qtyVal;
      const rawUnit = qtyMatch[2].toLowerCase();
      patch.unit =
        rawUnit.startsWith('k') && !rawUnit.startsWith('kw')
          ? 'kg'
          : rawUnit.includes('किलो') || rawUnit.includes('किग्रा')
          ? 'kg'
          : 'quintal';
      consumedSpans.push(qtySpan);
    }
  }

  // 4. Rate per unit
  const rateCandidates = [
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹)\s*(?:per|prati|प्रति|\/)?\s*(?:quintal|kwintal|kg|kilo|क्विंटल|किलो)?/i,
    /(?:₹|rs\.?)\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:ke\s*bhav|ke\s*hisaab|ke\s*rate|mein\s*becha|me\s*becha|per\s*quintal|per\s*kg|के\s*भाव|के\s*हिसाब|प्रति\s*क्विंटल)/i,
    /(?:rate|bhav|भाव|दर)[^0-9]{0,12}(\d+(?:\.\d+)?)/i,
  ];

  for (const regex of rateCandidates) {
    const match = regex.exec(normalized);
    if (match && match[1]) {
      const val = Number(match[1]);
      const numOffset = match[0].indexOf(match[1]);
      const span: NumberMatch = {
        value: val,
        start: match.index + Math.max(0, numOffset),
        end: match.index + Math.max(0, numOffset) + match[1].length,
      };
      if (Number.isFinite(val) && val > 0 && !overlaps(span, consumedSpans)) {
        patch.ratePerUnit = Math.round(val);
        consumedSpans.push(span);
        break;
      }
    }
  }

  return patch;
}

export function mergeParsedPatch(
  base: SaleDraftInput,
  patch: ParsedSalePatch
): SaleDraftInput {
  return {
    ...base,
    crop: patch.crop ?? base.crop,
    quantity: patch.quantity ?? base.quantity,
    unit: patch.unit ?? base.unit,
    ratePerUnit: patch.ratePerUnit ?? base.ratePerUnit,
    saleDate: patch.saleDate ?? base.saleDate,
    buyerOrMandi: patch.buyerOrMandi ?? base.buyerOrMandi,
    deductions: {
      transport: patch.deductions?.transport ?? base.deductions.transport,
      labour: patch.deductions?.labour ?? base.deductions.labour,
      commission: patch.deductions?.commission ?? base.deductions.commission,
      other: patch.deductions?.other ?? base.deductions.other,
    },
    actualReceived: patch.actualReceived ?? base.actualReceived,
  };
}

export function getMissingRequiredFields(draft: SaleDraftInput): RequiredSaleField[] {
  const missing: RequiredSaleField[] = [];
  if (!draft.crop.trim()) missing.push('crop');
  if (!draft.quantity || draft.quantity <= 0) missing.push('quantity');
  if (!draft.ratePerUnit || draft.ratePerUnit <= 0) missing.push('ratePerUnit');
  return missing;
}

export function getFollowUpQuestion(
  field: RequiredSaleField,
  language: AppLanguage,
  unit: SaleUnit
): string {
  if (field === 'crop') {
    if (language === 'hi') return 'कौन-सी फसल बेची? (जैसे: गेहूँ, धान, सरसों, चना)';
    if (language === 'hinglish') return 'Kaun-si fasal bechi? (Jaise: Gehun, Dhaan, Sarson, Chana)';
    return 'Which crop did you sell? (e.g., Wheat, Paddy, Mustard)';
  }

  if (field === 'quantity') {
    if (language === 'hi') return 'कितनी फसल बेची? (जैसे: 20 क्विंटल या 500 किलो)';
    if (language === 'hinglish') return 'Kitni fasal bechi? (Jaise: 20 quintal ya 500 kg)';
    return 'How much quantity did you sell? (e.g., 20 quintal or 500 kg)';
  }

  const unitWord =
    language === 'hi' ? (unit === 'quintal' ? 'क्विंटल' : 'किलो') : unit;
  if (language === 'hi') {
    return `किस भाव में बेची? प्रति ${unitWord} कितने रुपये मिले?`;
  }
  if (language === 'hinglish') {
    return `Kis bhav mein bechi? Per ${unitWord} kitne rupaye mile?`;
  }
  return `What was the rate per ${unitWord} in rupees?`;
}

export function parseFollowUpAnswer(
  transcript: string,
  missingField: RequiredSaleField,
  currentDraft: SaleDraftInput
): SaleDraftInput {
  const patch = parseVoiceTranscript(transcript);
  let next = mergeParsedPatch(currentDraft, patch);

  const normalized = normalizeNumberWords(transcript);
  const firstBareNumber = normalized.match(/(\d+(?:\.\d+)?)/);

  if (missingField === 'quantity' && (!next.quantity || next.quantity <= 0)) {
    if (firstBareNumber) {
      const val = Number(firstBareNumber[1]);
      if (Number.isFinite(val) && val > 0) {
        next = { ...next, quantity: val };
      }
    }
  }

  if (missingField === 'ratePerUnit' && (!next.ratePerUnit || next.ratePerUnit <= 0)) {
    if (firstBareNumber) {
      const val = Number(firstBareNumber[1]);
      if (Number.isFinite(val) && val > 0) {
        next = { ...next, ratePerUnit: Math.round(val) };
      }
    }
  }

  return {
    ...next,
    rawTranscript: currentDraft.rawTranscript
      ? `${currentDraft.rawTranscript} | ${transcript.trim()}`
      : transcript.trim(),
  };
}

export type VoiceReviewIntent =
  | { type: 'confirm' }
  | { type: 'correction'; updatedDraft: SaleDraftInput }
  | { type: 'unknown' };

const CONFIRM_PATTERNS = [
  /^(haan|ha|han|haan\s*ji|ha\s*ji|yes|yep|ok|okay|confirm|sahi\s*hai|theek\s*hai|thik\s*hai|save\s*karo|save\s*kar\s*do|save\s*it|सब\s*सही\s*है|हाँ|हां|सही\s*है|ठीक\s*है|सेव\s*करो|सेव\s*कर\s*दो)$/i,
  /\b(sahi\s*hai|save\s*karo|save\s*kar\s*do|confirm|सही\s*है|सेव\s*करो)\b/i,
];

export function parseVoiceReviewCommand(
  transcript: string,
  currentDraft: SaleDraftInput
): VoiceReviewIntent {
  const trimmed = transcript.trim();
  if (!trimmed) return { type: 'unknown' };

  const patch = parseVoiceTranscript(trimmed);
  const hasAnyFieldUpdate =
    patch.crop !== undefined ||
    patch.quantity !== undefined ||
    patch.ratePerUnit !== undefined ||
    patch.deductions !== undefined ||
    patch.actualReceived !== undefined ||
    patch.buyerOrMandi !== undefined ||
    patch.saleDate !== undefined;

  if (hasAnyFieldUpdate) {
    const updated = mergeParsedPatch(currentDraft, patch);
    return {
      type: 'correction',
      updatedDraft: {
        ...updated,
        rawTranscript: `${currentDraft.rawTranscript} | ${trimmed}`,
      },
    };
  }

  if (CONFIRM_PATTERNS.some((re) => re.test(trimmed))) {
    return { type: 'confirm' };
  }

  return { type: 'unknown' };
}

export function createEmptyDraftInput(): SaleDraftInput {
  return {
    crop: '',
    quantity: null,
    unit: 'quintal',
    ratePerUnit: null,
    saleDate: getTodayISODate(),
    buyerOrMandi: '',
    deductions: {
      transport: 0,
      labour: 0,
      commission: 0,
      other: 0,
    },
    actualReceived: 0,
    rawTranscript: '',
  };
}
