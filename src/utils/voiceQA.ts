import { EMPTY_AND_PROFILE_COPY } from '../i18n/emptyStateTranslations';
import { getCropDisplayName, TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage, Sale } from '../types/sale';
import { formatINRPlain } from './calculations';
import { extractCrop, normalizeNumberWords } from './voiceParser';

export type VoiceQAIntent =
  | 'total_sales'
  | 'expected_payment'
  | 'total_deductions'
  | 'last_crop_rate'
  | 'pending_payments';

export interface VoiceQAResult {
  intent: VoiceQAIntent;
  title: string;
  primaryFigure: string;
  breakdown: string;
  displayAnswer: string;
  speechAnswer: string;
  hindiFallbackText: string;
  englishFallbackText: string;
}

const QUESTION_SIGNALS = [
  '?',
  'kitni', 'kitna', 'kitne', 'kya', 'kab', 'kaise', 'kaun', 'batao', 'batayein', 'dikhao',
  'pending', 'baaki', 'baki', 'last', 'pichli', 'pichle', 'previous', 'how much', 'what was',
  'total', 'kul', 'milne chahiye', 'milna hai', 'kaate gaye', 'kata', 'katouti', 'kharcha',
  'कितनी', 'कितना', 'कितने', 'क्या', 'बताओ', 'बताइए', 'दिखाओ', 'पिछली', 'पिछले', 'कुल', 'बकाया', 'बाकी', 'कटा', 'काटे',
  'ਕਿੰਨੀ', 'ਕਿੰਨੇ', 'ਕਿੰਨਾ', 'ਦੱਸੋ', 'ਪਿਛਲੀ', 'ਬਾਕੀ',
  'किती', 'मागच्या', 'येणे',
  'કેટલું', 'કેટલા', 'છેલ્લી', 'બાકી',
  'எவ்வளவு', 'கடைசி', 'பாக்கி',
  'ఎంత', 'చివరి', 'బాకీ',
  'কত', 'আগের', 'বাকি',
];

export function detectVoiceIntent(transcript: string): 'question' | 'sale' {
  const lower = transcript.toLowerCase();

  // Explicit question words/phrases take top priority (even if "becha" appears in "pichli baar kitne mein becha tha?")
  if (QUESTION_SIGNALS.some((token) => lower.includes(token))) {
    return 'question';
  }

  return 'sale';
}

function classifyQuestion(transcript: string): VoiceQAIntent {
  const lower = normalizeNumberWords(transcript).toLowerCase();

  if (
    /(pending|baaki|baki|due|udhar|बाकी|बकाया|ਬਾਕੀ|येणे|બાકી|பாக்கி|బాకీ|বাকি)/i.test(lower)
  ) {
    return 'pending_payments';
  }

  if (
    /(deduction|deductions|kharcha|kharch|katouti|katoti|kaate|kata|खर्च|खर्चा|कटौती|काटे|कटा|वजा|ख़र्च|ખર્ચ|கழிவு|ఖర్చు|খরচ)/i.test(lower)
  ) {
    return 'total_deductions';
  }

  if (
    /(pichli|pichle|last|previous|पिछली|पिछले|पਿਛਲੀ|ਪਿਛਲੀ|मागच्या|છેલ્લી|கடைசி|చివరి|আগের|rate|bhav|price|भाव|விலை|ధర|দাম|ਭਾਅ|ભાવ)/i.test(
      lower
    )
  ) {
    return 'last_crop_rate';
  }

  if (
    /(milne\s*chahiye|milna|expected|chahiye|मिलने\s*चाहिए|मिलना|मिळायला|ਮਿਲਣੇ|મળવા|வர\s*வேண்டும்|రావాలి|পাওয়ার)/i.test(
      lower
    )
  ) {
    return 'expected_payment';
  }

  return 'total_sales';
}

function formatAnswerForLanguage(
  intent: VoiceQAIntent,
  confirmedSales: Sale[],
  cropFilter: string | undefined,
  language: AppLanguage
): { title: string; primaryFigure: string; breakdown: string; sentence: string } {
  const t = TRANSLATIONS[language];

  if (intent === 'pending_payments') {
    const unpaid = confirmedSales.filter(
      (s) => Math.max(0, s.expectedPayment - s.actualReceived) > 0
    );
    const pendingSum = unpaid.reduce(
      (sum, s) => sum + Math.max(0, s.expectedPayment - s.actualReceived),
      0
    );
    const fig = formatINRPlain(pendingSum);

    if (language === 'hi') {
      const sentence =
        pendingSum > 0
          ? `आपका कुल ${fig} पैसा बाकी है, जो ${unpaid.length} बिक्री से आना है।`
          : 'आपका कोई पैसा बाकी नहीं है, सब पूरा मिल गया है।';
      return {
        title: t.pendingPayments,
        primaryFigure: fig,
        breakdown: `${unpaid.length} ${t.tabs.sales}`,
        sentence,
      };
    }
    if (language === 'hinglish') {
      const sentence =
        pendingSum > 0
          ? `Aapka kul ${fig} paisa baaki hai, jo ${unpaid.length} bikri se aana hai.`
          : 'Aapka koi paisa baaki nahi hai, sab poora mil gaya hai.';
      return {
        title: t.pendingPayments,
        primaryFigure: fig,
        breakdown: `${unpaid.length} bikri baaki`,
        sentence,
      };
    }
    const sentence =
      pendingSum > 0
        ? `You have ${fig} pending across ${unpaid.length} sales.`
        : 'You have no pending payments. Everything is settled.';
    return {
      title: t.pendingPayments,
      primaryFigure: fig,
      breakdown: `${unpaid.length} pending`,
      sentence,
    };
  }

  if (intent === 'total_deductions') {
    const totalDed = confirmedSales.reduce((sum, s) => sum + s.totalDeductions, 0);
    const transport = confirmedSales.reduce((sum, s) => sum + s.deductions.transport, 0);
    const labour = confirmedSales.reduce((sum, s) => sum + s.deductions.labour, 0);
    const commission = confirmedSales.reduce((sum, s) => sum + s.deductions.commission, 0);
    const fig = formatINRPlain(totalDed);

    if (language === 'hi') {
      return {
        title: t.history.deductionsLabel,
        primaryFigure: fig,
        breakdown: `ट्रांसपोर्ट ${formatINRPlain(transport)} • मजदूरी ${formatINRPlain(labour)} • कमीशन ${formatINRPlain(commission)}`,
        sentence: `आपकी सभी बिक्री में कुल ${fig} मंडी खर्च कटा है। इसमें ट्रांसपोर्ट ${formatINRPlain(transport)} और मजदूरी ${formatINRPlain(labour)} शामिल है।`,
      };
    }
    if (language === 'hinglish') {
      return {
        title: t.history.deductionsLabel,
        primaryFigure: fig,
        breakdown: `Transport ${formatINRPlain(transport)} • Labour ${formatINRPlain(labour)} • Commission ${formatINRPlain(commission)}`,
        sentence: `Aapki saari bikri mein kul ${fig} mandi kharch kata hai. Isme transport ${formatINRPlain(transport)} aur labour ${formatINRPlain(labour)} shamil hai.`,
      };
    }
    return {
      title: t.history.deductionsLabel,
      primaryFigure: fig,
      breakdown: `Transport ${formatINRPlain(transport)} • Labour ${formatINRPlain(labour)} • Commission ${formatINRPlain(commission)}`,
      sentence: `Total mandi deductions are ${fig}, including ${formatINRPlain(transport)} for transport and ${formatINRPlain(labour)} for labour.`,
    };
  }

  if (intent === 'last_crop_rate') {
    const sorted = [...confirmedSales].sort((a, b) =>
      b.saleDate.localeCompare(a.saleDate)
    );
    const match = cropFilter
      ? sorted.find((s) => s.crop.toLowerCase() === cropFilter.toLowerCase())
      : sorted[0];

    if (!match) {
      const cropLabel = cropFilter
        ? getCropDisplayName(cropFilter, language)
        : '';
      if (language === 'hi') {
        return {
          title: cropLabel || t.history.title,
          primaryFigure: '₹0',
          breakdown: 'कोई रिकॉर्ड नहीं मिला',
          sentence: `${cropLabel || 'इस फसल'} की कोई पिछली बिक्री दर्ज नहीं है।`,
        };
      }
      if (language === 'hinglish') {
        return {
          title: cropLabel || t.history.title,
          primaryFigure: '₹0',
          breakdown: 'Koi record nahi mila',
          sentence: `${cropLabel || 'Is fasal'} ki koi pichli bikri darj nahi hai.`,
        };
      }
      return {
        title: cropLabel || t.history.title,
        primaryFigure: '₹0',
        breakdown: 'No matching sale found',
        sentence: `No saved sale found for ${cropLabel || 'this crop'}.`,
      };
    }

    const cropName = getCropDisplayName(match.crop, language);
    const rateStr = formatINRPlain(match.ratePerUnit);
    const unitLabel = t.units[match.unit];
    const fig = `${rateStr}/${unitLabel}`;

    if (language === 'hi') {
      return {
        title: cropName,
        primaryFigure: fig,
        breakdown: `${match.quantity} ${unitLabel} • ${match.saleDate} • ${match.buyerOrMandi}`,
        sentence: `पिछली बार आपने ${match.quantity} ${unitLabel} ${cropName} ${rateStr} प्रति ${unitLabel} के भाव में ${match.buyerOrMandi} में बेचा था।`,
      };
    }
    if (language === 'hinglish') {
      return {
        title: cropName,
        primaryFigure: fig,
        breakdown: `${match.quantity} ${unitLabel} • ${match.saleDate} • ${match.buyerOrMandi}`,
        sentence: `Pichli baar aapne ${match.quantity} ${unitLabel} ${cropName} ${rateStr} per ${unitLabel} ke bhav ${match.buyerOrMandi} mein becha tha.`,
      };
    }
    return {
      title: cropName,
      primaryFigure: fig,
      breakdown: `${match.quantity} ${unitLabel} • ${match.saleDate} • ${match.buyerOrMandi}`,
      sentence: `Last time you sold ${match.quantity} ${unitLabel} ${cropName} at ${rateStr} per ${unitLabel} in ${match.buyerOrMandi}.`,
    };
  }

  if (intent === 'expected_payment') {
    const expectedSum = confirmedSales.reduce((sum, s) => sum + s.expectedPayment, 0);
    const receivedSum = confirmedSales.reduce((sum, s) => sum + s.actualReceived, 0);
    const pendingSum = Math.max(0, expectedSum - receivedSum);
    const fig = formatINRPlain(expectedSum);

    if (language === 'hi') {
      return {
        title: t.history.expectedLabel,
        primaryFigure: fig,
        breakdown: `मिला ${formatINRPlain(receivedSum)} • बाकी ${formatINRPlain(pendingSum)}`,
        sentence: `सभी बिक्री से आपको कुल ${fig} मिलने चाहिए। इसमें से ${formatINRPlain(receivedSum)} मिल चुके हैं और ${formatINRPlain(pendingSum)} बाकी हैं।`,
      };
    }
    if (language === 'hinglish') {
      return {
        title: t.history.expectedLabel,
        primaryFigure: fig,
        breakdown: `Mila ${formatINRPlain(receivedSum)} • Baaki ${formatINRPlain(pendingSum)}`,
        sentence: `Saari bikri se aapko kul ${fig} milne chahiye. Isme se ${formatINRPlain(receivedSum)} mil chuke hain aur ${formatINRPlain(pendingSum)} baaki hain.`,
      };
    }
    return {
      title: t.history.expectedLabel,
      primaryFigure: fig,
      breakdown: `Received ${formatINRPlain(receivedSum)} • Pending ${formatINRPlain(pendingSum)}`,
      sentence: `You should receive ${fig} in total. ${formatINRPlain(receivedSum)} has been received and ${formatINRPlain(pendingSum)} is pending.`,
    };
  }

  // total_sales
  const grossTotal = confirmedSales.reduce((sum, s) => sum + s.totalSaleValue, 0);
  const netTotal = confirmedSales.reduce((sum, s) => sum + s.expectedPayment, 0);
  const fig = formatINRPlain(netTotal);

  if (language === 'hi') {
    return {
      title: t.totalSales,
      primaryFigure: fig,
      breakdown: `${confirmedSales.length} बिक्री • कुल कीमत ${formatINRPlain(grossTotal)}`,
      sentence: `आपकी ${confirmedSales.length} बिक्री में खर्च काटकर कुल ${fig} की बिक्री हुई है।`,
    };
  }
  if (language === 'hinglish') {
    return {
      title: t.totalSales,
      primaryFigure: fig,
      breakdown: `${confirmedSales.length} bikri • Kul keemat ${formatINRPlain(grossTotal)}`,
      sentence: `Aapki ${confirmedSales.length} bikri mein kharch kaatkar kul ${fig} ki bikri hui hai.`,
    };
  }
  return {
    title: t.totalSales,
    primaryFigure: fig,
    breakdown: `${confirmedSales.length} sales • Gross ${formatINRPlain(grossTotal)}`,
    sentence: `Your net total sales across ${confirmedSales.length} records is ${fig}.`,
  };
}

export function answerVoiceQuestion(
  transcript: string,
  sales: Sale[],
  language: AppLanguage
): VoiceQAResult {
  const confirmedSales = sales.filter((s) => s.status !== 'draft');
  const intent = classifyQuestion(transcript);

  if (confirmedSales.length === 0) {
    const t = TRANSLATIONS[language];
    const emptyCopy = EMPTY_AND_PROFILE_COPY[language];
    const hindiCopy = EMPTY_AND_PROFILE_COPY.hi;
    const englishCopy = EMPTY_AND_PROFILE_COPY.en;

    const titleMap: Record<VoiceQAIntent, string> = {
      total_sales: t.totalSales,
      pending_payments: t.pendingPayments,
      total_deductions: t.history.deductionsLabel,
      expected_payment: t.history.expectedLabel,
      last_crop_rate: t.history.title,
    };

    const speechAnswer =
      language === 'hinglish'
        ? hindiCopy.qaNoSalesSentence
        : emptyCopy.qaNoSalesSentence;

    return {
      intent,
      title: titleMap[intent],
      primaryFigure: '₹0',
      breakdown: emptyCopy.qaZeroSalesLabel,
      displayAnswer: emptyCopy.qaNoSalesSentence,
      speechAnswer,
      hindiFallbackText: hindiCopy.qaNoSalesSentence,
      englishFallbackText: englishCopy.qaNoSalesSentence,
    };
  }

  const cropFilter = extractCrop(normalizeNumberWords(transcript));

  const display = formatAnswerForLanguage(intent, confirmedSales, cropFilter, language);
  const hindi = formatAnswerForLanguage(intent, confirmedSales, cropFilter, 'hi');
  const english = formatAnswerForLanguage(intent, confirmedSales, cropFilter, 'en');

  // For Hinglish, speak Devanagari Hindi; for regional languages speak native if available or fallback cleanly
  const speechAnswer = language === 'hinglish' ? hindi.sentence : display.sentence;

  return {
    intent,
    title: display.title,
    primaryFigure: display.primaryFigure,
    breakdown: display.breakdown,
    displayAnswer: display.sentence,
    speechAnswer,
    hindiFallbackText: hindi.sentence,
    englishFallbackText: english.sentence,
  };
}
