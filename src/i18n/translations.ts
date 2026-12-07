import type { LanguageCode } from '../shared/types';

export interface ScenarioCardConfig {
  id: 'crop' | 'medical' | 'pension' | 'workplace';
  image: string;
  title: string;
  subtitle: string;
  starterPrompt: string;
}

export interface UiStrings {
  langNativeName: string;
  speechLocale: string;
  navTalk: string;
  navForm: string;
  navChecklist: string;
  navSchemes: string;
  heroTitle: string;
  heroSubtitle: string;
  tapToSpeak: string;
  listeningNow: string;
  tapToStop: string;
  transcribingAudio: string;
  speakPromptHint: string;
  orChooseSituation: string;
  typePlaceholder: string;
  sendLabel: string;
  scanIdLabel: string;
  scanningDocLabel: string;
  newConversation: string;
  autoReadLabel: string;
  listenAnswer: string;
  pauseAudio: string;
  loadingVoice: string;
  speedLabel: string;
  officialSourceLabel: string;
  documentDateLabel: string;
  eligibilityLabel: string;
  statusEligible: string;
  statusNeedsInfo: string;
  statusNotEligible: string;
  whatYouGet: string;
  whereToGo: string;
  documentsNeeded: string;
  urgentHelpTitle: string;
  urgentHelpSubtitle: string;
  callNow: string;
  antiBribeDefault: string;
  ocrPromptCta: string;
  ocrCardTitle: string;
  ocrCardEmpty: string;
  ocrUploadButton: string;
  ocrTakePhotoHint: string;
  ocrVerifiedFields: string;
  ocrMissingFieldTag: string;
  downloadFilledPdf: string;
  checklistTitle: string;
  checklistSubtitle: string;
  checklistEmpty: string;
  nearestOfficeLabel: string;
  districtPlaceholder: string;
  shareWhatsApp: string;
  copySummary: string;
  copiedLabel: string;
  downloadChecklistPdf: string;
  readyCountLabel: string;
  schemesLibraryTitle: string;
  schemesLibrarySubtitle: string;
  searchSchemesPlaceholder: string;
  filterAll: string;
  filterCrop: string;
  filterMedical: string;
  filterPension: string;
  filterHousing: string;
  filterLegal: string;
  frontSchemesTitle: string;
  frontSchemesSubtitle: string;
  viewAllSchemes: string;
  askAboutScheme: string;
  openChecklist: string;
  privacyNote: string;
  scenarios: ScenarioCardConfig[];
}

export const SCENARIO_IMAGES = {
  crop: '/src/assets/images/scenario_crop_loss_1796558951537.jpg',
  medical: '/src/assets/images/scenario_medical_aid_1796558951368.jpg',
  pension: '/src/assets/images/scenario_pension_support_1796558954519.jpg',
  workplace: '/src/assets/images/scenario_workplace_dispute_1796558954899.jpg',
} as const;

export const UI_TRANSLATIONS: Record<LanguageCode, UiStrings> = {
  en: {
    langNativeName: 'English',
    speechLocale: 'en-IN',
    navTalk: 'Voice Help',
    navForm: 'My Form',
    navChecklist: 'Checklist',
    navSchemes: 'Schemes',
    heroTitle: 'Tell me your problem in your own words.',
    heroSubtitle:
      'Discover government welfare schemes, subsidies, and free legal aid without confusing paperwork.',
    tapToSpeak: 'Tap to Speak',
    listeningNow: 'Listening… speak clearly',
    tapToStop: 'Tap to Stop',
    transcribingAudio: 'Understanding your voice…',
    speakPromptHint: 'Speak in English, বাংলা, हिन्दी, தமிழ், or Hinglish',
    orChooseSituation: 'Or tap a common situation to begin',
    typePlaceholder: 'Type your question or tap the mic…',
    sendLabel: 'Send',
    scanIdLabel: 'Scan ID / Document',
    scanningDocLabel: 'Reading document…',
    newConversation: 'Start New',
    autoReadLabel: 'Auto-read',
    listenAnswer: 'Listen to Answer',
    pauseAudio: 'Pause',
    loadingVoice: 'Preparing voice…',
    speedLabel: 'Speed',
    officialSourceLabel: 'Official Circular',
    documentDateLabel: 'Dated',
    eligibilityLabel: 'Eligibility',
    statusEligible: 'Likely Eligible',
    statusNeedsInfo: 'Needs 1–2 Details',
    statusNotEligible: 'Not Eligible',
    whatYouGet: 'What you get',
    whereToGo: 'Where to go',
    documentsNeeded: 'Documents needed',
    urgentHelpTitle: 'Urgent Free Legal Aid & Safety Helplines',
    urgentHelpSubtitle:
      'You are entitled to free legal protection under NALSA Section 12. No fees or bribes required.',
    callNow: 'Call',
    antiBribeDefault:
      'Official government welfare applications and DLSA legal aid are free. Never pay bribes or share bank OTPs or PINs.',
    ocrPromptCta: 'Upload Aadhaar, Voter ID, Ration Card, or Khatian to auto-fill your form',
    ocrCardTitle: 'Application Preview Card',
    ocrCardEmpty:
      'Upload a clear photo of your Aadhaar, Voter ID, Ration Card, or Land Record (Khatian) to auto-fill your draft government application form.',
    ocrUploadButton: 'Upload / Capture Document',
    ocrTakePhotoHint: 'Supports JPG, PNG, WebP · Auto-masks ID numbers for privacy',
    ocrVerifiedFields: 'Review & edit before downloading PDF',
    ocrMissingFieldTag: 'Needs input',
    downloadFilledPdf: 'Download Filled Form (PDF)',
    checklistTitle: 'Offline-Ready Visit Checklist',
    checklistSubtitle: 'Tick documents you already have and save or share via WhatsApp.',
    checklistEmpty:
      'Ask HaqDar about your situation or choose a scheme from the library to build your document checklist.',
    nearestOfficeLabel: 'Nearest Government Office',
    districtPlaceholder: 'Add your Block / District name (optional)',
    shareWhatsApp: 'Share on WhatsApp',
    copySummary: 'Copy Summary',
    copiedLabel: 'Copied',
    downloadChecklistPdf: 'Save Checklist (PDF)',
    readyCountLabel: 'documents ready',
    schemesLibraryTitle: 'Official Schemes & Legal Aid Circulars',
    schemesLibrarySubtitle:
      'Verified central and state welfare circulars indexed in HaqDar knowledge base.',
    searchSchemesPlaceholder: 'Search by scheme, benefit, or keyword…',
    filterAll: 'All',
    filterCrop: 'Crop & Farmers',
    filterMedical: 'Medical Aid',
    filterPension: 'Pension & Women',
    filterHousing: 'Housing & Education',
    filterLegal: 'Legal & Jobs',
    frontSchemesTitle: 'Popular Government Schemes & Rights',
    frontSchemesSubtitle:
      'Tap any scheme to check your eligibility in your own language or open its document checklist.',
    viewAllSchemes: 'Search all circulars',
    askAboutScheme: 'Check my eligibility',
    openChecklist: 'Use checklist',
    privacyNote: 'Never share OTPs, passwords, or bank PINs. Government forms are free.',
    scenarios: [
      {
        id: 'crop',
        image: SCENARIO_IMAGES.crop,
        title: 'Crop Loss',
        subtitle: 'Unseasonal rain, flood, or crop insurance help',
        starterPrompt:
          'Unseasonal heavy rain damaged my paddy crop this week. Can I get crop insurance compensation?',
      },
      {
        id: 'medical',
        image: SCENARIO_IMAGES.medical,
        title: 'Medical Aid',
        subtitle: 'Free hospital treatment up to ₹5 lakh',
        starterPrompt:
          'My parent needs urgent hospital surgery and we cannot afford the bill. What government medical aid can help us?',
      },
      {
        id: 'pension',
        image: SCENARIO_IMAGES.pension,
        title: 'Pension / Widow Support',
        subtitle: 'Monthly widow, elderly, or women assistance',
        starterPrompt:
          'My husband passed away recently and I have no regular income. Am I eligible for widow pension or monthly women support?',
      },
      {
        id: 'workplace',
        image: SCENARIO_IMAGES.workplace,
        title: 'Workplace Dispute',
        subtitle: 'Unpaid wages, unfair dismissal, or free lawyer',
        starterPrompt:
          'My factory contractor has not paid my wages for three months and is threatening me. How do I get free legal help?',
      },
    ],
  },
  bn: {
    langNativeName: 'বাংলা',
    speechLocale: 'bn-IN',
    navTalk: 'কথা বলুন',
    navForm: 'আবেদন ফর্ম',
    navChecklist: 'নথির তালিকা',
    navSchemes: 'প্রকল্প সমূহ',
    heroTitle: 'আপনার সমস্যার কথা নিজের ভাষায় বলুন।',
    heroSubtitle:
      'সরকারি প্রকল্প, ভাতা এবং বিনামূল্যে আইনি সহায়তা সহজ বাংলায় জানুন—কোনো জটিল কাগজপত্রের ভয় ছাড়াই।',
    tapToSpeak: 'কথা বলতে চাপুন',
    listeningNow: 'শুনছি… স্পষ্ট করে বলুন',
    tapToStop: 'থামাতে চাপুন',
    transcribingAudio: 'আপনার কথা বোঝা হচ্ছে…',
    speakPromptHint: 'বাংলা, হিন্দি, তামিল বা ইংরেজিতে বলুন',
    orChooseSituation: 'অথবা নিচের যেকোনো একটি সমস্যা বেছে নিন',
    typePlaceholder: 'আপনার প্রশ্ন লিখুন বা মাইকে চাপুন…',
    sendLabel: 'পাঠান',
    scanIdLabel: 'আইডি / নথি স্ক্যান',
    scanningDocLabel: 'নথি পড়া হচ্ছে…',
    newConversation: 'নতুন শুরু',
    autoReadLabel: 'নিজেই পড়বে',
    listenAnswer: 'উত্তরটি শুনুন',
    pauseAudio: 'বিরতি',
    loadingVoice: 'কণ্ঠস্বর তৈরি হচ্ছে…',
    speedLabel: 'গতি',
    officialSourceLabel: 'সরকারি নির্দেশিকা',
    documentDateLabel: 'তারিখ',
    eligibilityLabel: 'যোগ্যতা',
    statusEligible: 'সম্ভবত যোগ্য',
    statusNeedsInfo: 'আরও ১–২টি তথ্য দরকার',
    statusNotEligible: 'যোগ্য নন',
    whatYouGet: 'আপনি কী সুবিধা পাবেন',
    whereToGo: 'কোথায় যাবেন',
    documentsNeeded: 'কী কী নথি লাগবে',
    urgentHelpTitle: 'জরুরি বিনামূল্যে আইনি ও নিরাপত্তা হেল্পলাইন',
    urgentHelpSubtitle:
      'NALSA ধারা ১২ অনুযায়ী আপনি সম্পূর্ণ বিনামূল্যে আইনি সুরক্ষা পাওয়ার অধিকারী। কোনো ঘুষ দেবেন না।',
    callNow: 'কল করুন',
    antiBribeDefault:
      'সরকারি প্রকল্পের আবেদন ও আইনি সহায়তা সম্পূর্ণ বিনামূল্যে। কাউকে ঘুষ দেবেন না এবং কখনো OTP বা ব্যাঙ্ক পিন জানাবেন না।',
    ocrPromptCta: 'ফর্ম অটো-ফিল করতে আধার, ভোটার কার্ড, রেশন কার্ড বা খতিয়ানের ছবি তুলুন',
    ocrCardTitle: 'আবেদন ফর্মের প্রিভিউ',
    ocrCardEmpty:
      'আপনার আধার, ভোটার আইডি, রেশন কার্ড বা জমির খতিয়ানের পরিষ্কার ছবি আপলোড করলে ফর্মটি নিজে থেকেই পূরণ হয়ে যাবে।',
    ocrUploadButton: 'নথির ছবি আপলোড করুন',
    ocrTakePhotoHint: 'JPG, PNG, WebP · গোপনীয়তার জন্য আইডি নম্বর সুরক্ষিত রাখা হয়',
    ocrVerifiedFields: 'PDF ডাউনলোডের আগে তথ্য যাচাই ও সংশোধন করুন',
    ocrMissingFieldTag: 'পূরণ বাকি',
    downloadFilledPdf: 'পূরণ করা ফর্ম (PDF) ডাউনলোড',
    checklistTitle: 'অফলাইন নথির তালিকা',
    checklistSubtitle: 'যে নথিগুলো কাছে আছে তাতে টিক দিন এবং WhatsApp-এ সেভ করুন।',
    checklistEmpty:
      'আপনার সমস্যার কথা বলুন বা প্রকল্প তালিকা থেকে একটি প্রকল্প বেছে নিন।',
    nearestOfficeLabel: 'নিকটতম সরকারি অফিস',
    districtPlaceholder: 'আপনার ব্লক বা জেলার নাম লিখুন (ঐচ্ছিক)',
    shareWhatsApp: 'WhatsApp-এ শেয়ার',
    copySummary: 'তালিকা কপি করুন',
    copiedLabel: 'কপি হয়েছে',
    downloadChecklistPdf: 'তালিকা সেভ করুন (PDF)',
    readyCountLabel: 'টি নথি প্রস্তুত',
    schemesLibraryTitle: 'সরকারি প্রকল্প ও আইনি নির্দেশিকা',
    schemesLibrarySubtitle: 'হকদার তথ্যভাণ্ডারে সংরক্ষিত যাচাইকৃত সরকারি নির্দেশিকা।',
    searchSchemesPlaceholder: 'প্রকল্প বা সুবিধার নাম দিয়ে খুঁজুন…',
    filterAll: 'সব',
    filterCrop: 'কৃষি ও ফসল',
    filterMedical: 'চিকিৎসা',
    filterPension: 'ভাতা ও মহিলা',
    filterHousing: 'আবাস ও শিক্ষা',
    filterLegal: 'আইনি ও কাজ',
    frontSchemesTitle: 'জনপ্রিয় সরকারি প্রকল্প ও নাগরিক অধিকার',
    frontSchemesSubtitle:
      'নিজের ভাষায় যোগ্যতা যাচাই করতে বা নথির তালিকা দেখতে যেকোনো প্রকল্পে চাপুন।',
    viewAllSchemes: 'সব প্রকল্প খুঁজুন',
    askAboutScheme: 'যোগ্যতা যাচাই করুন',
    openChecklist: 'নথির তালিকা দেখুন',
    privacyNote: 'কখনো OTP, পাসওয়ার্ড বা ব্যাঙ্ক পিন দেবেন না। সরকারি আবেদন বিনামূল্যে।',
    scenarios: [
      {
        id: 'crop',
        image: SCENARIO_IMAGES.crop,
        title: 'ফসলের ক্ষতি',
        subtitle: 'অকাল বৃষ্টি, বন্যা বা শস্য বীমার ক্ষতিপূরণ',
        starterPrompt:
          'এই সপ্তাহের অকাল ভারী বৃষ্টিতে আমার জমির ধান নষ্ট হয়ে গেছে। আমি কি বাংলা শস্য বীমার ক্ষতিপূরণ পাব?',
      },
      {
        id: 'medical',
        image: SCENARIO_IMAGES.medical,
        title: 'চিকিৎসা সহায়তা',
        subtitle: '₹৫ লক্ষ পর্যন্ত বিনামূল্যে হাসপাতালে চিকিৎসা',
        starterPrompt:
          'আমার বাবার জরুরি অপারেশন দরকার, আমাদের চিকিৎসার খরচ দেওয়ার সামর্থ্য নেই। কোন সরকারি প্রকল্পে সাহায্য পাব?',
      },
      {
        id: 'pension',
        image: SCENARIO_IMAGES.pension,
        title: 'বিধবা ও মাসিক ভাতা',
        subtitle: 'বিধবা ভাতা, লক্ষ্মীর ভাণ্ডার বা বার্ধক্য ভাতা',
        starterPrompt:
          'আমার স্বামী মারা গেছেন এবং আমার কোনো নিয়মিত আয় নেই। আমি কি বিধবা ভাতা বা লক্ষ্মীর ভাণ্ডার পেতে পারি?',
      },
      {
        id: 'workplace',
        image: SCENARIO_IMAGES.workplace,
        title: 'কর্মক্ষেত্র ও আইনি বিবাদ',
        subtitle: 'বকেয়া মজুরি বা বিনামূল্যে সরকারি উকিল',
        starterPrompt:
          'আমার কারখানার ঠিকাদার তিন মাস ধরে বেতন দিচ্ছে না এবং হুমকি দিচ্ছে। আমি কীভাবে বিনামূল্যে আইনি সাহায্য পাব?',
      },
    ],
  },
  hi: {
    langNativeName: 'हिन्दी',
    speechLocale: 'hi-IN',
    navTalk: 'बात करें',
    navForm: 'मेरा फॉर्म',
    navChecklist: 'दस्तावेज़ सूची',
    navSchemes: 'योजनाएं',
    heroTitle: 'अपनी समस्या अपने शब्दों में बताएं।',
    heroSubtitle:
      'सरकारी कल्याण योजनाएं, सब्सिडी और मुफ्त कानूनी सहायता आसान भाषा में जानें—बिना कागज़ी उलझन के।',
    tapToSpeak: 'बोलने के लिए दबाएं',
    listeningNow: 'सुन रहे हैं… साफ़ बोलें',
    tapToStop: 'रोकने के लिए दबाएं',
    transcribingAudio: 'आपकी आवाज़ समझी जा रही है…',
    speakPromptHint: 'हिन्दी, বাংলা, தமிழ், अंग्रेजी या हिंग्लिश में बोलें',
    orChooseSituation: 'या नीचे दी गई किसी समस्या पर टैप करें',
    typePlaceholder: 'अपना सवाल लिखें या माइक दबाएं…',
    sendLabel: 'भेजें',
    scanIdLabel: 'आईडी / कागज़ स्कैन',
    scanningDocLabel: 'दस्तावेज़ पढ़ा जा रहा है…',
    newConversation: 'नई बातचीत',
    autoReadLabel: 'अपने आप सुनें',
    listenAnswer: 'जवाब सुनें',
    pauseAudio: 'रोकें',
    loadingVoice: 'आवाज़ तैयार हो रही है…',
    speedLabel: 'गति',
    officialSourceLabel: 'सरकारी परिपत्र',
    documentDateLabel: 'दिनांक',
    eligibilityLabel: 'पात्रता',
    statusEligible: 'संभवतः पात्र',
    statusNeedsInfo: '1–2 जानकारी चाहिए',
    statusNotEligible: 'पात्र नहीं',
    whatYouGet: 'आपको क्या लाभ मिलेगा',
    whereToGo: 'कहाँ जाना होगा',
    documentsNeeded: 'ज़रूरी दस्तावेज़',
    urgentHelpTitle: 'तत्काल मुफ्त कानूनी एवं सुरक्षा हेल्पलाइन',
    urgentHelpSubtitle:
      'NALSA धारा 12 के तहत आपको मुफ्त वकील और कानूनी सुरक्षा का अधिकार है। कोई रिश्वत न दें।',
    callNow: 'कॉल करें',
    antiBribeDefault:
      'सरकारी योजनाओं के आवेदन और DLSA कानूनी सहायता मुफ्त है। किसी को रिश्वत न दें और कभी OTP या बैंक पिन न बताएं।',
    ocrPromptCta: 'फॉर्म अपने आप भरने के लिए आधार, वोटर कार्ड, राशन कार्ड या खतौनी की फोटो अपलोड करें',
    ocrCardTitle: 'आवेदन फॉर्म प्रीव्यू',
    ocrCardEmpty:
      'आधार, वोटर आईडी, राशन कार्ड या ज़मीन के कागज़ (खतौनी/खतियान) की साफ़ फोटो अपलोड करें—आपका फॉर्म खुद भर जाएगा।',
    ocrUploadButton: 'दस्तावेज़ की फोटो अपलोड करें',
    ocrTakePhotoHint: 'JPG, PNG, WebP · गोपनीयता के लिए आईडी नंबर सुरक्षित रहता है',
    ocrVerifiedFields: 'PDF डाउनलोड से पहले जानकारी जांचें और सुधारें',
    ocrMissingFieldTag: 'भरना बाकी',
    downloadFilledPdf: 'भरा हुआ फॉर्म (PDF) डाउनलोड',
    checklistTitle: 'ऑफ़लाइन दस्तावेज़ चेकलिस्ट',
    checklistSubtitle: 'जो कागज़ आपके पास हैं उन पर टिक करें और WhatsApp पर सेव करें।',
    checklistEmpty:
      'अपनी समस्या बताएं या योजना सूची से कोई योजना चुनें ताकि आपकी चेकलिस्ट बन सके।',
    nearestOfficeLabel: 'नज़दीकी सरकारी कार्यालय',
    districtPlaceholder: 'अपना ब्लॉक / ज़िला लिखें (वैकल्पिक)',
    shareWhatsApp: 'WhatsApp पर भेजें',
    copySummary: 'सूची कॉपी करें',
    copiedLabel: 'कॉपी हो गया',
    downloadChecklistPdf: 'चेकलिस्ट सेव करें (PDF)',
    readyCountLabel: 'दस्तावेज़ तैयार',
    schemesLibraryTitle: 'सरकारी योजनाएं एवं कानूनी परिपत्र',
    schemesLibrarySubtitle: 'हकदार ज्ञानकोश में सत्यापित केंद्र और राज्य सरकारी परिपत्र।',
    searchSchemesPlaceholder: 'योजना या लाभ के नाम से खोजें…',
    filterAll: 'सभी',
    filterCrop: 'फसल एवं किसान',
    filterMedical: 'चिकित्सा सहायता',
    filterPension: 'पेंशन एवं महिला',
    filterHousing: 'आवास एवं शिक्षा',
    filterLegal: 'कानूनी एवं रोज़गार',
    frontSchemesTitle: 'प्रमुख सरकारी योजनाएं एवं अधिकार',
    frontSchemesSubtitle:
      'अपनी भाषा में पात्रता जांचने या दस्तावेज़ सूची खोलने के लिए किसी भी योजना पर टैप करें।',
    viewAllSchemes: 'सभी योजनाएं खोजें',
    askAboutScheme: 'पात्रता जांचें',
    openChecklist: 'चेकलिस्ट खोलें',
    privacyNote: 'कभी OTP, पासवर्ड या बैंक पिन न बताएं। सरकारी फॉर्म निशुल्क हैं।',
    scenarios: [
      {
        id: 'crop',
        image: SCENARIO_IMAGES.crop,
        title: 'फसल नुकसान',
        subtitle: 'बेमौसम बारिश, बाढ़ या फसल बीमा मुआवजा',
        starterPrompt:
          'बेमौसम भारी बारिश से मेरी धान की फसल बर्बाद हो गई है। क्या मुझे फसल बीमा का मुआवजा मिल सकता है?',
      },
      {
        id: 'medical',
        image: SCENARIO_IMAGES.medical,
        title: 'चिकित्सा सहायता',
        subtitle: '₹5 लाख तक मुफ्त अस्पताल इलाज',
        starterPrompt:
          'मेरे पिताजी को अस्पताल में ऑपरेशन की ज़रूरत है और हमारे पास पैसे नहीं हैं। किस सरकारी योजना से मुफ्त इलाज मिलेगा?',
      },
      {
        id: 'pension',
        image: SCENARIO_IMAGES.pension,
        title: 'पेंशन / विधवा सहायता',
        subtitle: 'विधवा पेंशन, वृद्धावस्था या महिला सहायता',
        starterPrompt:
          'मेरे पति का देहांत हो गया है और मेरी कोई नियमित आय नहीं है। क्या मैं विधवा पेंशन के लिए पात्र हूँ?',
      },
      {
        id: 'workplace',
        image: SCENARIO_IMAGES.workplace,
        title: 'कार्यस्थल विवाद',
        subtitle: 'बकाया वेतन या मुफ्त सरकारी वकील',
        starterPrompt:
          'मेरे ठेकेदार ने तीन महीने से मेरी मजदूरी नहीं दी है और धमकी दे रहा है। मुझे मुफ्त कानूनी मदद कैसे मिलेगी?',
      },
    ],
  },
  ta: {
    langNativeName: 'தமிழ்',
    speechLocale: 'ta-IN',
    navTalk: 'பேசுங்கள்',
    navForm: 'என் விண்ணப்பம்',
    navChecklist: 'ஆவணப் பட்டியல்',
    navSchemes: 'திட்டங்கள்',
    heroTitle: 'உங்கள் பிரச்சனையை உங்கள் சொந்த வார்த்தைகளில் சொல்லுங்கள்.',
    heroSubtitle:
      'அரசு நலத்திட்டங்கள், மானியங்கள் மற்றும் இலவச சட்ட உதவியை எளிமையான தமிழில் அறிந்துகொள்ளுங்கள்.',
    tapToSpeak: 'பேச அழுத்தவும்',
    listeningNow: 'கேட்கிறேன்… தெளிவாகப் பேசுங்கள்',
    tapToStop: 'நிறுத்த அழுத்தவும்',
    transcribingAudio: 'உங்கள் குரலைப் புரிந்துகொள்கிறேன்…',
    speakPromptHint: 'தமிழ், हिन्दी, বাংলা அல்லது ஆங்கிலத்தில் பேசுங்கள்',
    orChooseSituation: 'அல்லது கீழே உள்ள ஒரு சூழ்நிலையைத் தேர்வு செய்யவும்',
    typePlaceholder: 'உங்கள் கேள்வியை எழுதுங்கள் அல்லது மைக்கை அழுத்தவும்…',
    sendLabel: 'அனுப்பு',
    scanIdLabel: 'அட்டை / ஆவணம் ஸ்கேன்',
    scanningDocLabel: 'ஆவணம் படிக்கப்படுகிறது…',
    newConversation: 'புதிதாகத் தொடங்கு',
    autoReadLabel: 'தானாகப் படி',
    listenAnswer: 'பதிலைக் கேளுங்கள்',
    pauseAudio: 'இடைநிறுத்து',
    loadingVoice: 'குரல் தயாராகிறது…',
    speedLabel: 'வேகம்',
    officialSourceLabel: 'அரசு சுற்றறிக்கை',
    documentDateLabel: 'தேதி',
    eligibilityLabel: 'தகுதி',
    statusEligible: 'தகுதியுடையவர்',
    statusNeedsInfo: '1–2 தகவல் தேவை',
    statusNotEligible: 'தகுதியில்லை',
    whatYouGet: 'உங்களுக்குக் கிடைக்கும் உதவி',
    whereToGo: 'எங்கே செல்ல வேண்டும்',
    documentsNeeded: 'தேவையான ஆவணங்கள்',
    urgentHelpTitle: 'அவசர இலவச சட்ட உதவி & பாதுகாப்பு எண்கள்',
    urgentHelpSubtitle:
      'NALSA பிரிவு 12-ன் கீழ் உங்களுக்கு இலவச வழக்கறிஞர் மற்றும் சட்டப் பாதுகாப்பு உரிமை உள்ளது.',
    callNow: 'அழைக்கவும்',
    antiBribeDefault:
      'அரசு நலத்திட்ட விண்ணப்பங்களும் DLSA சட்ட உதவியும் இலவசம். லஞ்சம் கொடுக்காதீர்கள்; OTP அல்லது வங்கி பின் எண்ணைப் பகிராதீர்கள்.',
    ocrPromptCta: 'விண்ணப்பத்தை தானாக நிரப்ப ஆதார், வாக்காளர் அட்டை, ரேஷன் கார்டு அல்லது பட்டாவை ஸ்கேன் செய்யவும்',
    ocrCardTitle: 'விண்ணப்பப் படிவ முன்னோட்டம்',
    ocrCardEmpty:
      'உங்கள் ஆதார், வாக்காளர் அட்டை, ரேஷன் கார்டு அல்லது நில ஆவணத்தின் தெளிவான புகைப்படத்தை பதிவேற்றினால் படிவம் தானாக நிரப்பப்படும்.',
    ocrUploadButton: 'ஆவணப் புகைப்படம் பதிவேற்று',
    ocrTakePhotoHint: 'JPG, PNG, WebP · பாதுகாப்பிற்காக அடையாள எண் மறைக்கப்படும்',
    ocrVerifiedFields: 'PDF பதிவிறக்கும் முன் விவரங்களை சரிபார்க்கவும்',
    ocrMissingFieldTag: 'நிரப்ப வேண்டும்',
    downloadFilledPdf: 'நிரப்பிய படிவம் (PDF) பதிவிறக்கு',
    checklistTitle: 'ஆஃப்லைன் ஆவணப் பட்டியல்',
    checklistSubtitle: 'உங்களிடம் உள்ள ஆவணங்களை டிக் செய்து WhatsApp-இல் சேமிக்கவும்.',
    checklistEmpty:
      'உங்கள் பிரச்சனையைப் பற்றி கேளுங்கள் அல்லது திட்டப் பட்டியலில் இருந்து ஒரு திட்டத்தைத் தேர்வு செய்யவும்.',
    nearestOfficeLabel: 'அருகிலுள்ள அரசு அலுவலகம்',
    districtPlaceholder: 'உங்கள் வட்டம் / மாவட்டத்தின் பெயரை எழுதவும் (விருப்பம்)',
    shareWhatsApp: 'WhatsApp-இல் பகிர்',
    copySummary: 'பட்டியலை நகலெடு',
    copiedLabel: 'நகலெடுக்கப்பட்டது',
    downloadChecklistPdf: 'பட்டியல் சேமி (PDF)',
    readyCountLabel: 'ஆவணங்கள் தயார்',
    schemesLibraryTitle: 'அரசு திட்டங்கள் & சட்ட உதவி சுற்றறிக்கைகள்',
    schemesLibrarySubtitle: 'ஹக்தார் அறிவுத் தளத்தில் சரிபார்க்கப்பட்ட அரசு சுற்றறிக்கைகள்.',
    searchSchemesPlaceholder: 'திட்டம் அல்லது உதவியின் பெயரைத் தேடுங்கள்…',
    filterAll: 'அனைத்தும்',
    filterCrop: 'பயிர் & விவசாயி',
    filterMedical: 'மருத்துவ உதவி',
    filterPension: 'ஓய்வூதியம் & பெண்கள்',
    filterHousing: 'வீடு & கல்வி',
    filterLegal: 'சட்டம் & வேலை',
    frontSchemesTitle: 'முக்கிய அரசு திட்டங்கள் & உரிமைகள்',
    frontSchemesSubtitle:
      'உங்கள் தகுதியைச் சரிபார்க்க அல்லது ஆவணப் பட்டியலைத் திறக்க எந்தத் திட்டத்தையும் அழுத்தவும்.',
    viewAllSchemes: 'அனைத்து திட்டங்களையும் தேடு',
    askAboutScheme: 'தகுதியைச் சரிபார்',
    openChecklist: 'பட்டியலைத் திற',
    privacyNote: 'OTP, கடவுச்சொல் அல்லது வங்கி பின் எண்ணை ஒருபோதும் பகிராதீர்கள்.',
    scenarios: [
      {
        id: 'crop',
        image: SCENARIO_IMAGES.crop,
        title: 'பயிர் இழப்பு',
        subtitle: 'பருவம் தவறிய மழை, வெள்ளம் அல்லது பயிர் காப்பீடு',
        starterPrompt:
          'பருவம் தவறிய கனமழையால் என் நெற்பயிர் சேதமடைந்துள்ளது. எனக்கு பயிர் காப்பீட்டு இழப்பீடு கிடைக்குமா?',
      },
      {
        id: 'medical',
        image: SCENARIO_IMAGES.medical,
        title: 'மருத்துவ உதவி',
        subtitle: '₹5 லட்சம் வரை இலவச மருத்துவமனை சிகிச்சை',
        starterPrompt:
          'என் தந்தைக்கு அவசர அறுவை சிகிச்சை தேவை, எங்களால் செலவு செய்ய முடியவில்லை. எந்த அரசு மருத்துவத் திட்டம் உதவும்?',
      },
      {
        id: 'pension',
        image: SCENARIO_IMAGES.pension,
        title: 'ஓய்வூதியம் / விதவை உதவி',
        subtitle: 'மாதாந்திர விதவை, முதியோர் அல்லது பெண்கள் உதவித்தொகை',
        starterPrompt:
          'என் கணவர் சமீபத்தில் இறந்துவிட்டார், எனக்கு நிலையான வருமானம் இல்லை. விதவை ஓய்வூதியத்திற்கு நான் தகுதியானவளா?',
      },
      {
        id: 'workplace',
        image: SCENARIO_IMAGES.workplace,
        title: 'பணியிடப் பிரச்சனை',
        subtitle: 'நிலுவை சம்பளம் அல்லது இலவச சட்ட உதவி',
        starterPrompt:
          'என் தொழிற்சாலை ஒப்பந்ததாரர் மூன்று மாதங்களாக சம்பளம் கொடுக்காமல் மிரட்டுகிறார். இலவச சட்ட உதவி எப்படிப் பெறுவது?',
      },
    ],
  },
};
