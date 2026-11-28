import type { AppLanguage, SaleDeductions, SaleUnit } from '../types/sale';
import {
  getTodayISODate,
  getYesterdayISODate,
  type LocalizedSpeechSummary,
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

const INDIC_DIGITS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '੦': '0', '੧': '1', '੨': '2', '੩': '3', '੪': '4',
  '੫': '5', '੬': '6', '੭': '7', '੮': '8', '੯': '9',
  '૦': '0', '૧': '1', '૨': '2', '૩': '3', '૪': '4',
  '૫': '5', '૬': '6', '૭': '7', '૮': '8', '૯': '9',
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  '౦': '0', '౧': '1', '౨': '2', '౩': '3', '౪': '4',
  '౫': '5', '౬': '6', '౭': '7', '౮': '8', '౯': '9',
  '௦': '0', '௧': '1', '௨': '2', '௩': '3', '௪': '4',
  '௫': '5', '௬': '6', '௭': '7', '௮': '8', '௯': '9',
};

const WORD_NUMBERS: Record<string, number> = {
  ek: 1, एक: 1, one: 1,
  do: 2, दो: 2, two: 2,
  teen: 3, तीन: 3, three: 3,
  chaar: 4, char: 4, चार: 4, four: 4,
  paanch: 5, panch: 5, पांच: 5, पाँच: 5, five: 5,
  chhah: 6, chhe: 6, che: 6, छह: 6, छे: 6, six: 6,
  saat: 7, sat: 7, सात: 7, seven: 7,
  aath: 8, ath: 8, आठ: 8, eight: 8,
  nau: 9, नौ: 9, nine: 9,
  das: 10, दस: 10, ten: 10,
  gyarah: 11, ग्यारह: 11,
  barah: 12, बारह: 12, twelve: 12,
  terah: 13, तेरह: 13,
  chaudah: 14, चौदह: 14,
  pandrah: 15, पंद्रह: 15, पन्द्रह: 15, fifteen: 15,
  solah: 16, सोलह: 16,
  satrah: 17, सत्रह: 17,
  atharah: 18, अठारह: 18,
  unnis: 19, उन्नीस: 19,
  bees: 20, बीस: 20, twenty: 20,
  pachees: 25, pachis: 25, पच्चीस: 25,
  tees: 30, तीस: 30, thirty: 30,
  paintees: 35, पैंतीस: 35,
  chaalis: 40, chalis: 40, चालीस: 40, forty: 40,
  pachaas: 50, pachas: 50, पचास: 50, fifty: 50,
  saath: 60, साठ: 60, sixty: 60,
  sattar: 70, सत्तर: 70, seventy: 70,
  assi: 80, अस्सी: 80, eighty: 80,
  nabbe: 90, नब्बे: 90, ninety: 90,
  dedh: 1.5, डेढ़: 1.5,
  dhai: 2.5, ढाई: 2.5,
};

const SCALE_WORDS: Record<string, number> = {
  sau: 100, सौ: 100, hundred: 100,
  hazaar: 1000, hazar: 1000, हजार: 1000, हज़ार: 1000, thousand: 1000,
  lakh: 100000, लाख: 100000,
};

const CROP_ALIASES: Array<{ canonical: string; aliases: string[] }> = [
  {
    canonical: 'Gehun',
    aliases: ['gehun', 'gehu', 'gehoon', 'wheat', 'गेहूं', 'गेहूँ', 'गहू', 'ਕਣਕ', 'ઘઉં', 'கோதுமை', 'గోధుమలు', 'গম'],
  },
  {
    canonical: 'Dhaan',
    aliases: ['dhaan', 'dhan', 'paddy', 'chawal', 'rice', 'धान', 'चावल', 'ਝੋਨਾ', 'ડાંગર', 'நெல்', 'వరి'],
  },
  {
    canonical: 'Sarson',
    aliases: ['sarson', 'sarso', 'mustard', 'सरसों', 'सरसो', 'मोहरी', 'ਸਰ੍ਹੋਂ', 'રાઈ', 'கடுகு', 'ఆవాలు', 'সরিষা'],
  },
  {
    canonical: 'Chana',
    aliases: ['chana', 'gram', 'chickpea', 'चना', 'हरभरा', 'ਛੋਲੇ', 'ચણા', 'கொண்டைக்கடலை', 'శనగలు', 'ছোলা'],
  },
  {
    canonical: 'Makka',
    aliases: ['makka', 'maize', 'corn', 'भुट्टा', 'मक्का', 'मका', 'ਮੱਕੀ', 'મકાઈ', 'மக்காச்சோளம்', 'మొక్కజొన్న', 'ভুট্টা'],
  },
  {
    canonical: 'Kapas',
    aliases: ['kapas', 'cotton', 'narma', 'कपास', 'नरमा', 'कापूस', 'ਕਪਾਹ', 'કપાસ', 'பருத்தி', 'పత్తి', 'তুলা'],
  },
  {
    canonical: 'Ganna',
    aliases: ['ganna', 'sugarcane', 'गन्ना', 'ऊस', 'ਗੰਨਾ', 'શેરડી', 'கரும்பு', 'చెరకు', 'আখ'],
  },
  {
    canonical: 'Aloo',
    aliases: ['aloo', 'alu', 'potato', 'आलू', 'बटाटा', 'ਆਲੂ', 'બટાટા', 'உருளைக்கிழங்கு', 'బంగాళదుంప', 'আলু'],
  },
  {
    canonical: 'Pyaaz',
    aliases: ['pyaaz', 'pyaj', 'pyaz', 'onion', 'प्याज', 'प्याज़', 'कांदा', 'ਪਿਆਜ਼', 'ડુંગળી', 'வெங்காயம்', 'ఉల్లిపాయ', 'পেঁয়াজ'],
  },
  {
    canonical: 'Soybean',
    aliases: ['soybean', 'soya', 'soyabean', 'सोयाबीन', 'ਸੋਇਆਬੀਨ', 'સોયાબીન', 'சோயாபீன்', 'సోయాబీన్', 'সয়াবিন'],
  },
  {
    canonical: 'Bajra',
    aliases: ['bajra', 'millet', 'बाजरा', 'बाजरी', 'ਬਾਜਰਾ', 'બાજરી', 'கம்பு', 'సజ్జలు', 'বাজরা'],
  },
  {
    canonical: 'Moong',
    aliases: ['moong', 'mung', 'मूंग', 'मूँग', 'मूग', 'ਮੂੰਗੀ', 'મગ', 'பாசிப்பயறு', 'పెసలు', 'মুগ'],
  },
  {
    canonical: 'Arhar',
    aliases: ['arhar', 'tur', 'toor', 'अरहर', 'तूर', 'ਅਰਹਰ', 'તુવેર', 'துவரை', 'కందులు', 'অড়হর'],
  },
];

function toAsciiDigits(input: string): string {
  return input.replace(/[०-९੦-੯૦-૯০-৯౦-౯௦-௯]/g, (ch) => INDIC_DIGITS[ch] ?? ch);
}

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

  if (
    /\byesterday\b/i.test(normalized) ||
    /(?:^|\s)(?:kal|कल)(?!\s*(?:aayega|aaega|milega|आएगा|मिलेगा))(?:\s|$)/i.test(normalized)
  ) {
    patch.saleDate = getYesterdayISODate();
  }

  const mandiMatch =
    normalized.match(/([a-zA-Z\u0900-\u0D7F]+(?:\s+[a-zA-Z\u0900-\u0D7F]+)?)\s+(?:mandi|मंडी|ਮੰਡੀ|મંડી)/i);
  if (mandiMatch?.[0]) {
    const rawMandi = mandiMatch[0].trim();
    if (!/^(ki|ke|ka|mein|me|se|में|से)$/i.test(mandiMatch[1].trim())) {
      patch.buyerOrMandi = rawMandi.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  } else {
    const buyerMatch = normalized.match(
      /([a-zA-Z\u0900-\u0D7F]+\s+(?:ji|जी|traders|agro|mill))/i
    );
    if (buyerMatch?.[1]) {
      patch.buyerOrMandi = buyerMatch[1].trim();
    }
  }

  // 1. Deductions
  const deductions: Partial<SaleDeductions> = {};

  const transportMatch = extractFirstNumberNear(normalized, [
    /(?:transport|bhada|gadi|gaadi|kiraya|ट्रांसपोर्ट|ट्रान्सपोर्ट|भाड़ा|भाड़ा|गाड़ी|किराया|वाहतूक|ਟਰਾਂਸਪੋਰਟ|ભાડું|পরিবহন)[^0-9]{0,20}(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹|रुपये|ਰੁਪਏ|રૂપિયા)?\s*(?:ka|ke|ki|चे|ਦਾ)?\s*(?:transport|bhada|gadi|gaadi|kiraya|ट्रांसपोर्ट|ट्रान्सपोर्ट|भाड़ा|गाड़ी|किराया|वाहतूक|ਟਰਾਂਸਪੋਰਟ|ભાડું)/i,
  ]);
  if (transportMatch) {
    deductions.transport = Math.round(transportMatch.value);
    consumedSpans.push(transportMatch);
  }

  const labourMatch = extractFirstNumberNear(normalized, [
    /(?:labour|labor|majdoori|mazdoori|palledari|hamali|तौलाई|मजदूरी|मज़दूरी|पल्लेदारी|हमाली|मजुरी|ਮਜ਼ਦੂਰੀ|મજૂરી)[^0-9]{0,20}(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹)?\s*(?:ka|ke|ki)?\s*(?:labour|labor|majdoori|mazdoori|palledari|hamali|मजदूरी|पल्लेदारी|हमाली|मजुरी)/i,
  ]);
  if (labourMatch && !overlaps(labourMatch, consumedSpans)) {
    deductions.labour = Math.round(labourMatch.value);
    consumedSpans.push(labourMatch);
  }

  const commissionMatch = extractFirstNumberNear(normalized, [
    /(?:commission|arhat|aadhat|dalali|कमीशन|आढ़त|दलाली|आडत|ਕਮੀਸ਼ਨ|કમિશન)[^0-9]{0,20}(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹)?\s*(?:ka|ke|ki)?\s*(?:commission|arhat|aadhat|dalali|कमीशन|आढ़त|दलाली|आडत)/i,
  ]);
  if (commissionMatch && !overlaps(commissionMatch, consumedSpans)) {
    deductions.commission = Math.round(commissionMatch.value);
    consumedSpans.push(commissionMatch);
  }

  const otherMatch = extractFirstNumberNear(normalized, [
    /(?:other|kharcha|kharch|katoti|अन्य|खर्चा|खर्च|कटौती|ખર્ચ|ਖ਼ਰਚ)[^0-9]{0,20}(\d+(?:\.\d+)?)/i,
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
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹|रुपये)?\s*(?:mil\s*gaye|mila|mile|mile\s*hain|received|प्राप्त|मिल\s*गए|मिला|मिले)/i,
    /(?:received|mila|mile|mil\s*gaye|मिला|मिले)[^0-9]{0,16}(\d+(?:\.\d+)?)/i,
  ]);
  if (receivedMatch && !overlaps(receivedMatch, consumedSpans)) {
    patch.actualReceived = Math.round(receivedMatch.value);
    consumedSpans.push(receivedMatch);
  }

  // 3. Quantity & Unit
  const qtyRegex =
    /(\d+(?:\.\d+)?)\s*(quintal|kwintal|quntal|qtl|क्विंटल|किवंटल|ਕੁਇੰਟਲ|ક્વિન્ટલ|குவிண்டால்|క్వింటాల్|কুইন্টাল|kg|kilo|kilogram|किलो|किग्रा|ਕਿਲੋ|કિલો|கிலோ|కిలో|কেজি)(?=\s|$|[.,।])/i;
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
      const isKg =
        (rawUnit.startsWith('k') && !rawUnit.startsWith('kw')) ||
        ['किलो', 'किग्रा', 'ਕਿਲੋ', 'કિલો', 'கிலோ', 'కిలో', 'কেজি'].includes(rawUnit);
      patch.unit = isKg ? 'kg' : 'quintal';
      consumedSpans.push(qtySpan);
    }
  }

  // 4. Rate per unit
  const rateCandidates = [
    /(\d+(?:\.\d+)?)\s*(?:rupaye|rupees|rs|₹|रुपये|रुपए|ਰੁਪਏ|રૂપિયા)\s*(?:per|prati|प्रति|प्रती|\/)?\s*(?:quintal|kwintal|kg|kilo|क्विंटल|किलो|ਕੁਇੰਟਲ|ક્વિન્ટલ)?/i,
    /(?:₹|rs\.?)\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:ke\s*bhav|ke\s*hisaab|ke\s*rate|mein\s*becha|me\s*becha|per\s*quintal|per\s*kg|के\s*भाव|के\s*हिसाब|प्रति\s*क्विंटल|भावाने|ना\s*भावे)/i,
    /(?:rate|bhav|भाव|दर|ਭਾਅ|ભાવ|விலை|ధర|দাম)[^0-9]{0,12}(\d+(?:\.\d+)?)/i,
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

function getQuestionText(
  field: RequiredSaleField,
  language: AppLanguage,
  unit: SaleUnit
): string {
  if (field === 'crop') {
    switch (language) {
      case 'hi': return 'कौन-सी फसल बेची?';
      case 'hinglish': return 'Kaun-si fasal bechi?';
      case 'pa': return 'ਕਿਹੜੀ ਫ਼ਸਲ ਵੇਚੀ?';
      case 'mr': return 'कोणते पीक विकले?';
      case 'gu': return 'કયો પાક વેચ્યો?';
      case 'ta': return 'எந்தப் பயிர் விற்றீர்கள்?';
      case 'te': return 'ఏ పంట అమ్మారు?';
      case 'bn': return 'কোন ফসল বিক্রি করেছেন?';
      default: return 'Which crop did you sell?';
    }
  }

  if (field === 'quantity') {
    switch (language) {
      case 'hi': return 'कितनी मात्रा बेची? (जैसे: 20 क्विंटल)';
      case 'hinglish': return 'Kitni matra bechi? (Jaise: 20 quintal)';
      case 'pa': return 'ਕਿੰਨੀ ਫ਼ਸਲ ਵੇਚੀ? (ਜਿਵੇਂ: 20 ਕੁਇੰਟਲ)';
      case 'mr': return 'किती माल विकला? (उदा. 20 क्विंटल)';
      case 'gu': return 'કેટલો પાક વેચ્યો? (દા.ત. 20 ક્વિન્ટલ)';
      case 'ta': return 'எவ்வளவு விற்றீர்கள்? (உதா: 20 குவிண்டால்)';
      case 'te': return 'ఎంత పరిమాణం అమ్మారు? (ఉదా: 20 క్వింటాల్)';
      case 'bn': return 'কতটা বিক্রি করেছেন? (যেমন: 20 কুইন্টাল)';
      default: return 'How much quantity did you sell? (e.g., 20 quintal)';
    }
  }

  const uEn = unit;
  switch (language) {
    case 'hi': return `किस भाव बेची? (प्रति ${unit === 'quintal' ? 'क्विंटल' : 'किलो'} रुपये)`;
    case 'hinglish': return `Kis bhav bechi? (Per ${uEn} kitne rupaye)`;
    case 'pa': return `ਕਿਸ ਭਾਅ ਵੇਚੀ? (ਪ੍ਰਤੀ ${unit === 'quintal' ? 'ਕੁਇੰਟਲ' : 'ਕਿਲੋ'} ਰੁਪਏ)`;
    case 'mr': return `कोणत्या भावाने विकले? (प्रति ${unit === 'quintal' ? 'क्विंटल' : 'किलो'} रुपये)`;
    case 'gu': return `કયા ભાવે વેચ્યો? (પ્રતિ ${unit === 'quintal' ? 'ક્વિન્ટલ' : 'કિલો'} રૂપિયા)`;
    case 'ta': return `என்ன விலைக்கு விற்றீர்கள்? (ஒரு ${unit === 'quintal' ? 'குவிண்டால்' : 'கிலோ'})`;
    case 'te': return `ఏ ధరకు అమ్మారు? (ఒక ${unit === 'quintal' ? 'క్వింటాల్' : 'కిలో'})`;
    case 'bn': return `কত দামে বিক্রি করেছেন? (প্রতি ${unit === 'quintal' ? 'কুইন্টাল' : 'কেজি'})`;
    default: return `What was the rate per ${uEn} in rupees?`;
  }
}

export function getFollowUpQuestion(
  field: RequiredSaleField,
  language: AppLanguage,
  unit: SaleUnit
): LocalizedSpeechSummary {
  const displayText = getQuestionText(field, language, unit);
  const hindiText = getQuestionText(field, 'hi', unit);
  const englishText = getQuestionText(field, 'en', unit);

  return {
    displayText,
    speechText: language === 'hinglish' ? hindiText : displayText,
    hindiFallbackText: hindiText,
    englishFallbackText: englishText,
  };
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
  /^(haan|ha|han|haan\s*ji|ha\s*ji|yes|yep|ok|okay|confirm|sahi\s*hai|theek\s*hai|thik\s*hai|save\s*karo|save\s*kar\s*do|save\s*it|सब\s*सही\s*है|हाँ|हां|सही\s*है|ठीक\s*है|सेव\s*करो|सेव\s*कर\s*दो|हो|होय|बरोबर|ਹਾਂ|હા|ஆம்|అవును|হ্যাঁ)$/i,
  /\b(sahi\s*hai|save\s*karo|save\s*kar\s*do|confirm|सही\s*है|सेव\s*करो|बरोबर\s*आहे)\b/i,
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
