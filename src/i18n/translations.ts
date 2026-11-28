import type { AppLanguage, SaleStatus, SaleUnit } from '../types/sale';

export interface TranslationBundle {
  brandName: string;
  subtitle: string;
  tapToSkip: string;
  greetingDefault: string;
  greetingNamed: (name: string) => string;
  heroPrompt: string;
  heroCta: string;
  heroHint: string;
  totalSales: string;
  pendingPayments: string;
  salesCountLabel: (count: number) => string;
  unpaidCountLabel: (count: number) => string;
  allClearLabel: string;
  quickActions: string;
  tiles: {
    addSale: string;
    previousSales: string;
    viewPayments: string;
    uploadSlip: string;
  };
  tabs: {
    home: string;
    sales: string;
    history: string;
    profile: string;
  };
  statusLabels: Record<SaleStatus, string>;
  units: Record<SaleUnit, string>;
  history: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterDue: string;
    filterPaid: string;
    expectedLabel: string;
    receivedLabel: string;
    balanceLabel: string;
    deductionsLabel: string;
    mandiNoteLabel: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  salesTab: {
    title: string;
    subtitle: string;
    voiceBtnTitle: string;
    voiceBtnDesc: string;
    manualBtnTitle: string;
    manualBtnDesc: string;
    slipBtnTitle: string;
    slipBtnDesc: string;
    phase2Badge: string;
  };
  profile: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    languageLabel: string;
    resetTitle: string;
    resetDesc: string;
    resetBtn: string;
    resetSuccess: string;
    savedNote: string;
  };
  modals: {
    voiceTitle: string;
    voiceReady: string;
    voiceExampleHeading: string;
    voiceExample1: string;
    voiceExample2: string;
    manualTitle: string;
    manualDesc: string;
    slipTitle: string;
    slipDesc: string;
    phase2Note: string;
    closeBtn: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  hi: {
    brandName: 'KisanHisab',
    subtitle: 'हर बिक्री का सही हिसाब',
    tapToSkip: 'आगे बढ़ें',
    greetingDefault: 'नमस्ते किसान भाई',
    greetingNamed: (name) => `नमस्ते ${name} जी`,
    heroPrompt: 'बोलिए, अपनी फसल का हिसाब रखिए',
    heroCta: 'बोलकर लिखें',
    heroHint: 'माइक दबाकर मंडी की बिक्री बताएं',
    totalSales: 'कुल बिक्री',
    pendingPayments: 'बकाया पैसा',
    salesCountLabel: (count) => `${count} बिक्री दर्ज`,
    unpaidCountLabel: (count) => `${count} का पैसा बाकी`,
    allClearLabel: 'सब पैसा मिल गया',
    quickActions: 'जरूरी काम',
    tiles: {
      addSale: 'नई बिक्री लिखें',
      previousSales: 'पुरानी बिक्री',
      viewPayments: 'पैसा हिसाब',
      uploadSlip: 'पर्ची फोटो',
    },
    tabs: {
      home: 'होम',
      sales: 'बिक्री',
      history: 'हिसाब',
      profile: 'प्रोफ़ाइल',
    },
    statusLabels: {
      paid: 'पूरा मिला',
      partial: 'आधा मिला',
      pending: 'बाकी है',
      mismatch: 'कम मिला',
      draft: 'कच्चा',
    },
    units: {
      quintal: 'क्विंटल',
      kg: 'किलो',
    },
    history: {
      title: 'बिक्री का हिसाब',
      subtitle: 'आपकी मंडी की सभी फसल बिक्री',
      filterAll: 'सभी',
      filterDue: 'बाकी / कम',
      filterPaid: 'पूरा मिला',
      expectedLabel: 'मिलना था',
      receivedLabel: 'मिला',
      balanceLabel: 'बकाया',
      deductionsLabel: 'मंडी खर्च कटा',
      mandiNoteLabel: 'बिक्री विवरण',
      emptyTitle: 'कोई बिक्री नहीं मिली',
      emptyDesc: 'प्रोफ़ाइल में जाकर सैंपल डेटा वापस लाएं',
    },
    salesTab: {
      title: 'नई बिक्री दर्ज करें',
      subtitle: 'आसान तरीका चुनें',
      voiceBtnTitle: 'बोलकर बिक्री लिखें',
      voiceBtnDesc: 'बस बोलें — फसल, वजन और भाव अपने आप लिखेगा',
      manualBtnTitle: 'हाथ से लिखें',
      manualBtnDesc: 'साफ बड़े खानों में फसल व भाव भरें',
      slipBtnTitle: 'मंडी पर्ची की फोटो डालें',
      slipBtnDesc: 'पर्ची देखकर अपने आप हिसाब बनेगा',
      phase2Badge: 'फेज़ 2 में चालू होगा',
    },
    profile: {
      title: 'मेरी प्रोफ़ाइल',
      subtitle: 'नाम और भाषा चुनें',
      nameLabel: 'किसान का नाम (वैकल्पिक)',
      namePlaceholder: 'जैसे: रामेश्वर यादव',
      languageLabel: 'ऐप की भाषा चुनें',
      resetTitle: 'सैंपल मंडी डेटा',
      resetDesc: '4 उदाहरण बिक्री (गेहूँ, धान, सरसों, चना) फिर से लोड करें',
      resetBtn: 'सैंपल डेटा रीसेट करें',
      resetSuccess: 'सैंपल डेटा वापस आ गया!',
      savedNote: 'जानकारी आपके फोन में सुरक्षित रहती है',
    },
    modals: {
      voiceTitle: 'बोलकर हिसाब लिखें',
      voiceReady: 'आवाज़ से बिक्री लिखने की सुविधा तैयार की जा रही है',
      voiceExampleHeading: 'आप इस तरह बोल सकेंगे:',
      voiceExample1: '“20 क्विंटल गेहूँ 2450 के भाव सीहोर मंडी में बेचा”',
      voiceExample2: '“12 क्विंटल सरसों का पैसा कल आएगा”',
      manualTitle: 'हाथ से बिक्री लिखें',
      manualDesc: 'बड़े बटन वाला आसान फॉर्म फेज़ 2 में जुड़ेगा।',
      slipTitle: 'मंडी पर्ची स्कैन',
      slipDesc: 'मंडी पर्ची की फोटो से तुरंत हिसाब निकालने की सुविधा फेज़ 2 में जुड़ेगी।',
      phase2Note: 'फेज़ 2 में लाइव होगा — अभी सभी सैंपल हिसाब देखें।',
      closeBtn: 'ठीक है, बंद करें',
    },
  },
  hinglish: {
    brandName: 'KisanHisab',
    subtitle: 'Har Bikri Ka Sahi Hisaab',
    tapToSkip: 'Skip karein',
    greetingDefault: 'Namaste Kisan Bhai',
    greetingNamed: (name) => `Namaste ${name} ji`,
    heroPrompt: 'Boliye, apni fasal ka hisaab rakhiye',
    heroCta: 'Bolkar Likhein',
    heroHint: 'Mic dabakar mandi ki bikri batayein',
    totalSales: 'Kul Bikri',
    pendingPayments: 'Baaki Paisa',
    salesCountLabel: (count) => `${count} bikri darj`,
    unpaidCountLabel: (count) => `${count} ka paisa baaki`,
    allClearLabel: 'Sab paisa mil gaya',
    quickActions: 'Zaroori Kaam',
    tiles: {
      addSale: 'Nayi Bikri',
      previousSales: 'Purani Bikri',
      viewPayments: 'Paisa Hisaab',
      uploadSlip: 'Parchi Photo',
    },
    tabs: {
      home: 'Home',
      sales: 'Bikri',
      history: 'Hisaab',
      profile: 'Profile',
    },
    statusLabels: {
      paid: 'Poora Mila',
      partial: 'Aadha Mila',
      pending: 'Baaki Hai',
      mismatch: 'Kam Mila',
      draft: 'Kachcha',
    },
    units: {
      quintal: 'Quintal',
      kg: 'Kg',
    },
    history: {
      title: 'Bikri Ka Hisaab',
      subtitle: 'Aapki mandi ki saari fasal bikri',
      filterAll: 'Sabhi',
      filterDue: 'Baaki / Kam',
      filterPaid: 'Poora Mila',
      expectedLabel: 'Milna Tha',
      receivedLabel: 'Mila',
      balanceLabel: 'Baaki',
      deductionsLabel: 'Mandi Kharch Kata',
      mandiNoteLabel: 'Bikri Note',
      emptyTitle: 'Koi bikri nahi mili',
      emptyDesc: 'Profile mein jaakar Sample Data wapas laayein',
    },
    salesTab: {
      title: 'Nayi Bikri Likhein',
      subtitle: 'Aasaan tarika chunein',
      voiceBtnTitle: 'Bolkar Bikri Likhein',
      voiceBtnDesc: 'Bas bolein — fasal, wajan aur bhav apne aap likhega',
      manualBtnTitle: 'Haath Se Likhein',
      manualBtnDesc: 'Bade aur saaf boxes mein fasal aur bhav bharein',
      slipBtnTitle: 'Mandi Parchi Photo Daalein',
      slipBtnDesc: 'Parchi dekhkar apne aap hisaab banega',
      phase2Badge: 'Phase 2 mein shuru hoga',
    },
    profile: {
      title: 'Meri Profile',
      subtitle: 'Naam aur bhasha chunein',
      nameLabel: 'Kisan ka Naam (Optional)',
      namePlaceholder: 'Jaise: Rameshwar Yadav',
      languageLabel: 'App ki Bhasha Chunein',
      resetTitle: 'Sample Mandi Data',
      resetDesc: '4 sample bikri (Gehun, Dhaan, Sarson, Chana) dobara load karein',
      resetBtn: 'Sample Data Reset Karein',
      resetSuccess: 'Sample data wapas aa gaya!',
      savedNote: 'Jaankari aapke phone mein surakshit rehti hai',
    },
    modals: {
      voiceTitle: 'Bolkar Hisaab Likhein',
      voiceReady: 'Awaaz se bikri likhne ki suvidha Phase 2 ke liye taiyaar hai',
      voiceExampleHeading: 'Aap is tarah bol sakenge:',
      voiceExample1: '“20 quintal gehun 2450 ke bhav Sehore mandi mein becha”',
      voiceExample2: '“12 quintal sarson ka paisa kal aayega”',
      manualTitle: 'Haath Se Bikri Likhein',
      manualDesc: 'Bade buttons wala aasaan form Phase 2 mein judega.',
      slipTitle: 'Mandi Parchi Scan',
      slipDesc: 'Parchi ki photo se turant hisaab nikalne ki suvidha Phase 2 mein judega.',
      phase2Note: 'Phase 2 mein live hoga — abhi aap sample hisaab dekh sakte hain.',
      closeBtn: 'Theek hai, Band Karein',
    },
  },
  en: {
    brandName: 'KisanHisab',
    subtitle: 'Fair Ledger for Every Crop Sale',
    tapToSkip: 'Skip',
    greetingDefault: 'Welcome Farmer',
    greetingNamed: (name) => `Welcome, ${name}`,
    heroPrompt: 'Speak to record your crop sale',
    heroCta: 'Tap to Speak',
    heroHint: 'Press mic and tell your mandi sale details',
    totalSales: 'Total Sales',
    pendingPayments: 'Pending Payments',
    salesCountLabel: (count) => `${count} sales saved`,
    unpaidCountLabel: (count) => `${count} awaiting payment`,
    allClearLabel: 'All payments settled',
    quickActions: 'Quick Actions',
    tiles: {
      addSale: 'Add New Sale',
      previousSales: 'Previous Sales',
      viewPayments: 'View Payments',
      uploadSlip: 'Upload Payment Slip',
    },
    tabs: {
      home: 'Home',
      sales: 'Sales',
      history: 'History',
      profile: 'Profile',
    },
    statusLabels: {
      paid: 'Paid',
      partial: 'Partial',
      pending: 'Pending',
      mismatch: 'Mismatch',
      draft: 'Draft',
    },
    units: {
      quintal: 'Quintal',
      kg: 'kg',
    },
    history: {
      title: 'Sales History',
      subtitle: 'All your recorded mandi crop sales',
      filterAll: 'All',
      filterDue: 'Pending / Due',
      filterPaid: 'Paid',
      expectedLabel: 'Expected',
      receivedLabel: 'Received',
      balanceLabel: 'Balance',
      deductionsLabel: 'Mandi Deductions',
      mandiNoteLabel: 'Voice Note',
      emptyTitle: 'No matching sales',
      emptyDesc: 'Go to Profile to restore sample mandi data',
    },
    salesTab: {
      title: 'Record New Sale',
      subtitle: 'Pick the easiest way for you',
      voiceBtnTitle: 'Voice Sale',
      voiceBtnDesc: 'Just speak crop, weight, and rate — auto-filled for you',
      manualBtnTitle: 'Manual Entry',
      manualBtnDesc: 'Enter crop, quantity, and price in large clear fields',
      slipBtnTitle: 'Upload Payment Slip',
      slipBtnDesc: 'Snap a photo of your mandi parchi to calculate totals',
      phase2Badge: 'Coming in Phase 2',
    },
    profile: {
      title: 'Profile & Settings',
      subtitle: 'Personalize name and language',
      nameLabel: 'Farmer Name (Optional)',
      namePlaceholder: 'e.g. Rameshwar Yadav',
      languageLabel: 'Choose App Language',
      resetTitle: 'Sample Mandi Data',
      resetDesc: 'Restore the 4 sample sales (Gehun, Dhaan, Sarson, Chana)',
      resetBtn: 'Reset Sample Data',
      resetSuccess: 'Sample data restored!',
      savedNote: 'Saved locally on your phone — works offline',
    },
    modals: {
      voiceTitle: 'Voice Sale Recording',
      voiceReady: 'Voice capture sheet is ready for Phase 2 integration',
      voiceExampleHeading: 'You will be able to say:',
      voiceExample1: '“Sold 20 quintal wheat at 2450 in Sehore mandi”',
      voiceExample2: '“12 quintal mustard payment coming tomorrow”',
      manualTitle: 'Manual Sale Entry',
      manualDesc: 'Large-button manual entry form will be wired in Phase 2.',
      slipTitle: 'Upload Payment Slip',
      slipDesc: 'Photo parchi scanning and deduction extraction will be wired in Phase 2.',
      phase2Note: 'Phase 2 feature — previewing Phase 1 sample mandi records.',
      closeBtn: 'Got it, Close',
    },
  },
};

export const CROP_NAMES: Record<string, Record<AppLanguage, string>> = {
  Gehun: {
    hi: 'गेहूँ (Gehun)',
    hinglish: 'Gehun',
    en: 'Wheat (Gehun)',
  },
  Dhaan: {
    hi: 'धान (Dhaan)',
    hinglish: 'Dhaan',
    en: 'Paddy (Dhaan)',
  },
  Sarson: {
    hi: 'सरसों (Sarson)',
    hinglish: 'Sarson',
    en: 'Mustard (Sarson)',
  },
  Chana: {
    hi: 'चना (Chana)',
    hinglish: 'Chana',
    en: 'Gram (Chana)',
  },
  Makka: {
    hi: 'मक्का (Makka)',
    hinglish: 'Makka',
    en: 'Maize (Makka)',
  },
  Kapas: {
    hi: 'कपास (Kapas)',
    hinglish: 'Kapas',
    en: 'Cotton (Kapas)',
  },
  Ganna: {
    hi: 'गन्ना (Ganna)',
    hinglish: 'Ganna',
    en: 'Sugarcane (Ganna)',
  },
  Aloo: {
    hi: 'आलू (Aloo)',
    hinglish: 'Aloo',
    en: 'Potato (Aloo)',
  },
  Pyaaz: {
    hi: 'प्याज (Pyaaz)',
    hinglish: 'Pyaaz',
    en: 'Onion (Pyaaz)',
  },
  Soybean: {
    hi: 'सोयाबीन (Soybean)',
    hinglish: 'Soybean',
    en: 'Soybean',
  },
  Bajra: {
    hi: 'बाजरा (Bajra)',
    hinglish: 'Bajra',
    en: 'Bajra (Millet)',
  },
  Moong: {
    hi: 'मूंग (Moong)',
    hinglish: 'Moong',
    en: 'Moong (Green Gram)',
  },
  Arhar: {
    hi: 'अरहर (Arhar)',
    hinglish: 'Arhar',
    en: 'Arhar (Tur Dal)',
  },
};

export const QUICK_CROPS = [
  'Gehun',
  'Dhaan',
  'Sarson',
  'Chana',
  'Makka',
  'Kapas',
  'Aloo',
  'Pyaaz',
  'Soybean',
  'Moong',
] as const;

export function getCropDisplayName(crop: string, language: AppLanguage): string {
  return CROP_NAMES[crop]?.[language] ?? crop;
}
