import { useEffect, useRef, useState } from "react";
import {
  Cpu,
  Search,
  Mic,
  ScanLine,
  FileEdit,
  MapPinned,
  FileText,
  ArrowRight,
  ArrowLeft,
  X,
  UploadCloud,
  Loader2,
  RotateCcw,
  Send,
  User,
  Bot,
  ShieldCheck,
  Radio,
  Users,
  Gauge,
  HelpCircle,
  MessageCircle,
  Wheat,
  IndianRupee,
  Droplets,
  CheckCircle2,
  XCircle,
  ListChecks,
  BadgeCheck,
  ClipboardCheck,
  ChevronDown,
  Volume2,
  VolumeX,
} from "lucide-react";

/* ============================================================================
 * CONFIG
 * ==========================================================================*/

const API_BASE_URL = "http://127.0.0.1:8001";

/* ============================================================================
 * MAHARASHTRA_LOCATION_DATA — District → Taluka → Village (for the demo/
 * simulated 7/12 search flow). Covers 9 major Maharashtra districts with
 * their real talukas and representative villages. A production deployment
 * would replace this with a live lookup against the Mahabhumi/Bhulekh
 * district master data instead of this static dataset.
 * ==========================================================================*/

const MAHARASHTRA_LOCATION_DATA = [
  {
    id: "pune",
    mr: "पुणे",
    en: "Pune",
    talukas: [
      {
        id: "haveli",
        mr: "हवेली",
        en: "Haveli",
        villages: [
          { id: "waghgoli", mr: "वाघोली", en: "Waghgoli" },
          { id: "uruli", mr: "उरुळी कांचन", en: "Uruli Kanchan" },
          { id: "wagholi-phata", mr: "लोणी काळभोर", en: "Loni Kalbhor" },
        ],
      },
      {
        id: "baramati",
        mr: "बारामती",
        en: "Baramati",
        villages: [
          { id: "malegaon-bk", mr: "मळेगाव बुद्रुक", en: "Malegaon Budruk" },
          { id: "supe", mr: "सुपे", en: "Supe" },
        ],
      },
      {
        id: "maval",
        mr: "मावळ",
        en: "Maval",
        villages: [
          { id: "vadgaon", mr: "वडगाव मावळ", en: "Vadgaon Maval" },
          { id: "kamshet", mr: "कामशेत", en: "Kamshet" },
        ],
      },
      {
        id: "shirur",
        mr: "शिरूर",
        en: "Shirur",
        villages: [
          { id: "shikrapur", mr: "शिक्रापूर", en: "Shikrapur" },
          { id: "ranjangaon", mr: "रांजणगाव", en: "Ranjangaon" },
        ],
      },
      {
        id: "khed",
        mr: "खेड",
        en: "Khed",
        villages: [
          { id: "rajgurunagar", mr: "राजगुरुनगर", en: "Rajgurunagar" },
          { id: "chakan", mr: "चाकण", en: "Chakan" },
        ],
      },
      {
        id: "junnar",
        mr: "जुन्नर",
        en: "Junnar",
        villages: [
          { id: "junnar-town", mr: "जुन्नर", en: "Junnar" },
          { id: "narayangaon", mr: "नारायणगाव", en: "Narayangaon" },
        ],
      },
    ],
  },
  {
    id: "nashik",
    mr: "नाशिक",
    en: "Nashik",
    talukas: [
      {
        id: "nashik-taluka",
        mr: "नाशिक",
        en: "Nashik",
        villages: [
          { id: "pimpalgaon", mr: "पिंपळगाव", en: "Pimpalgaon" },
          { id: "devlali", mr: "देवळाली", en: "Devlali" },
        ],
      },
      {
        id: "niphad",
        mr: "निफाड",
        en: "Niphad",
        villages: [
          { id: "lasalgaon", mr: "लासलगाव", en: "Lasalgaon" },
          { id: "niphad-town", mr: "निफाड", en: "Niphad" },
        ],
      },
      {
        id: "sinnar",
        mr: "सिन्नर",
        en: "Sinnar",
        villages: [{ id: "sinnar-village", mr: "सिन्नर गाव", en: "Sinnar Village" }],
      },
      {
        id: "yeola",
        mr: "येवला",
        en: "Yeola",
        villages: [{ id: "yeola-town", mr: "येवला", en: "Yeola" }],
      },
      {
        id: "malegaon",
        mr: "मालेगाव",
        en: "Malegaon",
        villages: [{ id: "malegaon-town", mr: "मालेगाव", en: "Malegaon" }],
      },
      {
        id: "dindori",
        mr: "दिंडोरी",
        en: "Dindori",
        villages: [{ id: "dindori-town", mr: "दिंडोरी", en: "Dindori" }],
      },
    ],
  },
  {
    id: "nagpur",
    mr: "नागपूर",
    en: "Nagpur",
    talukas: [
      {
        id: "nagpur-rural",
        mr: "नागपूर ग्रामीण",
        en: "Nagpur Rural",
        villages: [
          { id: "wadi", mr: "वाडी", en: "Wadi" },
          { id: "hingna", mr: "हिंगणा", en: "Hingna" },
        ],
      },
      {
        id: "kamptee",
        mr: "कामठी",
        en: "Kamptee",
        villages: [{ id: "kamptee-town", mr: "कामठी", en: "Kamptee" }],
      },
      {
        id: "savner",
        mr: "सावनेर",
        en: "Savner",
        villages: [{ id: "savner-town", mr: "सावनेर", en: "Savner" }],
      },
      {
        id: "ramtek",
        mr: "रामटेक",
        en: "Ramtek",
        villages: [{ id: "ramtek-town", mr: "रामटेक", en: "Ramtek" }],
      },
    ],
  },
  {
    id: "chhatrapati-sambhajinagar",
    mr: "छत्रपती संभाजीनगर",
    en: "Chhatrapati Sambhajinagar",
    talukas: [
      {
        id: "aurangabad-taluka",
        mr: "औरंगाबाद",
        en: "Aurangabad",
        villages: [
          { id: "paithan-road", mr: "करमाड", en: "Karmad" },
          { id: "waluj", mr: "वाळूज", en: "Waluj" },
        ],
      },
      {
        id: "paithan",
        mr: "पैठण",
        en: "Paithan",
        villages: [{ id: "paithan-town", mr: "पैठण", en: "Paithan" }],
      },
      {
        id: "gangapur",
        mr: "गंगापूर",
        en: "Gangapur",
        villages: [{ id: "gangapur-town", mr: "गंगापूर", en: "Gangapur" }],
      },
      {
        id: "vaijapur",
        mr: "वैजापूर",
        en: "Vaijapur",
        villages: [{ id: "vaijapur-town", mr: "वैजापूर", en: "Vaijapur" }],
      },
      {
        id: "kannad",
        mr: "कन्नड",
        en: "Kannad",
        villages: [{ id: "kannad-town", mr: "कन्नड", en: "Kannad" }],
      },
    ],
  },
  {
    id: "thane",
    mr: "ठाणे",
    en: "Thane",
    talukas: [
      {
        id: "thane-taluka",
        mr: "ठाणे",
        en: "Thane",
        villages: [{ id: "ghodbunder", mr: "घोडबंदर", en: "Ghodbunder" }],
      },
      {
        id: "kalyan",
        mr: "कल्याण",
        en: "Kalyan",
        villages: [{ id: "kalyan-town", mr: "कल्याण", en: "Kalyan" }],
      },
      {
        id: "bhiwandi",
        mr: "भिवंडी",
        en: "Bhiwandi",
        villages: [{ id: "bhiwandi-town", mr: "भिवंडी", en: "Bhiwandi" }],
      },
      {
        id: "murbad",
        mr: "मुरबाड",
        en: "Murbad",
        villages: [{ id: "murbad-town", mr: "मुरबाड", en: "Murbad" }],
      },
      {
        id: "shahapur",
        mr: "शहापूर",
        en: "Shahapur",
        villages: [{ id: "shahapur-town", mr: "शहापूर", en: "Shahapur" }],
      },
    ],
  },
  {
    id: "kolhapur",
    mr: "कोल्हापूर",
    en: "Kolhapur",
    talukas: [
      {
        id: "karvir",
        mr: "करवीर",
        en: "Karvir",
        villages: [{ id: "uchgaon", mr: "उचगाव", en: "Uchgaon" }],
      },
      {
        id: "panhala",
        mr: "पन्हाळा",
        en: "Panhala",
        villages: [{ id: "panhala-town", mr: "पन्हाळा", en: "Panhala" }],
      },
      {
        id: "hatkanangale",
        mr: "हातकणंगले",
        en: "Hatkanangale",
        villages: [{ id: "ichalkaranji", mr: "इचलकरंजी", en: "Ichalkaranji" }],
      },
      {
        id: "gadhinglaj",
        mr: "गडहिंग्लज",
        en: "Gadhinglaj",
        villages: [{ id: "gadhinglaj-town", mr: "गडहिंग्लज", en: "Gadhinglaj" }],
      },
    ],
  },
  {
    id: "solapur",
    mr: "सोलापूर",
    en: "Solapur",
    talukas: [
      {
        id: "north-solapur",
        mr: "उत्तर सोलापूर",
        en: "North Solapur",
        villages: [{ id: "hotgi", mr: "होटगी", en: "Hotgi" }],
      },
      {
        id: "south-solapur",
        mr: "दक्षिण सोलापूर",
        en: "South Solapur",
        villages: [{ id: "kumbhari", mr: "कुंभारी", en: "Kumbhari" }],
      },
      {
        id: "pandharpur",
        mr: "पंढरपूर",
        en: "Pandharpur",
        villages: [{ id: "pandharpur-town", mr: "पंढरपूर", en: "Pandharpur" }],
      },
      {
        id: "barshi",
        mr: "बार्शी",
        en: "Barshi",
        villages: [{ id: "barshi-town", mr: "बार्शी", en: "Barshi" }],
      },
      {
        id: "akkalkot",
        mr: "अक्कलकोट",
        en: "Akkalkot",
        villages: [{ id: "akkalkot-town", mr: "अक्कलकोट", en: "Akkalkot" }],
      },
    ],
  },
  {
    id: "ahilyanagar",
    mr: "अहिल्यानगर",
    en: "Ahilyanagar",
    talukas: [
      {
        id: "nagar-taluka",
        mr: "नगर",
        en: "Nagar",
        villages: [{ id: "nagar-town", mr: "अहमदनगर", en: "Ahmednagar" }],
      },
      {
        id: "shrirampur",
        mr: "श्रीरामपूर",
        en: "Shrirampur",
        villages: [{ id: "shrirampur-town", mr: "श्रीरामपूर", en: "Shrirampur" }],
      },
      {
        id: "kopargaon",
        mr: "कोपरगाव",
        en: "Kopargaon",
        villages: [{ id: "kopargaon-town", mr: "कोपरगाव", en: "Kopargaon" }],
      },
      {
        id: "sangamner",
        mr: "संगमनेर",
        en: "Sangamner",
        villages: [{ id: "sangamner-town", mr: "संगमनेर", en: "Sangamner" }],
      },
      {
        id: "rahuri",
        mr: "राहुरी",
        en: "Rahuri",
        villages: [{ id: "rahuri-town", mr: "राहुरी", en: "Rahuri" }],
      },
    ],
  },
  {
    id: "satara",
    mr: "सातारा",
    en: "Satara",
    talukas: [
      {
        id: "satara-taluka",
        mr: "सातारा",
        en: "Satara",
        villages: [{ id: "kaas", mr: "कास", en: "Kaas" }],
      },
      {
        id: "karad",
        mr: "कराड",
        en: "Karad",
        villages: [{ id: "karad-town", mr: "कराड", en: "Karad" }],
      },
      {
        id: "wai",
        mr: "वाई",
        en: "Wai",
        villages: [{ id: "wai-town", mr: "वाई", en: "Wai" }],
      },
      {
        id: "phaltan",
        mr: "फलटण",
        en: "Phaltan",
        villages: [{ id: "phaltan-town", mr: "फलटण", en: "Phaltan" }],
      },
      {
        id: "patan",
        mr: "पाटण",
        en: "Patan",
        villages: [{ id: "patan-town", mr: "पाटण", en: "Patan" }],
      },
    ],
  },
];

/* ============================================================================
 * TRANSLATIONS — Marathi (default) <-> English toggle only, per spec
 * ==========================================================================*/

const translations = {
  mr: {
    langToggleLabel: "भाषा",
    brandTagline: "महाराष्ट्र शासन — डिजिटल भूमी व शेतकरी सेवा केंद्र",
    navHelp: "मदत / Help",
    statusOnline: "सेवा सुरू आहे",
    statusOffline: "सेवा बंद आहे",
    statusChecking: "तपासत आहे…",
    badge: "✨ महाराष्ट्र शासन मान्यताप्राप्त डिजिटल सेवा",
    heroTitle: "महाराष्ट्रातील शेतकरी व नागरिकांसाठी डिजिटल सेवा केंद्र",
    heroSubtitle: "जमीन नोंदी, दस्तऐवज पडताळणी आणि शासकीय योजना — सर्व एकाच ठिकाणी.",
    heroSearchPlaceholder: 'उदा. "सात-बारा उतारा म्हणजे काय?" असे विचारा किंवा माईकवर बोला…',
    listening: "ऐकत आहे…",
    cardsTitle: "मुख्य सेवा",
    cardsSubtitle: "खालील सेवेवर स्पर्श करून सविस्तर माहिती व साधने पहा",
    card1Title: "७/१२ व ८-अ उतारा",
    card1Sub: "7/12 & 8A Extract",
    card1Desc: "मालकी हक्क, पीक नोंदी व डिजिटल स्वाक्षरी तपासा.",
    card2Title: "ई-फेरफार व नोंदणी",
    card2Sub: "E-Ferfar & Mutation",
    card2Desc: "वारसा व मालकी हस्तांतरण नोंदी ऑनलाइन अद्ययावत करा.",
    card3Title: "भू-नकाशा",
    card3Sub: "Bhu-Naksha / Cadastral Map",
    card3Desc: "तुमच्या जमिनीच्या सीमा व सर्वे नकाशा पहा.",
    card4Title: "दस्तऐवज OCR स्कॅनर",
    card4Sub: "Document Scanner",
    card4Desc: "कागदी कागदपत्र स्कॅन करून मजकूर मिळवा.",
    cardExplore: "सविस्तर पहा",
    close: "बंद करा",
    extractModalTitle: "७/१२ व ८-अ उतारा शोध",
    stepOf: "पायरी",
    step1Title: "स्थान निवडा",
    districtLabel: "जिल्हा",
    talukaLabel: "तालुका",
    villageLabel: "गाव",
    surveyLabel: "सर्वे / गट क्रमांक",
    surveyPlaceholder: "उदा. 142/3A",
    selectPlaceholder: "निवडा…",
    viewExtractButton: "उतारा पहा",
    backButton: "मागे",
    extractRecordTitle: "अधिकृत ७/१२ डिजिटल उतारा",
    extractSeal: "अस्सल डिजिटल नोंद",
    extractOwner: "जमीन मालकाचे नाव",
    extractArea: "एकूण क्षेत्रफळ",
    extractSurveyNo: "सर्वे / गट क्रमांक",
    extractDistrict: "जिल्हा",
    extractTaluka: "तालुका",
    extractVillage: "गाव",
    extractCrop: "पीक तपशील",
    extractRights: "इतर हक्क",
    extractRightsValue: "कोणतीही नोंद नाही",
    newSearchButton: "नवीन शोध",
    m2Title: "ई-फेरफार व नोंदणी — प्रक्रिया",
    m2Points: [
      "पायरी १: दस्त नोंदणी झाल्यावर (खरेदी, वारस, बक्षीसपत्र इ.) दुय्यम निबंधक कार्यालयाकडून माहिती स्वयंचलित तलाठ्याकडे जाते.",
      "पायरी २: तलाठी 'फेरफार नोंदवही' मध्ये नवीन नोंद तयार करतो — याला 'फेरफार क्रमांक' मिळतो.",
      "पायरी ३: संबंधित हितसंबंधितांना नोटीस दिली जाते; हरकत नसल्यास मंडळ अधिकारी नोंद प्रमाणित करतात.",
      "पायरी ४: प्रमाणित झाल्यावर ७/१२ उताऱ्यावर मालकी आपोआप अद्ययावत होते.",
    ],
    m2Note: "अधिकृत पोर्टल: mahabhumi.gov.in / aaplesarkar.mahaonline.gov.in",
    m3Title: "भू-नकाशा — सविस्तर माहिती",
    m3Points: [
      "सर्वे नंबर टाकून तुमच्या प्लॉटची अचूक सीमारेषा नकाशावर पाहता येते.",
      "शेजारील सर्वे नंबर, रस्ते व नैसर्गिक सीमा नकाशावर स्पष्ट दिसतात.",
      "मोजणी नकाशा डाउनलोड करून मुद्रित प्रत अधिकृत कामांसाठी वापरता येते.",
      "जमीन वाद किंवा सीमा तपासणीसाठी हा नकाशा प्राथमिक पुरावा मानला जातो.",
    ],
    m3SearchLabel: "सर्वे किंवा गट क्रमांक टाका",
    searchButton: "शोधा",
    ocrModalTitle: "कागदपत्र स्कॅन करा",
    ocrIntro: "कोणताही स्कॅन केलेला किंवा फोटो काढलेला ७/१२ दस्तऐवज अपलोड करा.",
    ocrDropText: "येथे फाईल टाका",
    ocrDropSubtext: "किंवा फाईल निवडण्यासाठी दाबा",
    ocrBrowse: "फाईल निवडा",
    ocrScanning: "कागदपत्र स्कॅन होत आहे…",
    ocrResultTitle: "मिळालेली माहिती",
    ocrRetry: "दुसरी फाईल वापरा",
    ocrFieldOwner: "जमीन मालकाचे नाव",
    ocrFieldSurvey: "सर्वे क्रमांक",
    ocrFieldArea: "एकूण क्षेत्रफळ",
    ocrFieldMutation: "फेरफार क्रमांक",
    chatTitle: "डिजिटल भूमी सहाय्यक",
    chatSubtitle: "अधिकृत नोंदींवर आधारित उत्तरे",
    chatPlaceholder: "येथे तुमचा प्रश्न लिहा…",
    chatQuickPrompts: [
      "📜 ७/१२ उतारा कसा पाहावा?",
      "📑 ८-अ उतारा म्हणजे काय?",
      "🔄 ई-फेरफार प्रक्रिया कशी होते?",
      "🌾 नमो शेतकरी योजना माहिती",
    ],
    schemesTitle: "शेतकरी कल्याण योजना",
    schemesSubtitle: "महाराष्ट्र व केंद्र शासनाच्या प्रमुख शेतकरी योजना",
    scheme1Title: "नमो शेतकरी महासन्मान निधी योजना",
    scheme1Desc: "पात्र शेतकरी कुटुंबांना दरवर्षी ₹6,000 (राज्य शासनाकडून) थेट बँक खात्यात जमा.",
    scheme1Tag: "₹6,000 / वर्ष",
    scheme2Title: "पीएम किसान सन्मान निधी",
    scheme2Desc: "केंद्र शासनाकडून पात्र शेतकऱ्यांना दरवर्षी ₹6,000, तीन हप्त्यांमध्ये DBT.",
    scheme2Tag: "₹6,000 / वर्ष",
    scheme3Title: "१ रुपयात पीक विमा योजना",
    scheme3Desc: "फक्त ₹1 भरून पिकाचा विमा उतरवा — नैसर्गिक आपत्तीपासून संरक्षण.",
    scheme3Tag: "फक्त ₹1",
    scheme4Title: "सौर कृषी पंप योजना",
    scheme4Desc: "सौरऊर्जेवर चालणाऱ्या कृषी पंपासाठी शासकीय अनुदान योजना.",
    scheme4Tag: "अनुदान योजना",
    schemeLearnMore: "अधिक माहिती",
    quizButtonLabel: "पात्रता तपासणी सुरू करा",
    quizModalTitle: "पात्रता तपासणी",
    quizQ1: "तुमच्या जमिनीचे क्षेत्रफळ किती आहे?",
    quizQ1OptA: "२ हेक्टरपेक्षा कमी",
    quizQ1OptB: "२ हेक्टरपेक्षा जास्त",
    quizQ2: "तुमच्याकडे पाण्याचा स्रोत (विहीर/बोअरवेल) उपलब्ध आहे का?",
    quizQ3: "तुम्ही सध्या पीएम किसान योजनेचा लाभ घेत आहात का?",
    quizOptYes: "होय",
    quizOptNo: "नाही",
    quizCheckButton: "पात्रता तपासा",
    quizResultTitle: "तुमचे पात्रता निकाल",
    eligible: "पात्र",
    notEligible: "अपात्र",
    quizRetry: "पुन्हा तपासा",
    guideTitle: "नागरिकांसाठी सोप्या पायऱ्या",
    guideSubtitle: "७/१२ उतारा कसा वाचावा व डिजिटल स्वाक्षरी कशी तपासावी",
    guideStep1Title: "उतारा डाउनलोड करा",
    guideStep1Desc: "'भू-नकाशा' किंवा 'महाभूमी' पोर्टलवरून सर्वे क्रमांक टाकून अधिकृत PDF उतारा मिळवा.",
    guideStep2Title: "मालकी रकाना तपासा",
    guideStep2Desc: "उताऱ्याच्या वरील भागात मालकाचे नाव, खाते क्रमांक व क्षेत्रफळ बरोबर आहे का पहा.",
    guideStep3Title: "इतर हक्क रकाना वाचा",
    guideStep3Desc: "कर्ज, बोजा किंवा कुळ हक्क नोंदवलेला असल्यास तो 'इतर हक्क' रकान्यात दिसतो.",
    guideStep4Title: "डिजिटल स्वाक्षरी पडताळा",
    guideStep4Desc: "उताऱ्याच्या तळाशी असलेला QR कोड स्कॅन करून अधिकृत नोंदीशी जुळतो का ते तपासा.",
    footerTrust1: "महाराष्ट्र शासन मान्यताप्राप्त",
    footerTrust2: "डेटा सुरक्षा अनुपालन",
    footerTrust3: "पूर्णपणे ऑफलाइन कार्यक्षम",
    statUsers: "नागरिकांना मदत",
    statAccuracy: "अचूकता",
    statLanguages: "भाषा समर्थन",
    footerLine1: "जिल्हा महसूल विभाग, महाराष्ट्र शासन यांच्या सहकार्याने",
    footerLine2: "© 2026 भूमी ग्रिड — जिल्हा प्रशासन डिजिटल उपक्रम",
  },
  en: {
    langToggleLabel: "Language",
    brandTagline: "Government of Maharashtra — Digital Land & Farmer Service Centre",
    navHelp: "मदत / Help",
    statusOnline: "Service Online",
    statusOffline: "Service Offline",
    statusChecking: "Checking…",
    badge: "✨ Recognized Digital Service by Govt. of Maharashtra",
    heroTitle: "A digital service centre for Maharashtra's farmers and citizens",
    heroSubtitle: "Land records, document verification, and government schemes — all in one place.",
    heroSearchPlaceholder: 'Ask e.g. "What is a 7/12 extract?" or use the mic…',
    listening: "Listening…",
    cardsTitle: "Core Services",
    cardsSubtitle: "Tap a service below for detailed information and tools",
    card1Title: "7/12 & 8A Extract",
    card1Sub: "७/१२ व ८-अ उतारा",
    card1Desc: "Check ownership rights, crop records, and digital signatures.",
    card2Title: "E-Ferfar & Mutation",
    card2Sub: "ई-फेरफार व नोंदणी",
    card2Desc: "Update inheritance and ownership transfer records online.",
    card3Title: "Bhu-Naksha",
    card3Sub: "भू-नकाशा / Cadastral Map",
    card3Desc: "View your plot boundaries and survey map.",
    card4Title: "Document OCR Scanner",
    card4Sub: "दस्तऐवज स्कॅनर",
    card4Desc: "Scan a paper document to extract its text.",
    cardExplore: "Explore Details",
    close: "Close",
    extractModalTitle: "7/12 & 8A Extract Search",
    stepOf: "Step",
    step1Title: "Select Location",
    districtLabel: "District",
    talukaLabel: "Taluka",
    villageLabel: "Village",
    surveyLabel: "Survey / Gat Number",
    surveyPlaceholder: "e.g. 142/3A",
    selectPlaceholder: "Select…",
    viewExtractButton: "View Extract",
    backButton: "Back",
    extractRecordTitle: "Official 7/12 Digital Extract",
    extractSeal: "Authentic Digital Record",
    extractOwner: "Landowner Name",
    extractArea: "Total Area",
    extractSurveyNo: "Survey / Gat Number",
    extractDistrict: "District",
    extractTaluka: "Taluka",
    extractVillage: "Village",
    extractCrop: "Crop Details",
    extractRights: "Other Rights",
    extractRightsValue: "No entries recorded",
    newSearchButton: "New Search",
    m2Title: "E-Ferfar & Mutation — Process",
    m2Points: [
      "Step 1: After a deed is registered (sale, inheritance, gift, etc.), details are auto-forwarded from the Sub-Registrar's office to the Talathi.",
      "Step 2: The Talathi creates a new entry in the 'Mutation Register' — assigned a 'Ferfar number'.",
      "Step 3: Concerned parties are notified; if there is no objection, the Circle Officer certifies the entry.",
      "Step 4: Once certified, ownership on the 7/12 extract updates automatically.",
    ],
    m2Note: "Official portal: mahabhumi.gov.in / aaplesarkar.mahaonline.gov.in",
    m3Title: "Bhu-Naksha — Detailed Information",
    m3Points: [
      "Enter a survey number to view your plot's exact boundary on the map.",
      "Adjacent survey numbers, roads, and natural boundaries are clearly shown.",
      "Download the measurement map — the printed copy can be used for official work.",
      "This map is treated as primary evidence for land disputes or boundary verification.",
    ],
    m3SearchLabel: "Enter survey or Gat number",
    searchButton: "Search",
    ocrModalTitle: "Scan a Document",
    ocrIntro: "Upload any scanned or photographed 7/12 document.",
    ocrDropText: "Drop the file here",
    ocrDropSubtext: "or tap to choose a file",
    ocrBrowse: "Choose File",
    ocrScanning: "Scanning document…",
    ocrResultTitle: "Extracted Information",
    ocrRetry: "Try Another File",
    ocrFieldOwner: "Landowner Name",
    ocrFieldSurvey: "Survey Number",
    ocrFieldArea: "Total Area",
    ocrFieldMutation: "Mutation Number",
    chatTitle: "Digital Land Assistant",
    chatSubtitle: "Answers grounded in official records",
    chatPlaceholder: "Type your question here…",
    chatQuickPrompts: [
      "📜 ७/१२ उतारा कसा पाहावा?",
      "📑 ८-अ उतारा म्हणजे काय?",
      "🔄 ई-फेरफार प्रक्रिया कशी होते?",
      "🌾 नमो शेतकरी योजना माहिती",
    ],
    schemesTitle: "Farmer Welfare Schemes",
    schemesSubtitle: "Key farmer schemes from the Maharashtra and Central Governments",
    scheme1Title: "Namo Shetkari Mahasanman Nidhi",
    scheme1Desc: "Eligible farmer families receive ₹6,000/year (from the State Govt.) directly to their bank account.",
    scheme1Tag: "₹6,000 / year",
    scheme2Title: "PM-Kisan Samman Nidhi",
    scheme2Desc: "Central Govt. DBT of ₹6,000/year to eligible farmers, in three installments.",
    scheme2Tag: "₹6,000 / year",
    scheme3Title: "₹1 Crop Insurance Scheme",
    scheme3Desc: "Insure your crop for just ₹1 — protection against loss from natural disasters.",
    scheme3Tag: "Just ₹1",
    scheme4Title: "Solar Farm Pump Scheme",
    scheme4Desc: "Government subsidy for solar-powered agricultural pumps.",
    scheme4Tag: "Subsidy Scheme",
    schemeLearnMore: "Learn More",
    quizButtonLabel: "Start Eligibility Check",
    quizModalTitle: "Eligibility Check",
    quizQ1: "What is your land holding size?",
    quizQ1OptA: "Less than 2 Hectares",
    quizQ1OptB: "More than 2 Hectares",
    quizQ2: "Do you have a water source (well/borewell) available?",
    quizQ3: "Are you currently receiving PM-Kisan benefits?",
    quizOptYes: "Yes",
    quizOptNo: "No",
    quizCheckButton: "Check Eligibility",
    quizResultTitle: "Your Eligibility Results",
    eligible: "Eligible",
    notEligible: "Not Eligible",
    quizRetry: "Check Again",
    guideTitle: "Simple Steps for Citizens",
    guideSubtitle: "How to read a 7/12 extract and verify its digital signature",
    guideStep1Title: "Download the Extract",
    guideStep1Desc: "Get the official PDF extract by entering your survey number on the 'Bhu-Naksha' or 'Mahabhumi' portal.",
    guideStep2Title: "Check the Ownership Column",
    guideStep2Desc: "Verify the owner's name, account number, and area in the top section of the extract.",
    guideStep3Title: "Read the 'Other Rights' Column",
    guideStep3Desc: "Any loan, encumbrance, or tenancy right appears in the 'Other Rights' column.",
    guideStep4Title: "Verify the Digital Signature",
    guideStep4Desc: "Scan the QR code at the bottom of the extract to confirm it matches the official record.",
    footerTrust1: "Recognized by Govt. of Maharashtra",
    footerTrust2: "Data Privacy Compliant",
    footerTrust3: "Fully Offline-Capable",
    statUsers: "Citizens Helped",
    statAccuracy: "Accuracy",
    statLanguages: "Languages Supported",
    footerLine1: "In partnership with the District Revenue Department, Government of Maharashtra",
    footerLine2: "© 2026 Bhumi Grid — A District Administration Digital Initiative",
  },
};

/* ============================================================================
 * BACKEND HELPERS — plain fetch (health check + AI chat only; the 7/12
 * search and OCR flows are simulated per this iteration's spec)
 * ==========================================================================*/

async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(`${API_BASE_URL}/`, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

async function sendChatMessage(message, languageCode) {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Sent with multiple common key names (prompt/message/query) so this
    // stays compatible regardless of which field name the backend reads —
    // our FastAPI ChatRequest model reads `message` and silently ignores
    // the rest (Pydantic's default behavior for unrecognized fields).
    body: JSON.stringify({ prompt: message, message, query: message, language: languageCode }),
  });

  // Read the full response body as text first — the backend currently
  // streams plain text (not JSON), so calling response.json() directly
  // here would always throw, even on a fully successful request.
  const rawText = await response.text();

  if (!response.ok) {
    // Surface the backend's actual error body instead of masking it with
    // a generic message — this is what should show up in the chat bubble
    // and the console when something really is wrong.
    throw new Error(`[HTTP ${response.status}] ${rawText || response.statusText}`);
  }

  // Support both response shapes: a JSON object with `reply` / `response`
  // / `answer`, OR plain streamed text (today's backend behavior). Try
  // JSON first; fall back to treating the raw body as the answer itself.
  try {
    const data = JSON.parse(rawText);
    return { answer: data.reply ?? data.response ?? data.answer ?? rawText };
  } catch {
    return { answer: rawText };
  }
}

/* ============================================================================
 * WEB SPEECH API HELPER
 * ==========================================================================*/

function startSpeechRecognition(langCode, onResult, onEnd) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return false;

  const recognition = new SpeechRecognition();
  recognition.lang = langCode === "en" ? "en-IN" : "mr-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript ?? "";
    onResult(transcript);
  };
  recognition.onerror = () => onEnd();
  recognition.onend = () => onEnd();
  recognition.start();
  return true;
}

/**
 * Speaks the given text aloud using the browser's native SpeechSynthesis
 * API (100% offline — no cloud TTS service involved). Marathi is spoken
 * with the `mr-IN` voice where the OS/browser provides one; falls back to
 * the browser's default voice selection otherwise.
 *
 * @param {string} text - The text to speak.
 * @param {string} langCode - "mr" or "en"; mapped to a BCP-47 tag.
 * @param {() => void} onEnd - Called when speech finishes or is cancelled.
 * @returns {boolean} true if speech synthesis was started.
 */
function speakText(text, langCode, onEnd) {
  if (!window.speechSynthesis) return false;
  window.speechSynthesis.cancel(); // stop any speech already in progress
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCode === "en" ? "en-IN" : "mr-IN";
  utterance.rate = 0.95;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.speak(utterance);
  return true;
}

/** Immediately stops any in-progress speech synthesis. */
function stopSpeaking() {
  window.speechSynthesis?.cancel();
}

/* ============================================================================
 * SHARED PRIMITIVES
 * ==========================================================================*/

function PillTag({ color, children }) {
  const styles = {
    orange: "bg-orange-50 text-orange-700 ring-orange-200",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    violet: "bg-violet-50 text-violet-700 ring-violet-200",
  }[color];
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${styles}`}>
      {children}
    </span>
  );
}

function ConnectionStatus({ t }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      const healthy = await checkBackendHealth();
      if (!cancelled) setStatus(healthy ? "online" : "offline");
    }
    poll();
    const id = setInterval(poll, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const config = {
    checking: { label: t.statusChecking, dot: "bg-slate-400" },
    online: { label: t.statusOnline, dot: "bg-emerald-500" },
    offline: { label: t.statusOffline, dot: "bg-orange-500" },
  }[status];

  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 px-3 py-1.5 backdrop-blur-md">
      <span className="relative flex h-2.5 w-2.5">
        {status === "online" && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        )}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${config.dot}`} />
      </span>
      <span className="hidden text-sm font-medium text-slate-600 sm:inline">{config.label}</span>
    </div>
  );
}

/* ============================================================================
 * HEADER — Marathi <-> English toggle only
 * ==========================================================================*/

function Header({ t, lang, onLanguageChange, onHelpClick }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 via-violet-400 to-sky-400 text-white shadow-sm">
            <Cpu className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-xl font-extrabold tracking-tight text-slate-900">BHUMIGRID</p>
            <p className="text-xs text-slate-500 lang-devanagari">{t.brandTagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/70 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => onLanguageChange("mr")}
            className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-bold transition-colors lang-devanagari ${
              lang === "mr" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            मराठी
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange("en")}
            className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
              lang === "en" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            English
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <ConnectionStatus t={t} />
          <button
            type="button"
            onClick={onHelpClick}
            className="hidden min-h-[44px] items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 via-violet-500 to-sky-500 px-5 py-2 text-sm font-bold text-white shadow-sm transition-transform hover:scale-105 sm:inline-flex"
          >
            <HelpCircle className="h-4 w-4" />
            {t.navHelp}
          </button>
        </div>
      </div>
    </header>
  );
}

/* ============================================================================
 * HERO — with live Web Speech API mic
 * ==========================================================================*/

function Hero({ t, lang, onSearchSubmit }) {
  const [query, setQuery] = useState("");
  const [isListening, setIsListening] = useState(false);

  function handleMicClick() {
    if (isListening) return;
    const started = startSpeechRecognition(
      lang,
      (transcript) => {
        setQuery(transcript);
        onSearchSubmit(transcript);
      },
      () => setIsListening(false)
    );
    if (started) setIsListening(true);
  }

  return (
    <section className="relative overflow-hidden px-4 pb-14 pt-14 sm:px-6 sm:pt-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(at_18%_15%,rgba(255,153,51,0.28)_0px,transparent_55%),radial-gradient(at_82%_10%,rgba(139,92,246,0.25)_0px,transparent_55%),radial-gradient(at_50%_100%,rgba(56,189,248,0.25)_0px,transparent_55%)]"
      />
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center rounded-full border border-slate-200/80 bg-white/80 px-4 py-1.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-md lang-devanagari">
          {t.badge}
        </span>
        <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl lang-devanagari">
          {t.heroTitle}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600 lang-devanagari">{t.heroSubtitle}</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) onSearchSubmit(query.trim());
          }}
          className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full border border-slate-200/80 bg-white p-2 shadow-lg shadow-slate-200/50"
        >
          <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isListening ? t.listening : t.heroSearchPlaceholder}
            className="min-h-[48px] flex-1 bg-transparent px-1 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none lang-devanagari"
          />
          <button
            type="button"
            onClick={handleMicClick}
            aria-pressed={isListening}
            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
              isListening ? "bg-red-500 text-white animate-micPulse" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
            aria-label="Voice input"
          >
            {isListening && <span className="absolute h-11 w-11 animate-pulseRing rounded-full bg-red-400" />}
            <Mic className="relative h-5 w-5" />
          </button>
          <button
            type="submit"
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 via-violet-500 to-sky-500 px-5 text-sm font-bold text-white shadow-sm transition-transform hover:scale-105"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}

/* ============================================================================
 * CORE SERVICES GRID
 * ==========================================================================*/

function ServiceCard({ icon: Icon, gradient, tagColor, tag, title, sub, desc, exploreLabel, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className={`h-2 w-full bg-gradient-to-r ${gradient}`} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between">
          <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-sm`}>
            <Icon className="h-7 w-7" />
          </span>
          <PillTag color={tagColor}>{tag}</PillTag>
        </div>
        <h3 className="mt-5 font-display text-xl font-bold text-slate-900 lang-devanagari">{title}</h3>
        <p className="mt-0.5 text-xs font-medium text-slate-400">{sub}</p>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 lang-devanagari">{desc}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 lang-devanagari">
          {exploreLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </button>
  );
}

function CoreServicesGrid({ t, onOpen712, onOpenFerfar, onOpenMap, onOpenOcr }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <h2 className="font-display text-2xl font-extrabold text-slate-900 lang-devanagari sm:text-3xl">
          {t.cardsTitle}
        </h2>
        <p className="mt-2 text-sm text-slate-500 lang-devanagari">{t.cardsSubtitle}</p>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ServiceCard
          icon={FileText}
          gradient="from-orange-400 to-amber-500"
          tagColor="orange"
          tag="7/12 · 8A"
          title={t.card1Title}
          sub={t.card1Sub}
          desc={t.card1Desc}
          exploreLabel={t.cardExplore}
          onClick={onOpen712}
        />
        <ServiceCard
          icon={FileEdit}
          gradient="from-emerald-400 to-green-500"
          tagColor="green"
          tag="E-Ferfar"
          title={t.card2Title}
          sub={t.card2Sub}
          desc={t.card2Desc}
          exploreLabel={t.cardExplore}
          onClick={onOpenFerfar}
        />
        <ServiceCard
          icon={MapPinned}
          gradient="from-indigo-400 to-blue-500"
          tagColor="indigo"
          tag="Bhu-Naksha"
          title={t.card3Title}
          sub={t.card3Sub}
          desc={t.card3Desc}
          exploreLabel={t.cardExplore}
          onClick={onOpenMap}
        />
        <ServiceCard
          icon={ScanLine}
          gradient="from-violet-400 to-purple-500"
          tagColor="violet"
          tag="OCR"
          title={t.card4Title}
          sub={t.card4Sub}
          desc={t.card4Desc}
          exploreLabel={t.cardExplore}
          onClick={onOpenOcr}
        />
      </div>
    </section>
  );
}

/* ============================================================================
 * SCHEMES SECTION + QUIZ TRIGGER
 * ==========================================================================*/

function SchemeCard({ icon: Icon, gradient, title, desc, tag, learnMoreLabel }) {
  return (
    <div className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-sm`}>
          <Icon className="h-6 w-6" />
        </span>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{tag}</span>
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-slate-900 lang-devanagari">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 lang-devanagari">{desc}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-slate-900 lang-devanagari">
        {learnMoreLabel}
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </div>
  );
}

function SchemesSection({ t, onOpenQuiz }) {
  return (
    <section className="bg-[#F8FAFC] px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center gap-4 text-center">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 lang-devanagari sm:text-3xl">
              {t.schemesTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-500 lang-devanagari">{t.schemesSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onOpenQuiz}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition-transform hover:scale-105 lang-devanagari"
          >
            <ClipboardCheck className="h-5 w-5" />
            {t.quizButtonLabel}
          </button>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <SchemeCard
            icon={Wheat}
            gradient="from-orange-400 to-amber-500"
            title={t.scheme1Title}
            desc={t.scheme1Desc}
            tag={t.scheme1Tag}
            learnMoreLabel={t.schemeLearnMore}
          />
          <SchemeCard
            icon={IndianRupee}
            gradient="from-emerald-400 to-green-500"
            title={t.scheme2Title}
            desc={t.scheme2Desc}
            tag={t.scheme2Tag}
            learnMoreLabel={t.schemeLearnMore}
          />
          <SchemeCard
            icon={ShieldCheck}
            gradient="from-indigo-400 to-blue-500"
            title={t.scheme3Title}
            desc={t.scheme3Desc}
            tag={t.scheme3Tag}
            learnMoreLabel={t.schemeLearnMore}
          />
          <SchemeCard
            icon={Droplets}
            gradient="from-violet-400 to-purple-500"
            title={t.scheme4Title}
            desc={t.scheme4Desc}
            tag={t.scheme4Tag}
            learnMoreLabel={t.schemeLearnMore}
          />
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * HOW-TO GUIDE SECTION
 * ==========================================================================*/

function GuideStep({ number, icon: Icon, title, desc }) {
  return (
    <div className="flex gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-extrabold text-white">
        {number}
      </span>
      <div>
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-slate-400" />
          <h3 className="font-display text-base font-bold text-slate-900 lang-devanagari">{title}</h3>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 lang-devanagari">{desc}</p>
      </div>
    </div>
  );
}

function HowToGuideSection({ t }) {
  const steps = [
    { icon: FileText, title: t.guideStep1Title, desc: t.guideStep1Desc },
    { icon: BadgeCheck, title: t.guideStep2Title, desc: t.guideStep2Desc },
    { icon: ListChecks, title: t.guideStep3Title, desc: t.guideStep3Desc },
    { icon: CheckCircle2, title: t.guideStep4Title, desc: t.guideStep4Desc },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <h2 className="font-display text-2xl font-extrabold text-slate-900 lang-devanagari sm:text-3xl">
          {t.guideTitle}
        </h2>
        <p className="mt-2 text-sm text-slate-500 lang-devanagari">{t.guideSubtitle}</p>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {steps.map((step, idx) => (
          <GuideStep key={step.title} number={idx + 1} icon={step.icon} title={step.title} desc={step.desc} />
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
 * FULLSCREEN MODAL SHELL
 * ==========================================================================*/

function FullscreenModal({ title, closeLabel, accent, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        <div className={`h-1.5 w-full bg-gradient-to-r ${accent}`} />
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="font-display text-xl font-extrabold text-slate-900 lang-devanagari">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label={closeLabel}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

function InfoBulletList({ points }) {
  return (
    <ul className="space-y-3">
      {points.map((point, idx) => (
        <li key={idx} className="flex gap-3 text-sm leading-relaxed text-slate-700 lang-devanagari">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          <span>{point}</span>
        </li>
      ))}
    </ul>
  );
}

function SelectField({ label, value, onChange, options, placeholder, disabled }) {
  return (
    <div>
      <label className="block text-sm font-bold text-slate-700 lang-devanagari">{label}</label>
      <div className="relative mt-1.5">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="min-h-[48px] w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-10 text-sm text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 lang-devanagari"
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}

/* ============================================================================
 * 7/12 & 8A MULTI-STEP SEARCH MODAL
 * ==========================================================================*/

const MOCK_OWNER_NAMES = ["श्री. रामचंद्र पाटील", "श्रीमती सुनीता जाधव", "श्री. विठ्ठल शिंदे"];
const MOCK_CROPS = ["ऊस (Sugarcane)", "कापूस (Cotton)", "सोयाबीन (Soybean)", "ज्वारी (Jowar)"];

function Extract712Modal({ t, lang, onClose }) {
  const [step, setStep] = useState(1);
  const [districtId, setDistrictId] = useState("");
  const [talukaId, setTalukaId] = useState("");
  const [villageId, setVillageId] = useState("");
  const [surveyNumber, setSurveyNumber] = useState("");
  const [record, setRecord] = useState(null);

  // Cascading lookups derived from MAHARASHTRA_LOCATION_DATA — each level
  // is only ever computed from the currently selected parent, so a stale
  // child selection can never survive a parent change (enforced below in
  // the onChange handlers, which explicitly clear descendants).
  const district = MAHARASHTRA_LOCATION_DATA.find((d) => d.id === districtId);
  const taluka = district?.talukas.find((tk) => tk.id === talukaId);
  const villages = taluka?.villages ?? [];

  const districtOptions = MAHARASHTRA_LOCATION_DATA.map((d) => ({
    id: d.id,
    label: lang === "mr" ? d.mr : d.en,
  }));
  const talukaOptions = (district?.talukas ?? []).map((tk) => ({
    id: tk.id,
    label: lang === "mr" ? tk.mr : tk.en,
  }));
  const villageOptions = villages.map((v) => ({ id: v.id, label: lang === "mr" ? v.mr : v.en }));

  const canViewExtract = districtId && talukaId && villageId && surveyNumber.trim();

  function handleDistrictChange(val) {
    setDistrictId(val);
    setTalukaId(""); // clear dependent selections on every district change
    setVillageId("");
  }

  function handleTalukaChange(val) {
    setTalukaId(val);
    setVillageId(""); // clear dependent selection on every taluka change
  }

  function handleViewExtract() {
    const village = villages.find((v) => v.id === villageId);
    const seed = surveyNumber.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    setRecord({
      owner: MOCK_OWNER_NAMES[seed % MOCK_OWNER_NAMES.length],
      area: `${(0.4 + (seed % 30) / 10).toFixed(2)} हे. / ${seed % 40} आर`,
      crop: MOCK_CROPS[seed % MOCK_CROPS.length],
      // Selected location flows straight into the extract — this is the
      // exact district/taluka/village the citizen picked in Step 1, not
      // a re-derived or re-randomized value.
      district: lang === "mr" ? district?.mr : district?.en,
      taluka: lang === "mr" ? taluka?.mr : taluka?.en,
      village: lang === "mr" ? village?.mr : village?.en,
      surveyNumber,
    });
    setStep(2);
  }

  function handleReset() {
    setStep(1);
    setSurveyNumber("");
    setRecord(null);
  }

  return (
    <FullscreenModal title={t.extractModalTitle} closeLabel={t.close} accent="from-orange-400 to-amber-500" onClose={onClose}>
      <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {t.stepOf} {step} / 2
      </p>

      {step === 1 && (
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900 lang-devanagari">{t.step1Title}</h3>
          <SelectField
            label={t.districtLabel}
            value={districtId}
            onChange={handleDistrictChange}
            options={districtOptions}
            placeholder={t.selectPlaceholder}
          />
          <SelectField
            label={t.talukaLabel}
            value={talukaId}
            onChange={handleTalukaChange}
            options={talukaOptions}
            placeholder={t.selectPlaceholder}
            disabled={!districtId}
          />
          <SelectField
            label={t.villageLabel}
            value={villageId}
            onChange={setVillageId}
            options={villageOptions}
            placeholder={t.selectPlaceholder}
            disabled={!talukaId}
          />
          <div>
            <label className="block text-sm font-bold text-slate-700 lang-devanagari">{t.surveyLabel}</label>
            <input
              type="text"
              value={surveyNumber}
              onChange={(e) => setSurveyNumber(e.target.value)}
              placeholder={t.surveyPlaceholder}
              className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-slate-200 bg-white px-4 font-mono text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <button
            type="button"
            onClick={handleViewExtract}
            disabled={!canViewExtract}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-40 lang-devanagari"
          >
            {t.viewExtractButton}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {step === 2 && record && (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -top-2 flex h-32 w-32 rotate-[18deg] items-center justify-center rounded-full border-4 border-orange-300/50 text-center opacity-30"
            >
              <span className="font-display text-[10px] font-extrabold leading-tight text-orange-600 lang-devanagari">
                {t.extractSeal}
              </span>
            </div>

            <div className="flex items-center gap-2 text-orange-700">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-display text-base font-bold lang-devanagari">{t.extractRecordTitle}</h3>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-3 border-b border-orange-100 pb-2">
                <dt className="font-semibold text-slate-500 lang-devanagari">{t.extractOwner}</dt>
                <dd className="text-right font-bold text-slate-900 lang-devanagari">{record.owner}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-orange-100 pb-2">
                <dt className="font-semibold text-slate-500 lang-devanagari">{t.extractDistrict}</dt>
                <dd className="text-right font-bold text-slate-900 lang-devanagari">{record.district}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-orange-100 pb-2">
                <dt className="font-semibold text-slate-500 lang-devanagari">{t.extractTaluka}</dt>
                <dd className="text-right font-bold text-slate-900 lang-devanagari">{record.taluka}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-orange-100 pb-2">
                <dt className="font-semibold text-slate-500 lang-devanagari">{t.extractVillage}</dt>
                <dd className="text-right font-bold text-slate-900 lang-devanagari">{record.village}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-orange-100 pb-2">
                <dt className="font-semibold text-slate-500 lang-devanagari">{t.extractSurveyNo}</dt>
                <dd className="text-right font-mono font-bold text-slate-900">{record.surveyNumber}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-orange-100 pb-2">
                <dt className="font-semibold text-slate-500 lang-devanagari">{t.extractArea}</dt>
                <dd className="text-right font-bold text-slate-900">{record.area}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-orange-100 pb-2">
                <dt className="font-semibold text-slate-500 lang-devanagari">{t.extractCrop}</dt>
                <dd className="text-right font-bold text-slate-900 lang-devanagari">{record.crop}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-slate-500 lang-devanagari">{t.extractRights}</dt>
                <dd className="text-right text-slate-500 lang-devanagari">{t.extractRightsValue}</dd>
              </div>
            </dl>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 lang-devanagari"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.backButton}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-sm font-bold text-white lang-devanagari"
            >
              <RotateCcw className="h-4 w-4" />
              {t.newSearchButton}
            </button>
          </div>
        </div>
      )}
    </FullscreenModal>
  );
}

/* ============================================================================
 * E-FERFAR MODAL — informational
 * ==========================================================================*/

function FerfarModal({ t, onClose }) {
  return (
    <FullscreenModal title={t.m2Title} closeLabel={t.close} accent="from-emerald-400 to-green-500" onClose={onClose}>
      <InfoBulletList points={t.m2Points} />
      <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700">{t.m2Note}</div>
    </FullscreenModal>
  );
}

/* ============================================================================
 * BHU-NAKSHA MODAL
 * ==========================================================================*/

function BhuNakshaModal({ t, onClose }) {
  const [surveyNumber, setSurveyNumber] = useState("");
  const [status, setStatus] = useState("idle");

  function handleSearch(e) {
    e.preventDefault();
    if (!surveyNumber.trim()) return;
    setStatus("done");
  }

  return (
    <FullscreenModal title={t.m3Title} closeLabel={t.close} accent="from-indigo-400 to-blue-500" onClose={onClose}>
      <InfoBulletList points={t.m3Points} />
      <div className="mt-6 border-t border-slate-100 pt-6">
        <label className="block text-sm font-bold text-slate-700 lang-devanagari">{t.m3SearchLabel}</label>
        <form onSubmit={handleSearch} className="mt-2 flex gap-2">
          <input
            type="text"
            value={surveyNumber}
            onChange={(e) => setSurveyNumber(e.target.value)}
            placeholder="उदा. 142/3A"
            className="min-h-[48px] flex-1 rounded-full border border-slate-200 bg-white px-4 font-mono text-sm text-slate-900 placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-indigo-400 to-blue-500 px-5 text-sm font-bold text-white lang-devanagari"
          >
            <Search className="h-4 w-4" />
            {t.searchButton}
          </button>
        </form>
        {status === "done" && (
          <div className="mt-5 flex aspect-video items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50">
            <MapPinned className="h-10 w-10 text-indigo-400" />
          </div>
        )}
      </div>
    </FullscreenModal>
  );
}

/* ============================================================================
 * OCR MODAL — drag-drop + simulated 2s scan + key-value result table
 * ==========================================================================*/

const MOCK_OCR_RESULTS = [
  { owner: "श्री. रामचंद्र पाटील", survey: "142/3A", area: "1.20 हे. / 15 आर", mutation: "फे-2841" },
  { owner: "श्रीमती सुनीता जाधव", survey: "88/2", area: "0.75 हे. / 08 आर", mutation: "फे-1926" },
  { owner: "श्री. विठ्ठल शिंदे", survey: "210/1B", area: "2.10 हे. / 40 आर", mutation: "फे-3357" },
];

function OcrModal({ t, onClose }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);
  const intervalRef = useRef(null);

  function handleFile(file) {
    if (!file) return;
    setSelectedFile(file);
    setStatus("scanning");
    setProgress(0);

    const seed = file.name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const mockResult = MOCK_OCR_RESULTS[seed % MOCK_OCR_RESULTS.length];

    const stepMs = 100;
    const totalSteps = 2000 / stepMs;
    let currentStep = 0;
    intervalRef.current = setInterval(() => {
      currentStep += 1;
      setProgress(Math.min(100, Math.round((currentStep / totalSteps) * 100)));
      if (currentStep >= totalSteps) {
        clearInterval(intervalRef.current);
        setResult(mockResult);
        setStatus("done");
      }
    }, stepMs);
  }

  useEffect(() => () => clearInterval(intervalRef.current), []);

  function resetFlow() {
    clearInterval(intervalRef.current);
    setSelectedFile(null);
    setStatus("idle");
    setProgress(0);
    setResult(null);
  }

  return (
    <FullscreenModal title={t.ocrModalTitle} closeLabel={t.close} accent="from-violet-400 to-purple-500" onClose={onClose}>
      <p className="mb-5 text-sm leading-relaxed text-slate-600 lang-devanagari">{t.ocrIntro}</p>

      {status === "idle" && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex min-h-[220px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragging ? "border-violet-400 bg-violet-50" : "border-slate-200 bg-slate-50"
          }`}
        >
          <UploadCloud className="h-10 w-10 text-slate-400" />
          <p className="mt-4 font-semibold text-slate-800 lang-devanagari">{t.ocrDropText}</p>
          <p className="mt-1 text-sm text-slate-500 lang-devanagari">{t.ocrDropSubtext}</p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm lang-devanagari"
          >
            {t.ocrBrowse}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      )}

      {status === "scanning" && (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 text-center">
          <Loader2 className="h-9 w-9 animate-spin text-violet-500" />
          <p className="font-semibold text-slate-800 lang-devanagari">{t.ocrScanning}</p>
          <p className="max-w-xs truncate text-sm text-slate-500">{selectedFile?.name}</p>
          <div className="h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
          <span className="font-mono text-sm font-semibold text-slate-600">{progress}%</span>
        </div>
      )}

      {status === "done" && result && (
        <div className="flex flex-col gap-4">
          <h3 className="font-display font-bold text-slate-900 lang-devanagari">{t.ocrResultTitle}</h3>
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-500 lang-devanagari">{t.ocrFieldOwner}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900 lang-devanagari">{result.owner}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="px-4 py-3 font-semibold text-slate-500 lang-devanagari">{t.ocrFieldSurvey}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">{result.survey}</td>
                </tr>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-500 lang-devanagari">{t.ocrFieldArea}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">{result.area}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-500 lang-devanagari">{t.ocrFieldMutation}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">{result.mutation}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={resetFlow}
            className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 lang-devanagari"
          >
            <RotateCcw className="h-4 w-4" />
            {t.ocrRetry}
          </button>
        </div>
      )}
    </FullscreenModal>
  );
}

/* ============================================================================
 * SCHEME ELIGIBILITY QUIZ MODAL
 * ==========================================================================*/

function RadioRow({ label, options, value, onChange }) {
  return (
    <div>
      <p className="text-sm font-bold text-slate-700 lang-devanagari">{label}</p>
      <div className="mt-2 flex gap-3">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-colors lang-devanagari ${
              value === opt.value
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function EligibilityBadge({ label, eligible, eligibleLabel, notEligibleLabel }) {
  return (
    <div
      className={`flex items-center justify-between rounded-2xl border-2 p-4 ${
        eligible ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-slate-50"
      }`}
    >
      <span className="text-sm font-bold text-slate-800 lang-devanagari">{label}</span>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
          eligible ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-700"
        }`}
      >
        {eligible ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
        {eligible ? eligibleLabel : notEligibleLabel}
      </span>
    </div>
  );
}

function SchemeQuizModal({ t, onClose }) {
  const [landHolding, setLandHolding] = useState("");
  const [waterSource, setWaterSource] = useState("");
  const [pmKisan, setPmKisan] = useState("");
  const [showResults, setShowResults] = useState(false);

  const allAnswered = landHolding && waterSource && pmKisan;

  const eligibility = {
    namoShetkari: pmKisan === "yes",
    cropInsurance: true,
    solarPump: waterSource === "yes",
  };

  function handleCheck() {
    if (allAnswered) setShowResults(true);
  }

  function handleRetry() {
    setLandHolding("");
    setWaterSource("");
    setPmKisan("");
    setShowResults(false);
  }

  return (
    <FullscreenModal title={t.quizModalTitle} closeLabel={t.close} accent="from-emerald-400 to-green-500" onClose={onClose}>
      {!showResults ? (
        <div className="space-y-6">
          <RadioRow
            label={t.quizQ1}
            value={landHolding}
            onChange={setLandHolding}
            options={[
              { value: "small", label: t.quizQ1OptA },
              { value: "large", label: t.quizQ1OptB },
            ]}
          />
          <RadioRow
            label={t.quizQ2}
            value={waterSource}
            onChange={setWaterSource}
            options={[
              { value: "yes", label: t.quizOptYes },
              { value: "no", label: t.quizOptNo },
            ]}
          />
          <RadioRow
            label={t.quizQ3}
            value={pmKisan}
            onChange={setPmKisan}
            options={[
              { value: "yes", label: t.quizOptYes },
              { value: "no", label: t.quizOptNo },
            ]}
          />
          <button
            type="button"
            onClick={handleCheck}
            disabled={!allAnswered}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 px-5 py-3 text-sm font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-40 lang-devanagari"
          >
            <ClipboardCheck className="h-4 w-4" />
            {t.quizCheckButton}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900 lang-devanagari">{t.quizResultTitle}</h3>
          <EligibilityBadge
            label={t.scheme1Title}
            eligible={eligibility.namoShetkari}
            eligibleLabel={t.eligible}
            notEligibleLabel={t.notEligible}
          />
          <EligibilityBadge
            label={t.scheme3Title}
            eligible={eligibility.cropInsurance}
            eligibleLabel={t.eligible}
            notEligibleLabel={t.notEligible}
          />
          <EligibilityBadge
            label={t.scheme4Title}
            eligible={eligibility.solarPump}
            eligibleLabel={t.eligible}
            notEligibleLabel={t.notEligible}
          />
          <button
            type="button"
            onClick={handleRetry}
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 lang-devanagari"
          >
            <RotateCcw className="h-4 w-4" />
            {t.quizRetry}
          </button>
        </div>
      )}
    </FullscreenModal>
  );
}

/* ============================================================================
 * CHAT MODAL — with live Web Speech API mic
 * ==========================================================================*/

function ChatModal({ t, lang, initialMessage, onClose }) {
  const [messages, setMessages] = useState([{ role: "assistant", text: t.chatSubtitle }]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const scrollRef = useRef(null);
  const initialSentRef = useRef(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  // Stop any in-progress speech when the modal unmounts, so closing the
  // chat doesn't leave the kiosk talking to an empty room.
  useEffect(() => () => stopSpeaking(), []);

  async function handleSend(text) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setIsSending(true);
    try {
      const response = await sendChatMessage(trimmed, lang);
      const answerText = response?.answer ?? response?.message ?? JSON.stringify(response);
      setMessages((prev) => [...prev, { role: "assistant", text: answerText }]);
    } catch (err) {
      // Detailed console logging so the exact network/CORS/HTTP failure is
      // visible in DevTools (F12 → Console), not just a vague chat bubble.
      console.error("BHUMIGRID chat API error — request to /api/chat failed:", err);
      const detail = err instanceof Error ? err.message : String(err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `⚠️ सेवेत त्रुटी आली (Service error): ${detail}` },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  useEffect(() => {
    if (initialMessage && !initialSentRef.current) {
      initialSentRef.current = true;
      handleSend(initialMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage]);

  function handleMicClick() {
    if (isListening) return;
    const started = startSpeechRecognition(
      lang,
      (transcript) => {
        // Per spec: insert the recognized text into the input box AND
        // submit it automatically once the citizen stops talking —
        // no separate "send" tap required for voice queries.
        setInput(transcript);
        handleSend(transcript);
      },
      () => setIsListening(false)
    );
    if (started) setIsListening(true);
  }

  function handleSpeakClick(index, text) {
    if (speakingIndex === index) {
      // Tapping the same speaker icon again stops playback (toggle).
      stopSpeaking();
      setSpeakingIndex(null);
      return;
    }
    const started = speakText(text, lang, () => setSpeakingIndex(null));
    if (started) setSpeakingIndex(index);
  }

  return (
    <FullscreenModal title={t.chatTitle} closeLabel={t.close} accent="from-indigo-400 to-blue-500" onClose={onClose}>
      <div className="flex h-[55vh] flex-col">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pb-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex items-start gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  msg.role === "user" ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-600"
                }`}
              >
                {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </span>
              <div className={`flex max-w-[78%] items-end gap-1.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div
                  className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed lang-devanagari ${
                    msg.role === "user" ? "bg-gradient-to-r from-indigo-500 to-blue-500 text-white" : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {msg.text}
                </div>
                {msg.role === "assistant" && (
                  <button
                    type="button"
                    onClick={() => handleSpeakClick(idx, msg.text)}
                    aria-pressed={speakingIndex === idx}
                    aria-label="ऐका / Listen"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                      speakingIndex === idx
                        ? "bg-orange-500 text-white animate-pulseRing"
                        : "bg-white text-slate-400 ring-1 ring-slate-200 hover:text-indigo-600"
                    }`}
                  >
                    {speakingIndex === idx ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                )}
              </div>
            </div>
          ))}
          {isSending && (
            <div className="flex items-center gap-2 text-slate-400">
              <Bot className="h-4 w-4" />
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
              </span>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 pt-3">
          <div className="mb-3 flex flex-wrap gap-2">
            {t.chatQuickPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSend(p)}
                disabled={isSending}
                className="min-h-[48px] rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50 lang-devanagari"
              >
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleMicClick}
              aria-pressed={isListening}
              aria-label={isListening ? t.listening : "मायक्रोफोन / Microphone"}
              className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors ${
                isListening ? "bg-red-500 text-white animate-micPulse" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {isListening && (
                <span className="absolute h-12 w-12 animate-pulseRing rounded-full bg-red-400" />
              )}
              <Mic className="relative h-5 w-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? t.listening : t.chatPlaceholder}
              className={`min-h-[48px] flex-1 rounded-full border px-4 text-sm text-slate-900 placeholder:text-slate-400 lang-devanagari ${
                isListening ? "border-red-300 bg-red-50 placeholder:text-red-500" : "border-slate-200 bg-white"
              }`}
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 text-white disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </FullscreenModal>
  );
}

/* ============================================================================
 * FLOATING AI ASSISTANT BUTTON
 * ==========================================================================*/

function FloatingChatButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-6 right-6 z-30 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 via-violet-500 to-sky-500 text-white shadow-xl transition-transform hover:scale-110"
      aria-label="AI Assistant"
    >
      <MessageCircle className="h-7 w-7" />
    </button>
  );
}

/* ============================================================================
 * FOOTER
 * ==========================================================================*/

function Footer({ t }) {
  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 p-4">
            <ShieldCheck className="h-6 w-6 text-emerald-500" />
            <span className="text-sm font-semibold text-slate-700 lang-devanagari">{t.footerTrust1}</span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 p-4">
            <ShieldCheck className="h-6 w-6 text-indigo-500" />
            <span className="text-sm font-semibold text-slate-700 lang-devanagari">{t.footerTrust2}</span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 p-4">
            <Radio className="h-6 w-6 text-violet-500" />
            <span className="text-sm font-semibold text-slate-700 lang-devanagari">{t.footerTrust3}</span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 rounded-3xl bg-gradient-to-r from-orange-50 via-violet-50 to-sky-50 p-8 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-orange-600" />
            <div>
              <p className="font-display text-2xl font-extrabold text-slate-900">50,000+</p>
              <p className="text-sm text-slate-600 lang-devanagari">{t.statUsers}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Gauge className="h-8 w-8 text-violet-600" />
            <div>
              <p className="font-display text-2xl font-extrabold text-slate-900">98.2%</p>
              <p className="text-sm text-slate-600 lang-devanagari">{t.statAccuracy}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Cpu className="h-8 w-8 text-sky-600" />
            <div>
              <p className="font-display text-2xl font-extrabold text-slate-900">2</p>
              <p className="text-sm text-slate-600 lang-devanagari">{t.statLanguages}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center">
          <p className="text-sm font-medium text-slate-500 lang-devanagari">{t.footerLine1}</p>
          <p className="mt-1 text-xs text-slate-400 lang-devanagari">{t.footerLine2}</p>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================================
 * ROOT APP
 * ==========================================================================*/

export default function App() {
  const [lang, setLang] = useState("mr");
  const [activeOverlay, setActiveOverlay] = useState(null);
  const [chatInitialMessage, setChatInitialMessage] = useState("");

  const t = translations[lang];

  function handleHeroSearch(query) {
    setChatInitialMessage(query);
    setActiveOverlay("chat");
  }

  function openChat() {
    setChatInitialMessage("");
    setActiveOverlay("chat");
  }

  return (
    <div className="min-h-screen bg-white">
      <Header t={t} lang={lang} onLanguageChange={setLang} onHelpClick={openChat} />

      <Hero t={t} lang={lang} onSearchSubmit={handleHeroSearch} />

      <CoreServicesGrid
        t={t}
        onOpen712={() => setActiveOverlay("712")}
        onOpenFerfar={() => setActiveOverlay("ferfar")}
        onOpenMap={() => setActiveOverlay("map")}
        onOpenOcr={() => setActiveOverlay("ocr")}
      />

      <SchemesSection t={t} onOpenQuiz={() => setActiveOverlay("quiz")} />
      <HowToGuideSection t={t} />
      <Footer t={t} />

      <FloatingChatButton onClick={openChat} />

      {activeOverlay === "712" && <Extract712Modal t={t} lang={lang} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "ferfar" && <FerfarModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "map" && <BhuNakshaModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "ocr" && <OcrModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "quiz" && <SchemeQuizModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "chat" && (
        <ChatModal t={t} lang={lang} initialMessage={chatInitialMessage} onClose={() => setActiveOverlay(null)} />
      )}
    </div>
  );
}