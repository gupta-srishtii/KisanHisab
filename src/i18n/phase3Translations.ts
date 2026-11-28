import type { AppLanguage } from '../types/sale';

export interface Phase3Bundle {
  qa: {
    recordTab: string;
    askTab: string;
    askInstruction: string;
    exampleChips: [string, string, string];
    askAgain: string;
  };
  payments: {
    title: string;
    allSettled: string;
    enterReceived: string;
    fullAmountBtn: string;
    savePaymentBtn: string;
    partialChoice: string;
    mismatchChoice: string;
    statusComplete: string;
    statusPartial: (pendingINR: string) => string;
    statusMismatch: (diffINR: string) => string;
    checkMandiNote: string;
    speakAmountHint: string;
    backToList: string;
  };
  historyExtra: {
    searchPlaceholder: string;
    statusCheckDiff: string;
    allCrops: string;
    allTime: string;
    last7Days: string;
    last30Days: string;
  };
  detail: {
    listenBtn: string;
    updatePaymentBtn: string;
    editSaleBtn: string;
    deleteSaleBtn: string;
    deleteConfirmPrompt: string;
    deleteConfirmYes: string;
    deleteCancel: string;
    saveChangesBtn: string;
    dateLabel: string;
    mandiLabel: string;
    differenceLabel: string;
  };
  slip: {
    takePhotoBtn: string;
    uploadGalleryBtn: string;
    sampleSlipBtn: string;
    scanningLabel: (pct: number) => string;
    unreadableWarning: string;
    confirmHeading: string;
    compareExistingBtn: string;
    saveNewBtn: string;
    pickSavedSale: string;
    savedCol: string;
    slipCol: string;
    diffLabel: string;
    noDiff: string;
    updateSavedBtn: string;
    scanAnotherBtn: string;
  };
}

export const PHASE3_COPY: Record<AppLanguage, Phase3Bundle> = {
  hi: {
    qa: {
      recordTab: 'बिक्री लिखें',
      askTab: 'हिसाब पूछें',
      askInstruction: 'माइक दबाकर अपना सवाल पूछें',
      exampleChips: [
        'मेरी कुल बिक्री कितनी हुई?',
        'कितना पैसा बाकी है?',
        'पिछली बार गेहूँ कितने में बेचा था?',
      ],
      askAgain: 'दूसरा सवाल पूछें',
    },
    payments: {
      title: 'पैसा हिसाब',
      allSettled: 'सभी बिक्री का पैसा पूरा मिल चुका है!',
      enterReceived: 'असल में मिला पैसा (₹)',
      fullAmountBtn: 'पूरा पैसा मिल गया',
      savePaymentBtn: 'पैसा अपडेट सेव करें',
      partialChoice: 'आधा मिला (बाकी आएगा)',
      mismatchChoice: 'कम/अलग मिला (मंडी से पूछें)',
      statusComplete: 'पूरा पैसा मिल गया',
      statusPartial: (p) => `अभी ${p} मिलना बाकी है`,
      statusMismatch: (d) => `${d} का अंतर है — मंडी/खरीदार से मिलान करें`,
      checkMandiNote: 'मंडी या खरीदार से पक्की पर्ची का मिलान करें।',
      speakAmountHint: 'बोलें (जैसे: 40000 मिल गए)',
      backToList: 'वापस सूची में जाएं',
    },
    historyExtra: {
      searchPlaceholder: 'फसल, मंडी या रकम खोजें...',
      statusCheckDiff: 'अंतर जांचें',
      allCrops: 'सभी फसलें',
      allTime: 'पूरा समय',
      last7Days: 'पिछले 7 दिन',
      last30Days: 'पिछले 30 दिन',
    },
    detail: {
      listenBtn: 'सुनें',
      updatePaymentBtn: 'मिला पैसा लिखें',
      editSaleBtn: 'बिक्री बदलें',
      deleteSaleBtn: 'हटाएं',
      deleteConfirmPrompt: 'क्या आप वाकई यह रिकॉर्ड हटाना चाहते हैं?',
      deleteConfirmYes: 'हाँ, हटाएं',
      deleteCancel: 'नहीं, रहने दें',
      saveChangesBtn: 'बदलाव सेव करें',
      dateLabel: 'तारीख',
      mandiLabel: 'मंडी / खरीदार',
      differenceLabel: 'अंतर / बाकी',
    },
    slip: {
      takePhotoBtn: 'कैमरे से फोटो लें',
      uploadGalleryBtn: 'गैलरी से चुनें',
      sampleSlipBtn: 'सैंपल मंडी पर्ची आज़माएं',
      scanningLabel: (pct) => `पर्ची पढ़ी जा रही है... ${pct}%`,
      unreadableWarning: 'साफ़ नहीं पढ़ा गया — कृपया बोलकर या लिखकर भरें',
      confirmHeading: 'पर्ची से मिला हिसाब जांचें',
      compareExistingBtn: 'पुरानी बिक्री से मिलाएं',
      saveNewBtn: 'नई बिक्री के रूप में सेव करें',
      pickSavedSale: 'मिलान के लिए बिक्री चुनें:',
      savedCol: 'आपका हिसाब',
      slipCol: 'पर्ची',
      diffLabel: 'अंतर (जांचें)',
      noDiff: 'सब बिल्कुल बराबर है',
      updateSavedBtn: 'इस हिसाब को पर्ची से अपडेट करें',
      scanAnotherBtn: 'दूसरी पर्ची स्कैन करें',
    },
  },

  hinglish: {
    qa: {
      recordTab: 'Record Sale',
      askTab: 'Ask Hisaab',
      askInstruction: 'Mic dabakar apna sawaal poochein',
      exampleChips: [
        'Meri total bikri kitni hui?',
        'Kitna paisa baaki hai?',
        'Maine pichli baar kitne mein gehun becha tha?',
      ],
      askAgain: 'Doosra Sawaal Poochein',
    },
    payments: {
      title: 'Paisa Hisaab',
      allSettled: 'Saari bikri ka poora paisa mil chuka hai!',
      enterReceived: 'Asal mein mila paisa (₹)',
      fullAmountBtn: 'Full Amount Received',
      savePaymentBtn: 'Payment Save Karein',
      partialChoice: 'Partial (Baaki aayega)',
      mismatchChoice: 'Fark hai (Mandi se check karein)',
      statusComplete: 'Poora Paisa Mil Gaya',
      statusPartial: (p) => `Abhi ${p} milna baaki hai`,
      statusMismatch: (d) => `${d} ka fark hai — buyer/mandi se check karein`,
      checkMandiNote: 'Buyer ya mandi parchi se is antar ka milaan karein.',
      speakAmountHint: 'Bolein (jaise: 40000 mil gaye)',
      backToList: 'List par wapas jaayein',
    },
    historyExtra: {
      searchPlaceholder: 'Fasal, mandi ya amount khojein...',
      statusCheckDiff: 'Check Difference',
      allCrops: 'Sabhi Fasalein',
      allTime: 'All Time',
      last7Days: 'Last 7 Days',
      last30Days: 'Last 30 Days',
    },
    detail: {
      listenBtn: 'Sunein',
      updatePaymentBtn: 'Update Payment Received',
      editSaleBtn: 'Edit Sale',
      deleteSaleBtn: 'Delete Sale',
      deleteConfirmPrompt: 'Kya aap sach mein ye record delete karna chahte hain?',
      deleteConfirmYes: 'Haan, Delete Karein',
      deleteCancel: 'Nahi, Rehne Dein',
      saveChangesBtn: 'Changes Save Karein',
      dateLabel: 'Tarikh',
      mandiLabel: 'Mandi / Buyer',
      differenceLabel: 'Baaki / Fark',
    },
    slip: {
      takePhotoBtn: 'Camera se Photo Lein',
      uploadGalleryBtn: 'Gallery se Upload Karein',
      sampleSlipBtn: 'Try Sample Mandi Slip',
      scanningLabel: (pct) => `Parchi padhi ja rahi hai... ${pct}%`,
      unreadableWarning: 'Saaf nahi padha gaya — bolkar ya likhkar bharein',
      confirmHeading: 'Parchi se Nikla Hisaab Check Karein',
      compareExistingBtn: 'Saved Sale se Compare Karein',
      saveNewBtn: 'Nayi Bikri Save Karein',
      pickSavedSale: 'Compare karne ke liye bikri chunein:',
      savedCol: 'Saved Hisaab',
      slipCol: 'Mandi Slip',
      diffLabel: 'Fark (Check Karein)',
      noDiff: 'Sab bilkul barabar hai',
      updateSavedBtn: 'Saved Record Update Karein',
      scanAnotherBtn: 'Doosri Parchi Scan Karein',
    },
  },

  en: {
    qa: {
      recordTab: 'Record Sale',
      askTab: 'Ask Hisaab',
      askInstruction: 'Tap the mic and ask your question',
      exampleChips: [
        'Meri total bikri kitni hui?',
        'How much payment is pending?',
        'Last wheat selling price?',
      ],
      askAgain: 'Ask Another Question',
    },
    payments: {
      title: 'View Payments',
      allSettled: 'All confirmed sales are fully paid!',
      enterReceived: 'Amount Actually Received (₹)',
      fullAmountBtn: 'Full Amount Received',
      savePaymentBtn: 'Save Payment Update',
      partialChoice: 'Partial (Balance Pending)',
      mismatchChoice: 'Differs from Expected',
      statusComplete: 'Complete (Paid)',
      statusPartial: (p) => `${p} still pending`,
      statusMismatch: (d) => `${d} difference — check with buyer/mandi`,
      checkMandiNote: 'Please verify this difference with the buyer or mandi slip.',
      speakAmountHint: 'Speak amount (e.g. 40000 received)',
      backToList: 'Back to Payments List',
    },
    historyExtra: {
      searchPlaceholder: 'Search crop, mandi, or amount...',
      statusCheckDiff: 'Check Difference',
      allCrops: 'All Crops',
      allTime: 'All time',
      last7Days: 'Last 7 days',
      last30Days: 'Last 30 days',
    },
    detail: {
      listenBtn: 'Listen',
      updatePaymentBtn: 'Update Payment Received',
      editSaleBtn: 'Edit Sale',
      deleteSaleBtn: 'Delete Sale',
      deleteConfirmPrompt: 'Are you sure you want to delete this record?',
      deleteConfirmYes: 'Yes, Delete',
      deleteCancel: 'Cancel',
      saveChangesBtn: 'Save Changes',
      dateLabel: 'Date',
      mandiLabel: 'Buyer / Mandi',
      differenceLabel: 'Balance / Difference',
    },
    slip: {
      takePhotoBtn: 'Take Photo',
      uploadGalleryBtn: 'Upload Image',
      sampleSlipBtn: 'Try Sample Mandi Slip',
      scanningLabel: (pct) => `Reading slip text... ${pct}%`,
      unreadableWarning: 'Could not read clearly — please speak or type this value',
      confirmHeading: 'Confirm Details from Slip',
      compareExistingBtn: 'Compare with Existing Sale',
      saveNewBtn: 'Save as New Sale',
      pickSavedSale: 'Select a saved sale to compare:',
      savedCol: 'Saved',
      slipCol: 'Slip',
      diffLabel: 'Difference to Check',
      noDiff: 'All values match cleanly',
      updateSavedBtn: 'Update Saved Sale from Slip',
      scanAnotherBtn: 'Scan Another Slip',
    },
  },

  pa: {
    qa: {
      recordTab: 'ਵਿਕਰੀ ਲਿਖੋ',
      askTab: 'ਹਿਸਾਬ ਪੁੱਛੋ',
      askInstruction: 'ਮਾਈਕ ਦਬਾ ਕੇ ਆਪਣਾ ਸਵਾਲ ਪੁੱਛੋ',
      exampleChips: [
        'ਮੇਰੀ ਕੁੱਲ ਵਿਕਰੀ ਕਿੰਨੀ ਹੋਈ?',
        'ਕਿੰਨਾ ਪੈਸਾ ਬਾਕੀ ਹੈ?',
        'ਪਿਛਲੀ ਵਾਰ ਕਣਕ ਕਿਸ ਭਾਅ ਵੇਚੀ?',
      ],
      askAgain: 'ਹੋਰ ਸਵਾਲ ਪੁੱਛੋ',
    },
    payments: {
      title: 'ਪੈਸਾ ਹਿਸਾਬ',
      allSettled: 'ਸਾਰੀ ਵਿਕਰੀ ਦਾ ਪੂਰਾ ਪੈਸਾ ਮਿਲ ਚੁੱਕਾ ਹੈ!',
      enterReceived: 'ਅਸਲ ਵਿੱਚ ਮਿਲਿਆ ਪੈਸਾ (₹)',
      fullAmountBtn: 'ਪੂਰਾ ਪੈਸਾ ਮਿਲ ਗਿਆ',
      savePaymentBtn: 'ਪੈਸਾ ਸੇਵ ਕਰੋ',
      partialChoice: 'ਅੱਧਾ ਮਿਲਿਆ (ਬਾਕੀ ਆਵੇਗਾ)',
      mismatchChoice: 'ਫ਼ਰਕ ਹੈ (ਮੰਡੀ ਨਾਲ ਮਿਲਾਓ)',
      statusComplete: 'ਪੂਰਾ ਪੈਸਾ ਮਿਲ ਗਿਆ',
      statusPartial: (p) => `ਹਜੇ ${p} ਮਿਲਣਾ ਬਾਕੀ ਹੈ`,
      statusMismatch: (d) => `${d} ਦਾ ਫ਼ਰਕ ਹੈ — ਮੰਡੀ/ਖ਼ਰੀਦਦਾਰ ਨਾਲ ਜਾਂਚੋ`,
      checkMandiNote: 'ਮੰਡੀ ਪਰਚੀ ਜਾਂ ਖ਼ਰੀਦਦਾਰ ਨਾਲ ਇਸ ਫ਼ਰਕ ਦੀ ਜਾਂਚ ਕਰੋ।',
      speakAmountHint: 'ਬੋਲੋ (ਜਿਵੇਂ: 40000 ਮਿਲ ਗਏ)',
      backToList: 'ਸੂਚੀ ਤੇ ਵਾਪਸ ਜਾਓ',
    },
    historyExtra: {
      searchPlaceholder: 'ਫ਼ਸਲ, ਮੰਡੀ ਜਾਂ ਰਕਮ ਖੋਜੋ...',
      statusCheckDiff: 'ਫ਼ਰਕ ਜਾਂਚੋ',
      allCrops: 'ਸਾਰੀਆਂ ਫ਼ਸਲਾਂ',
      allTime: 'ਸਾਰਾ ਸਮਾਂ',
      last7Days: 'ਪਿਛਲੇ 7 ਦਿਨ',
      last30Days: 'ਪਿਛਲੇ 30 ਦਿਨ',
    },
    detail: {
      listenBtn: 'ਸੁਣੋ',
      updatePaymentBtn: 'ਮਿਲਿਆ ਪੈਸਾ ਲਿਖੋ',
      editSaleBtn: 'ਵਿਕਰੀ ਬਦਲੋ',
      deleteSaleBtn: 'ਮਿਟਾਓ',
      deleteConfirmPrompt: 'ਕੀ ਤੁਸੀਂ ਸੱਚਮੁੱਚ ਇਹ ਰਿਕਾਰਡ ਮਿਟਾਉਣਾ ਚਾਹੁੰਦੇ ਹੋ?',
      deleteConfirmYes: 'ਹਾਂ, ਮਿਟਾਓ',
      deleteCancel: 'ਨਹੀਂ, ਰਹਿਣ ਦਿਓ',
      saveChangesBtn: 'ਬਦਲਾਅ ਸੇਵ ਕਰੋ',
      dateLabel: 'ਤਾਰੀਖ਼',
      mandiLabel: 'ਮੰਡੀ / ਖ਼ਰੀਦਦਾਰ',
      differenceLabel: 'ਬਾਕੀ / ਫ਼ਰਕ',
    },
    slip: {
      takePhotoBtn: 'ਕੈਮਰੇ ਨਾਲ ਫੋਟੋ ਲਓ',
      uploadGalleryBtn: 'ਗੈਲਰੀ ਤੋਂ ਚੁਣੋ',
      sampleSlipBtn: 'ਸੈਂਪਲ ਮੰਡੀ ਪਰਚੀ ਅਜ਼ਮਾਓ',
      scanningLabel: (pct) => `ਪਰਚੀ ਪੜ੍ਹੀ ਜਾ ਰਹੀ ਹੈ... ${pct}%`,
      unreadableWarning: 'ਸਾਫ਼ ਨਹੀਂ ਪੜ੍ਹਿਆ ਗਿਆ — ਬੋਲ ਕੇ ਜਾਂ ਲਿਖ ਕੇ ਭਰੋ',
      confirmHeading: 'ਪਰਚੀ ਦੇ ਵੇਰਵੇ ਪੱਕੇ ਕਰੋ',
      compareExistingBtn: 'ਪੁਰਾਣੀ ਵਿਕਰੀ ਨਾਲ ਮਿਲਾਓ',
      saveNewBtn: 'ਨਵੀਂ ਵਿਕਰੀ ਸੇਵ ਕਰੋ',
      pickSavedSale: 'ਮਿਲਾਉਣ ਲਈ ਵਿਕਰੀ ਚੁਣੋ:',
      savedCol: 'ਸੇਵ ਹਿਸਾਬ',
      slipCol: 'ਪਰਚੀ',
      diffLabel: 'ਫ਼ਰਕ (ਜਾਂਚੋ)',
      noDiff: 'ਸਭ ਬਿਲਕੁਲ ਬਰਾਬਰ ਹੈ',
      updateSavedBtn: 'ਸੇਵ ਰਿਕਾਰਡ ਅਪਡੇਟ ਕਰੋ',
      scanAnotherBtn: 'ਹੋਰ ਪਰਚੀ ਸਕੈਨ ਕਰੋ',
    },
  },

  mr: {
    qa: {
      recordTab: 'विक्री लिहा',
      askTab: 'हिशोब विचारा',
      askInstruction: 'माइक दाबून तुमचा प्रश्न विचारा',
      exampleChips: [
        'माझी एकूण विक्री किती झाली?',
        'किती पैसे येणे बाकी आहेत?',
        'मागच्या वेळी गहू कोणत्या भावाने विकला?',
      ],
      askAgain: 'दुसरा प्रश्न विचारा',
    },
    payments: {
      title: 'पैसे हिशोब',
      allSettled: 'सर्व विक्रीचे पैसे पूर्ण मिळाले आहेत!',
      enterReceived: 'प्रत्यक्षात मिळालेले पैसे (₹)',
      fullAmountBtn: 'पूर्ण रक्कम मिळाली',
      savePaymentBtn: 'पैसे अपडेट सेव्ह करा',
      partialChoice: 'अर्धवट (बाकी येणार)',
      mismatchChoice: 'फरक आहे (मंडीशी तपासा)',
      statusComplete: 'पूर्ण पैसे मिळाले',
      statusPartial: (p) => `अजून ${p} येणे बाकी आहे`,
      statusMismatch: (d) => `${d} चा फरक आहे — मंडी/व्यापाऱ्याशी तपासा`,
      checkMandiNote: 'मंडी पावती किंवा व्यापाऱ्याशी या फरकाची खात्री करा.',
      speakAmountHint: 'बोला (उदा. 40000 मिळाले)',
      backToList: 'यादीकडे परत जा',
    },
    historyExtra: {
      searchPlaceholder: 'पीक, मंडी किंवा रक्कम शोधा...',
      statusCheckDiff: 'फरक तपासा',
      allCrops: 'सर्व पिके',
      allTime: 'सर्व काळ',
      last7Days: 'मागील 7 दिवस',
      last30Days: 'मागील 30 दिवस',
    },
    detail: {
      listenBtn: 'ऐका',
      updatePaymentBtn: 'मिळालेले पैसे लिहा',
      editSaleBtn: 'विक्री बदला',
      deleteSaleBtn: 'काढून टाका',
      deleteConfirmPrompt: 'तुम्हाला ही नोंद नक्की काढून टाकायची आहे का?',
      deleteConfirmYes: 'हो, काढून टाका',
      deleteCancel: 'नाही, राहू द्या',
      saveChangesBtn: 'बदल सेव्ह करा',
      dateLabel: 'तारीख',
      mandiLabel: 'मंडी / व्यापारी',
      differenceLabel: 'बाकी / फरक',
    },
    slip: {
      takePhotoBtn: 'कॅमेऱ्याने फोटो काढा',
      uploadGalleryBtn: 'गॅलरीतून निवडा',
      sampleSlipBtn: 'नमुना मंडी पावती पहा',
      scanningLabel: (pct) => `पावती वाचत आहे... ${pct}%`,
      unreadableWarning: 'नीट वाचता आले नाही — कृपया बोलून किंवा टाइप करून भरा',
      confirmHeading: 'पावतीतील तपशील तपासा',
      compareExistingBtn: 'जुन्या विक्रीशी तुलना करा',
      saveNewBtn: 'नवीन विक्री म्हणून सेव्ह करा',
      pickSavedSale: 'तुलना करण्यासाठी विक्री निवडा:',
      savedCol: 'सेव्ह हिशोब',
      slipCol: 'पावती',
      diffLabel: 'फरक (तपासा)',
      noDiff: 'सर्व रक्कम बरोबर आहे',
      updateSavedBtn: 'जुनी नोंद पावतीनुसार अपडेट करा',
      scanAnotherBtn: 'दुसरी पावती स्कॅन करा',
    },
  },

  gu: {
    qa: {
      recordTab: 'વેચાણ લખો',
      askTab: 'હિસાબ પૂછો',
      askInstruction: 'માઇક દબાવીને તમારો સવાલ પૂછો',
      exampleChips: [
        'મારું કુલ વેચાણ કેટલું થયું?',
        'કેટલા પૈસા બાકી છે?',
        'છેલ્લી વાર ઘઉં કેટલા ભાવે વેચ્યા?',
      ],
      askAgain: 'બીજો સવાલ પૂછો',
    },
    payments: {
      title: 'પૈસા હિસાબ',
      allSettled: 'બધા વેચાણના પૈસા પૂરા મળી ગયા છે!',
      enterReceived: 'ખરેખર મળેલા પૈસા (₹)',
      fullAmountBtn: 'પૂરી રકમ મળી ગઈ',
      savePaymentBtn: 'પૈસા સેવ કરો',
      partialChoice: 'અડધા મળ્યા (બાકી આવશે)',
      mismatchChoice: 'ફેરફાર છે (મંડીમાં તપાસો)',
      statusComplete: 'પૂરા પૈસા મળ્યા',
      statusPartial: (p) => `હજુ ${p} મળવાના બાકી છે`,
      statusMismatch: (d) => `${d} નો તફાવત છે — વેપારી/મંડી સાથે તપાસો`,
      checkMandiNote: 'મંડી પાવતી કે વેપારી સાથે આ તફાવતની તપાસ કરો.',
      speakAmountHint: 'બોલો (દા.ત. 40000 મળ્યા)',
      backToList: 'યાદી પર પાછા જાઓ',
    },
    historyExtra: {
      searchPlaceholder: 'પાક, મંડી કે રકમ શોધો...',
      statusCheckDiff: 'તફાવત તપાસો',
      allCrops: 'બધા પાક',
      allTime: 'બધો સમય',
      last7Days: 'છેલ્લા 7 દિવસ',
      last30Days: 'છેલ્લા 30 દિવસ',
    },
    detail: {
      listenBtn: 'સાંભળો',
      updatePaymentBtn: 'મળેલા પૈસા લખો',
      editSaleBtn: 'વેચાણ બદલો',
      deleteSaleBtn: 'કાઢી નાખો',
      deleteConfirmPrompt: 'શું તમે ખરેખર આ નોંધ કાઢી નાખવા માંગો છો?',
      deleteConfirmYes: 'હા, કાઢી નાખો',
      deleteCancel: 'ના, રહેવા દો',
      saveChangesBtn: 'ફેરફાર સેવ કરો',
      dateLabel: 'તારીખ',
      mandiLabel: 'મંડી / વેપારી',
      differenceLabel: 'બાકી / તફાવત',
    },
    slip: {
      takePhotoBtn: 'કેમેરાથી ફોટો લો',
      uploadGalleryBtn: 'ગેલેરીમાંથી પસંદ કરો',
      sampleSlipBtn: 'સેમ્પલ મંડી પાવતી જુઓ',
      scanningLabel: (pct) => `પાવતી વંચાઈ રહી છે... ${pct}%`,
      unreadableWarning: 'સ્પષ્ટ વંચાયું નહીં — બોલીને કે લખીને ભરો',
      confirmHeading: 'પાવતીની વિગતો તપાસો',
      compareExistingBtn: 'જૂના વેચાણ સાથે સરખાવો',
      saveNewBtn: 'નવું વેચાણ સેવ કરો',
      pickSavedSale: 'સરખાવવા માટે વેચાણ પસંદ કરો:',
      savedCol: 'સેવ હિસાબ',
      slipCol: 'પાવતી',
      diffLabel: 'તફાવત (તપાસો)',
      noDiff: 'બધી રકમ બરાબર છે',
      updateSavedBtn: 'સેવ રેકોર્ડ અપડેટ કરો',
      scanAnotherBtn: 'બીજી પાવતી સ્કેન કરો',
    },
  },

  ta: {
    qa: {
      recordTab: 'விற்பனை பதிவு',
      askTab: 'கணக்கு கேள்',
      askInstruction: 'மைக்கை அழுத்தி உங்கள் கேள்வியைக் கேளுங்கள்',
      exampleChips: [
        'என் மொத்த விற்பனை எவ்வளவு?',
        'எவ்வளவு பணம் பாக்கி உள்ளது?',
        'கடைசியாக கோதுமை என்ன விலைக்கு விற்றேன்?',
      ],
      askAgain: 'மற்றொரு கேள்வி கேள்',
    },
    payments: {
      title: 'பணம் கணக்கு',
      allSettled: 'அனைத்து விற்பனைக்கும் முழு பணம் வந்துவிட்டது!',
      enterReceived: 'உண்மையில் பெற்ற தொகை (₹)',
      fullAmountBtn: 'முழு பணம் வந்தது',
      savePaymentBtn: 'சேமி',
      partialChoice: 'பாதி வந்தது (மீதி வரணும்)',
      mismatchChoice: 'வித்தியாசம் உள்ளது',
      statusComplete: 'முழுதும் வந்தது',
      statusPartial: (p) => `இன்னும் ${p} வர வேண்டும்`,
      statusMismatch: (d) => `${d} வித்தியாசம் — மண்டியில் சரிபார்க்கவும்`,
      checkMandiNote: 'மண்டி ரசீது அல்லது வியாபாரியிடம் சரிபார்க்கவும்.',
      speakAmountHint: 'தொகையை சொல்லுங்கள்',
      backToList: 'பட்டியலுக்குத் திரும்பு',
    },
    historyExtra: {
      searchPlaceholder: 'பயிர், மண்டி அல்லது தொகை தேடு...',
      statusCheckDiff: 'வித்தியாசம் பார்',
      allCrops: 'அனைத்து பயிர்கள்',
      allTime: 'எல்லா காலமும்',
      last7Days: 'கடந்த 7 நாட்கள்',
      last30Days: 'கடந்த 30 நாட்கள்',
    },
    detail: {
      listenBtn: 'கேள்',
      updatePaymentBtn: 'பெற்ற பணம் சேர்',
      editSaleBtn: 'திருத்து',
      deleteSaleBtn: 'நீக்கு',
      deleteConfirmPrompt: 'இந்தப் பதிவை நிச்சயம் நீக்க வேண்டுமா?',
      deleteConfirmYes: 'ஆம், நீக்கு',
      deleteCancel: 'ரத்து',
      saveChangesBtn: 'மாற்றங்களைச் சேமி',
      dateLabel: 'தேதி',
      mandiLabel: 'மண்டி / வியாபாரி',
      differenceLabel: 'பாக்கி / வித்தியாசம்',
    },
    slip: {
      takePhotoBtn: 'புகைப்படம் எடு',
      uploadGalleryBtn: 'கேலரியில் இருந்து பதிவேற்று',
      sampleSlipBtn: 'மாதிரி மண்டி ரசீதை முயற்சி செய்',
      scanningLabel: (pct) => `ரசீது படிக்கப்படுகிறது... ${pct}%`,
      unreadableWarning: 'தெளிவாகப் படிக்க முடியவில்லை — பேசவும் அல்லது தட்டச்சு செய்யவும்',
      confirmHeading: 'ரசீது விவரங்களை உறுதிப்படுத்து',
      compareExistingBtn: 'பழைய விற்பனையுடன் ஒப்பிடு',
      saveNewBtn: 'புதிய விற்பனையாகச் சேமி',
      pickSavedSale: 'ஒப்பிட விற்பனையைத் தேர்ந்தெடு:',
      savedCol: 'சேமித்த கணக்கு',
      slipCol: 'ரசீது',
      diffLabel: 'வித்தியாசம் (சரிபார்)',
      noDiff: 'அனைத்தும் சரியாக உள்ளன',
      updateSavedBtn: 'சேமித்த பதிவைப் புதுப்பி',
      scanAnotherBtn: 'மற்றொரு ரசீதை ஸ்கேன் செய்',
    },
  },

  te: {
    qa: {
      recordTab: 'అమ్మకం రాయి',
      askTab: 'లెక్క అడుగు',
      askInstruction: 'మైక్ నొక్కి మీ ప్రశ్న అడగండి',
      exampleChips: [
        'నా మొత్తం అమ్మకం ఎంత అయింది?',
        'ఎంత డబ్బు బాకీ ఉంది?',
        'చివరిసారి గోధుమలు ఎంతకు అమ్మాను?',
      ],
      askAgain: 'మరో ప్రశ్న అడగండి',
    },
    payments: {
      title: 'డబ్బు లెక్క',
      allSettled: 'అన్ని అమ్మకాల డబ్బు పూర్తిగా వచ్చింది!',
      enterReceived: 'నిజంగా వచ్చిన మొత్తం (₹)',
      fullAmountBtn: 'పూర్తి డబ్బు వచ్చింది',
      savePaymentBtn: 'సేవ్ చేయి',
      partialChoice: 'కొంత వచ్చింది (మిగతాది రావాలి)',
      mismatchChoice: 'తేడా ఉంది (మండీలో చూసుకోండి)',
      statusComplete: 'పూర్తిగా వచ్చింది',
      statusPartial: (p) => `ఇంకా ${p} రావాలి`,
      statusMismatch: (d) => `${d} తేడా ఉంది — వ్యాపారి/మండీతో చూసుకోండి`,
      checkMandiNote: 'దయచేసి వ్యాపారి లేదా మండీ రసీదుతో సరిచూసుకోండి.',
      speakAmountHint: 'మొత్తం చెప్పండి',
      backToList: 'జాబితాకు వెళ్ళండి',
    },
    historyExtra: {
      searchPlaceholder: 'పంట, మండీ లేదా మొత్తం వెతకండి...',
      statusCheckDiff: 'తేడా చూడండి',
      allCrops: 'అన్ని పంటలు',
      allTime: 'మొత్తం సమయం',
      last7Days: 'గత 7 రోజులు',
      last30Days: 'గత 30 రోజులు',
    },
    detail: {
      listenBtn: 'వినండి',
      updatePaymentBtn: 'వచ్చిన డబ్బు రాయి',
      editSaleBtn: 'మార్చు',
      deleteSaleBtn: 'తొలగించు',
      deleteConfirmPrompt: 'మీరు ఈ రికార్డును ఖచ్చితంగా తొలగించాలనుకుంటున్నారా?',
      deleteConfirmYes: 'అవును, తొలగించు',
      deleteCancel: 'వద్దు',
      saveChangesBtn: 'మార్పులు సేవ్ చేయి',
      dateLabel: 'తేదీ',
      mandiLabel: 'మండీ / వ్యాపారి',
      differenceLabel: 'బాకీ / తేడా',
    },
    slip: {
      takePhotoBtn: 'ఫోటో తీయండి',
      uploadGalleryBtn: 'గ్యాలరీ నుండి ఎంచుకోండి',
      sampleSlipBtn: 'నమూనా మండీ చీటీ చూడండి',
      scanningLabel: (pct) => `చీటీ చదువుతోంది... ${pct}%`,
      unreadableWarning: 'స్పష్టంగా చదవలేకపోయాము — మాట్లాడి లేదా టైప్ చేసి ఇవ్వండి',
      confirmHeading: 'చీటీ వివరాలను నిర్ధారించండి',
      compareExistingBtn: 'పాత అమ్మకంతో పోల్చండి',
      saveNewBtn: 'కొత్త అమ్మకంగా సేవ్ చేయండి',
      pickSavedSale: 'పోల్చడానికి అమ్మకాన్ని ఎంచుకోండి:',
      savedCol: 'సేవ్ చేసిన లెక్క',
      slipCol: 'చీటీ',
      diffLabel: 'తేడా (సరిచూడండి)',
      noDiff: 'అన్నీ సరిగ్గా ఉన్నాయి',
      updateSavedBtn: 'సేవ్ చేసిన రికార్డును అప్‌డేట్ చేయి',
      scanAnotherBtn: 'మరో చీటీ స్కాన్ చేయి',
    },
  },

  bn: {
    qa: {
      recordTab: 'বিক্রি লিখুন',
      askTab: 'হিসাব জিজ্ঞাসা',
      askInstruction: 'মাইক চেপে আপনার প্রশ্ন বলুন',
      exampleChips: [
        'আমার মোট বিক্রি কত হয়েছে?',
        'কত টাকা বাকি আছে?',
        'আগের বার গম কত দামে বেচেছি?',
      ],
      askAgain: 'আরেকটি প্রশ্ন করুন',
    },
    payments: {
      title: 'টাকার হিসাব',
      allSettled: 'সব বিক্রির পুরো টাকা পাওয়া গেছে!',
      enterReceived: 'আসলে পাওয়া টাকা (₹)',
      fullAmountBtn: 'পুরো টাকা পেয়েছি',
      savePaymentBtn: 'সেভ করুন',
      partialChoice: 'আংশিক (বাকি আসবে)',
      mismatchChoice: 'পার্থক্য আছে (মান্ডিতে দেখুন)',
      statusComplete: 'পুরো টাকা মিলেছে',
      statusPartial: (p) => `এখনো ${p} বাকি আছে`,
      statusMismatch: (d) => `${d} পার্থক্য আছে — ক্রেতা/মান্ডিতে মিলিয়ে দেখুন`,
      checkMandiNote: 'দয়া করে ক্রেতা বা মান্ডির রসিদের সাথে মিলিয়ে নিন।',
      speakAmountHint: 'টাকার অঙ্ক বলুন',
      backToList: 'তালিকায় ফিরুন',
    },
    historyExtra: {
      searchPlaceholder: 'ফসল, মান্ডি বা টাকা খুঁজুন...',
      statusCheckDiff: 'পার্থক্য দেখুন',
      allCrops: 'সব ফসল',
      allTime: 'সব সময়',
      last7Days: 'গত 7 দিন',
      last30Days: 'গত 30 দিন',
    },
    detail: {
      listenBtn: 'শুনুন',
      updatePaymentBtn: 'পাওয়া টাকা লিখুন',
      editSaleBtn: 'বদলান',
      deleteSaleBtn: 'মুছুন',
      deleteConfirmPrompt: 'আপনি কি সত্যিই এই রেকর্ডটি মুছে ফেলতে চান?',
      deleteConfirmYes: 'হ্যাঁ, মুছুন',
      deleteCancel: 'না, থাকুক',
      saveChangesBtn: 'পরিবর্তন সেভ করুন',
      dateLabel: 'তারিখ',
      mandiLabel: 'মান্ডি / ক্রেতা',
      differenceLabel: 'বাকি / পার্থক্য',
    },
    slip: {
      takePhotoBtn: 'ক্যামেরায় ছবি তুলুন',
      uploadGalleryBtn: 'গ্যালারি থেকে দিন',
      sampleSlipBtn: 'নমুনা মান্ডি রসিদ দেখুন',
      scanningLabel: (pct) => `রসিদ পড়া হচ্ছে... ${pct}%`,
      unreadableWarning: 'স্পষ্ট পড়া যায়নি — বলে বা লিখে দিন',
      confirmHeading: 'রসিদের তথ্য যাচাই করুন',
      compareExistingBtn: 'আগের বিক্রির সাথে মেলান',
      saveNewBtn: 'নতুন বিক্রি হিসেবে সেভ করুন',
      pickSavedSale: 'মেলানোর জন্য বিক্রি বেছে নিন:',
      savedCol: 'সেভ হিসাব',
      slipCol: 'রসিদ',
      diffLabel: 'পার্থক্য (মেলান)',
      noDiff: 'সব একদম ঠিক আছে',
      updateSavedBtn: 'সেভ রেকর্ড আপডেট করুন',
      scanAnotherBtn: 'আরেকটি রসিদ স্ক্যান করুন',
    },
  },
};
