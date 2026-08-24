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
  Languages,
  HelpCircle,
  MessageCircle,
  Wheat,
  IndianRupee,
  Droplets,
  CheckCircle2,
  ListChecks,
  BadgeCheck,
} from "lucide-react";

/* ============================================================================
 * CONFIG
 * ==========================================================================*/

const API_BASE_URL = "http://127.0.0.1:8001";

/* ============================================================================
 * TRANSLATIONS — Marathi (default), Hindi, English
 * ==========================================================================*/

const LANGUAGES = [
  { code: "mr", label: "मराठी" },
  { code: "hi", label: "हिंदी" },
  { code: "en", label: "English" },
];

const translations = {
  mr: {
    badge: "✨ महाराष्ट्र शासन मान्यताप्राप्त डिजिटल सेवा",
    brandTagline: "महाराष्ट्र शासन — डिजिटल भूमी व शेतकरी सेवा केंद्र",
    navHelp: "मदत / Help",
    statusOnline: "सेवा सुरू आहे",
    statusOffline: "सेवा बंद आहे",
    statusChecking: "तपासत आहे…",
    heroTitle: "महाराष्ट्रातील शेतकरी व नागरिकांसाठी डिजिटल सेवा केंद्र",
    heroSubtitle: "जमीन नोंदी, दस्तऐवज पडताळणी आणि शासकीय योजना — सर्व एकाच ठिकाणी.",
    heroSearchPlaceholder: 'उदा. "सात-बारा उतारा म्हणजे काय?" असे विचारा…',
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
    m1Title: "७/१२ व ८-अ उतारा — सविस्तर माहिती",
    m1Points: [
      "मालकी हक्क: उताऱ्यावर जमीन मालकाचे नाव, क्षेत्रफळ व हक्क प्रकार (कुळ, वारस इ.) नोंदवलेला असतो.",
      "पीक नोंदी: प्रत्येक हंगामात घेतलेल्या पिकाची नोंद 'गाव नमुना ७' मध्ये अद्ययावत केली जाते.",
      "डिजिटल स्वाक्षरी: ऑनलाइन उताऱ्यावर तहसीलदार कार्यालयाची डिजिटल स्वाक्षरी (QR कोडसह) असते — ती अस्सल असल्याचा पुरावा आहे.",
      "८-अ उतारा: एका खातेदाराच्या सर्व सर्वे नंबरचे एकत्रित क्षेत्रफळ व मालकी दाखवतो.",
    ],
    m1SearchLabel: "सर्वे किंवा गट क्रमांक टाका",
    m2Title: "ई-फेरफार व नोंदणी — प्रक्रिया",
    m2Points: [
      "पायरी १: दस्त नोंदणी झाल्यावर (खरेदी, वारस, बक्षीसपत्र इ.) दुय्यम निबंधक कार्यालयाकडून माहिती स्वयंचलित तलाठ्याकडे जाते.",
      "पायरी २: तलाठी 'फेरफार नोंदवही' मध्ये नवीन नोंद तयार करतो — याला 'फेरफार क्रमांक' मिळतो.",
      "पायरी ३: संबंधित हितसंबंधितांना नोटीस दिली जाते; हरकत नसल्यास मंडळ अधिकारी नोंद प्रमाणित करतात.",
      "पायरी ४: प्रमाणित झाल्यावर ७/१२ उताऱ्यावर मालकी आपोआप अद्ययावत होते — 'महाभूमी' पोर्टलवर स्थिती पाहता येते.",
    ],
    m2Note: "अधिकृत पोर्टल: mahabhumi.gov.in / aaplesarkar.mahaonline.gov.in",
    m3Title: "भू-नकाशा — सविस्तर माहिती",
    m3Points: [
      "सर्वे नंबर टाकून तुमच्या प्लॉटची अचूक सीमारेषा नकाशावर पाहता येते.",
      "शेजारील सर्वे नंबर, रस्ते व नैसर्गिक सीमा (नदी, नाला) नकाशावर स्पष्ट दिसतात.",
      "मोजणी नकाशा डाउनलोड करून मुद्रित प्रत अधिकृत कामांसाठी वापरता येते.",
      "जमीन वाद किंवा सीमा तपासणीसाठी हा नकाशा प्राथमिक पुरावा मानला जातो.",
    ],
    m3SearchLabel: "सर्वे किंवा गट क्रमांक टाका",
    m4Points: [
      "कोणताही स्कॅन केलेला किंवा फोटो काढलेला दस्तऐवज अपलोड करा — मराठी व इंग्रजी दोन्ही भाषेतील मजकूर ओळखला जातो.",
      "प्रक्रिया पूर्णपणे स्थानिक (ऑफलाइन) असल्याने तुमचा डेटा सुरक्षित राहतो.",
    ],
    ocrModalTitle: "कागदपत्र स्कॅन करा",
    ocrDropText: "येथे फाईल टाका",
    ocrDropSubtext: "किंवा फाईल निवडण्यासाठी दाबा",
    ocrBrowse: "फाईल निवडा",
    ocrUploading: "तपासणी सुरू आहे…",
    ocrResultTitle: "मिळालेली माहिती",
    ocrRetry: "दुसरी फाईल वापरा",
    searchButton: "शोधा",
    chatTitle: "डिजिटल भूमी सहाय्यक",
    chatSubtitle: "अधिकृत नोंदींवर आधारित उत्तरे",
    chatPlaceholder: "येथे तुमचा प्रश्न लिहा…",
    chatQuickPrompts: [
      "सात-बारा उतारा म्हणजे काय?",
      "फेरफारसाठी कोणती कागदपत्रे लागतात?",
      "पीक विमा योजनेसाठी अर्ज कसा करावा?",
    ],
    schemesTitle: "शेतकरी कल्याण योजना",
    schemesSubtitle: "महाराष्ट्र व केंद्र शासनाच्या प्रमुख शेतकरी योजना",
    scheme1Title: "नमो शेतकरी महासन्मान निधी योजना",
    scheme1Desc: "पात्र शेतकरी कुटुंबांना दरवर्षी ₹6,000 (राज्य शासनाकडून, PM-Kisan व्यतिरिक्त) थेट बँक खात्यात जमा.",
    scheme1Tag: "₹6,000 / वर्ष",
    scheme2Title: "पीएम किसान सन्मान निधी",
    scheme2Desc: "केंद्र शासनाकडून पात्र शेतकऱ्यांना दरवर्षी ₹6,000, तीन हप्त्यांमध्ये थेट लाभ हस्तांतरण (DBT).",
    scheme2Tag: "₹6,000 / वर्ष",
    scheme3Title: "१ रुपयात पीक विमा योजना",
    scheme3Desc: "फक्त ₹1 भरून पिकाचा विमा उतरवा — नैसर्गिक आपत्ती, कीड व रोगामुळे होणाऱ्या नुकसानीस संरक्षण.",
    scheme3Tag: "फक्त ₹1",
    scheme4Title: "मागेल त्याला विहीर / सौर कृषी पंप योजना",
    scheme4Desc: "सिंचन विहीर अनुदान व सौरऊर्जेवर चालणाऱ्या कृषी पंपासाठी शासकीय अनुदान योजना.",
    scheme4Tag: "अनुदान योजना",
    schemeLearnMore: "अधिक माहिती",
    guideTitle: "नागरिकांसाठी सोप्या पायऱ्या",
    guideSubtitle: "७/१२ उतारा कसा वाचावा व डिजिटल स्वाक्षरी कशी तपासावी",
    guideStep1Title: "उतारा डाउनलोड करा",
    guideStep1Desc: "'भू-नकाशा' किंवा 'महाभूमी' पोर्टलवरून सर्वे क्रमांक टाकून अधिकृत PDF उतारा मिळवा.",
    guideStep2Title: "मालकी रकाना तपासा",
    guideStep2Desc: "उताऱ्याच्या वरील भागात मालकाचे नाव, खाते क्रमांक व क्षेत्रफळ (हेक्टर/आर) बरोबर आहे का पहा.",
    guideStep3Title: "इतर हक्क रकाना वाचा",
    guideStep3Desc: "कर्ज, बोजा किंवा कुळ हक्क नोंदवलेला असल्यास तो 'इतर हक्क' या रकान्यात दिसतो — व्यवहारापूर्वी हा भाग जरूर वाचा.",
    guideStep4Title: "डिजिटल स्वाक्षरी पडताळा",
    guideStep4Desc: "उताऱ्याच्या तळाशी असलेला QR कोड स्कॅन करा — तो अधिकृत सर्व्हरवरील नोंदीशी जुळतो का ते तपासा.",
    footerTrust1: "महाराष्ट्र शासन मान्यताप्राप्त",
    footerTrust2: "डेटा सुरक्षा अनुपालन",
    footerTrust3: "पूर्णपणे ऑफलाइन कार्यक्षम",
    statUsers: "नागरिकांना मदत",
    statAccuracy: "अचूकता",
    statLanguages: "भाषा समर्थन",
    footerLine1: "जिल्हा महसूल विभाग, महाराष्ट्र शासन यांच्या सहकार्याने",
    footerLine2: "© 2026 भूमी ग्रिड — जिल्हा प्रशासन डिजिटल उपक्रम",
  },
  hi: {
    badge: "✨ महाराष्ट्र शासन द्वारा मान्यता प्राप्त डिजिटल सेवा",
    brandTagline: "महाराष्ट्र शासन — डिजिटल भूमि व किसान सेवा केंद्र",
    navHelp: "मदत / Help",
    statusOnline: "सेवा चालू है",
    statusOffline: "सेवा बंद है",
    statusChecking: "जाँच हो रही है…",
    heroTitle: "महाराष्ट्र के किसानों और नागरिकों के लिए डिजिटल सेवा केंद्र",
    heroSubtitle: "भूमि रिकॉर्ड, दस्तावेज़ सत्यापन और सरकारी योजनाएं — सब एक ही जगह।",
    heroSearchPlaceholder: 'जैसे "7/12 उद्धरण क्या है?" पूछें…',
    cardsTitle: "मुख्य सेवाएं",
    cardsSubtitle: "नीचे दी गई सेवा पर टैप करके विस्तृत जानकारी व उपकरण देखें",
    card1Title: "7/12 व 8-अ उद्धरण",
    card1Sub: "7/12 & 8A Extract",
    card1Desc: "स्वामित्व अधिकार, फसल रिकॉर्ड व डिजिटल हस्ताक्षर जांचें।",
    card2Title: "ई-फेरफार व नोंदणी",
    card2Sub: "E-Ferfar & Mutation",
    card2Desc: "उत्तराधिकार व स्वामित्व हस्तांतरण रिकॉर्ड ऑनलाइन अपडेट करें।",
    card3Title: "भू-नक्शा",
    card3Sub: "Bhu-Naksha / Cadastral Map",
    card3Desc: "अपनी भूमि की सीमाएं व सर्वे नक्शा देखें।",
    card4Title: "दस्तावेज़ OCR स्कैनर",
    card4Sub: "Document Scanner",
    card4Desc: "कागज़ी दस्तावेज़ स्कैन करके टेक्स्ट पाएं।",
    cardExplore: "विस्तार से देखें",
    close: "बंद करें",
    m1Title: "7/12 व 8-अ उद्धरण — विस्तृत जानकारी",
    m1Points: [
      "स्वामित्व अधिकार: उद्धरण पर भूमि मालिक का नाम, क्षेत्रफल व अधिकार प्रकार दर्ज होता है।",
      "फसल रिकॉर्ड: हर मौसम की फसल की जानकारी 'गाव नमुना 7' में अपडेट की जाती है।",
      "डिजिटल हस्ताक्षर: ऑनलाइन उद्धरण पर तहसीलदार कार्यालय का डिजिटल हस्ताक्षर (QR कोड सहित) होता है — यह प्रामाणिकता का प्रमाण है।",
      "8-अ उद्धरण: एक खातेदार के सभी सर्वे नंबरों का संयुक्त क्षेत्रफल व स्वामित्व दिखाता है।",
    ],
    m1SearchLabel: "सर्वे या गट नंबर डालें",
    m2Title: "ई-फेरफार व नोंदणी — प्रक्रिया",
    m2Points: [
      "चरण 1: दस्तावेज़ पंजीकरण (खरीद, उत्तराधिकार, दान आदि) के बाद उप-निबंधक कार्यालय से जानकारी स्वतः तलाठी को जाती है।",
      "चरण 2: तलाठी 'फेरफार पंजी' में नई प्रविष्टि बनाता है — इसे 'फेरफार नंबर' मिलता है।",
      "चरण 3: संबंधित पक्षों को सूचना दी जाती है; आपत्ति न होने पर मंडल अधिकारी प्रविष्टि प्रमाणित करते हैं।",
      "चरण 4: प्रमाणित होने पर 7/12 उद्धरण पर स्वामित्व अपने आप अपडेट होता है — 'महाभूमि' पोर्टल पर स्थिति देखी जा सकती है।",
    ],
    m2Note: "आधिकारिक पोर्टल: mahabhumi.gov.in / aaplesarkar.mahaonline.gov.in",
    m3Title: "भू-नक्शा — विस्तृत जानकारी",
    m3Points: [
      "सर्वे नंबर डालकर अपने प्लॉट की सटीक सीमा नक्शे पर देखी जा सकती है।",
      "आसपास के सर्वे नंबर, सड़कें व प्राकृतिक सीमाएं (नदी, नाला) नक्शे पर स्पष्ट दिखती हैं।",
      "मापन नक्शा डाउनलोड करके मुद्रित प्रति आधिकारिक कार्यों में उपयोग की जा सकती है।",
      "भूमि विवाद या सीमा जांच के लिए यह नक्शा प्राथमिक प्रमाण माना जाता है।",
    ],
    m3SearchLabel: "सर्वे या गट नंबर डालें",
    m4Points: [
      "कोई भी स्कैन किया गया या फोटो खींचा गया दस्तावेज़ अपलोड करें — मराठी व अंग्रेज़ी दोनों भाषाओं का टेक्स्ट पहचाना जाता है।",
      "प्रक्रिया पूरी तरह स्थानीय (ऑफ़लाइन) होने से आपका डेटा सुरक्षित रहता है।",
    ],
    ocrModalTitle: "दस्तावेज़ स्कैन करें",
    ocrDropText: "फ़ाइल यहाँ छोड़ें",
    ocrDropSubtext: "या फ़ाइल चुनने के लिए दबाएं",
    ocrBrowse: "फ़ाइल चुनें",
    ocrUploading: "जाँच हो रही है…",
    ocrResultTitle: "प्राप्त जानकारी",
    ocrRetry: "दूसरी फ़ाइल आज़माएं",
    searchButton: "खोजें",
    chatTitle: "डिजिटल भूमि सहायक",
    chatSubtitle: "आधिकारिक रिकॉर्ड पर आधारित उत्तर",
    chatPlaceholder: "अपना प्रश्न यहाँ लिखें…",
    chatQuickPrompts: [
      "7/12 उद्धरण क्या है?",
      "फेरफार के लिए कौन से दस्तावेज़ चाहिए?",
      "फसल बीमा योजना के लिए आवेदन कैसे करें?",
    ],
    schemesTitle: "किसान कल्याण योजनाएं",
    schemesSubtitle: "महाराष्ट्र व केंद्र शासन की प्रमुख किसान योजनाएं",
    scheme1Title: "नमो शेतकरी महासन्मान निधी योजना",
    scheme1Desc: "पात्र किसान परिवारों को हर साल ₹6,000 (राज्य शासन से, PM-Kisan के अतिरिक्त) सीधे बैंक खाते में जमा।",
    scheme1Tag: "₹6,000 / वर्ष",
    scheme2Title: "पीएम किसान सम्मान निधि",
    scheme2Desc: "केंद्र शासन से पात्र किसानों को हर साल ₹6,000, तीन किस्तों में सीधे लाभ हस्तांतरण (DBT)।",
    scheme2Tag: "₹6,000 / वर्ष",
    scheme3Title: "1 रुपये में फसल बीमा योजना",
    scheme3Desc: "केवल ₹1 देकर फसल का बीमा कराएं — प्राकृतिक आपदा, कीट व रोग से होने वाले नुकसान से सुरक्षा।",
    scheme3Tag: "केवल ₹1",
    scheme4Title: "मागेल त्याला विहीर / सौर कृषी पंप योजना",
    scheme4Desc: "सिंचाई कुआं अनुदान व सौर ऊर्जा से चलने वाले कृषि पंप के लिए सरकारी अनुदान योजना।",
    scheme4Tag: "अनुदान योजना",
    schemeLearnMore: "अधिक जानकारी",
    guideTitle: "नागरिकों के लिए सरल चरण",
    guideSubtitle: "7/12 उद्धरण कैसे पढ़ें व डिजिटल हस्ताक्षर कैसे जांचें",
    guideStep1Title: "उद्धरण डाउनलोड करें",
    guideStep1Desc: "'भू-नक्शा' या 'महाभूमि' पोर्टल से सर्वे नंबर डालकर आधिकारिक PDF उद्धरण प्राप्त करें।",
    guideStep2Title: "स्वामित्व कॉलम जांचें",
    guideStep2Desc: "उद्धरण के ऊपरी भाग में मालिक का नाम, खाता नंबर व क्षेत्रफल (हेक्टेयर/आर) सही है या नहीं देखें।",
    guideStep3Title: "अन्य अधिकार कॉलम पढ़ें",
    guideStep3Desc: "ऋण, बोझ या काश्तकारी अधिकार दर्ज हो तो वह 'अन्य अधिकार' कॉलम में दिखता है — लेनदेन से पहले यह भाग ज़रूर पढ़ें।",
    guideStep4Title: "डिजिटल हस्ताक्षर सत्यापित करें",
    guideStep4Desc: "उद्धरण के नीचे मौजूद QR कोड स्कैन करें — जांचें कि वह आधिकारिक सर्वर के रिकॉर्ड से मेल खाता है या नहीं।",
    footerTrust1: "महाराष्ट्र शासन द्वारा मान्यता प्राप्त",
    footerTrust2: "डेटा सुरक्षा अनुपालन",
    footerTrust3: "पूर्णतः ऑफ़लाइन सक्षम",
    statUsers: "नागरिकों को सहायता",
    statAccuracy: "सटीकता",
    statLanguages: "भाषा समर्थन",
    footerLine1: "जिला राजस्व विभाग, महाराष्ट्र शासन के सहयोग से",
    footerLine2: "© 2026 भूमि ग्रिड — जिला प्रशासन डिजिटल पहल",
  },
  en: {
    badge: "✨ Recognized Digital Service by Govt. of Maharashtra",
    brandTagline: "Government of Maharashtra — Digital Land & Farmer Service Centre",
    navHelp: "मदत / Help",
    statusOnline: "Service Online",
    statusOffline: "Service Offline",
    statusChecking: "Checking…",
    heroTitle: "A digital service centre for Maharashtra's farmers and citizens",
    heroSubtitle: "Land records, document verification, and government schemes — all in one place.",
    heroSearchPlaceholder: 'Ask e.g. "What is a 7/12 extract?"',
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
    m1Title: "7/12 & 8A Extract — Detailed Information",
    m1Points: [
      "Ownership rights: The extract records the landowner's name, area, and type of right (tenancy, inheritance, etc.).",
      "Crop records: Each season's cultivated crop is updated in 'Gaon Namuna 7'.",
      "Digital signature: The online extract carries the Tehsildar office's digital signature (with QR code) — proof of authenticity.",
      "8A extract: Shows the combined area and ownership across all survey numbers held by one account holder.",
    ],
    m1SearchLabel: "Enter survey or Gat number",
    m2Title: "E-Ferfar & Mutation — Process",
    m2Points: [
      "Step 1: After a deed is registered (sale, inheritance, gift, etc.), details are auto-forwarded from the Sub-Registrar's office to the Talathi.",
      "Step 2: The Talathi creates a new entry in the 'Mutation Register' — assigned a 'Ferfar number'.",
      "Step 3: Concerned parties are notified; if there is no objection, the Circle Officer certifies the entry.",
      "Step 4: Once certified, ownership on the 7/12 extract updates automatically — status can be tracked on the 'Mahabhumi' portal.",
    ],
    m2Note: "Official portal: mahabhumi.gov.in / aaplesarkar.mahaonline.gov.in",
    m3Title: "Bhu-Naksha — Detailed Information",
    m3Points: [
      "Enter a survey number to view your plot's exact boundary on the map.",
      "Adjacent survey numbers, roads, and natural boundaries (rivers, streams) are clearly shown.",
      "Download the measurement map — the printed copy can be used for official work.",
      "This map is treated as primary evidence for land disputes or boundary verification.",
    ],
    m3SearchLabel: "Enter survey or Gat number",
    m4Points: [
      "Upload any scanned or photographed document — text is recognized in both Marathi and English.",
      "Processing happens fully on-device (offline), so your data stays secure.",
    ],
    ocrModalTitle: "Scan a Document",
    ocrDropText: "Drop the file here",
    ocrDropSubtext: "or tap to choose a file",
    ocrBrowse: "Choose File",
    ocrUploading: "Processing…",
    ocrResultTitle: "Extracted Information",
    ocrRetry: "Try Another File",
    searchButton: "Search",
    chatTitle: "Digital Land Assistant",
    chatSubtitle: "Answers grounded in official records",
    chatPlaceholder: "Type your question here…",
    chatQuickPrompts: [
      "What is a 7/12 extract?",
      "What documents are needed for mutation (Ferfar)?",
      "How do I apply for crop insurance?",
    ],
    schemesTitle: "Farmer Welfare Schemes",
    schemesSubtitle: "Key farmer schemes from the Maharashtra and Central Governments",
    scheme1Title: "Namo Shetkari Mahasanman Nidhi",
    scheme1Desc: "Eligible farmer families receive ₹6,000/year (from the State Govt., in addition to PM-Kisan) directly to their bank account.",
    scheme1Tag: "₹6,000 / year",
    scheme2Title: "PM-Kisan Samman Nidhi",
    scheme2Desc: "Central Govt. direct benefit transfer (DBT) of ₹6,000/year to eligible farmers, in three installments.",
    scheme2Tag: "₹6,000 / year",
    scheme3Title: "₹1 Crop Insurance Scheme",
    scheme3Desc: "Insure your crop for just ₹1 — protection against loss from natural disasters, pests, and disease.",
    scheme3Tag: "Just ₹1",
    scheme4Title: "Well & Solar Farm Pump Scheme",
    scheme4Desc: "Government subsidy for irrigation wells and solar-powered agricultural pumps.",
    scheme4Tag: "Subsidy Scheme",
    schemeLearnMore: "Learn More",
    guideTitle: "Simple Steps for Citizens",
    guideSubtitle: "How to read a 7/12 extract and verify its digital signature",
    guideStep1Title: "Download the Extract",
    guideStep1Desc: "Get the official PDF extract by entering your survey number on the 'Bhu-Naksha' or 'Mahabhumi' portal.",
    guideStep2Title: "Check the Ownership Column",
    guideStep2Desc: "Verify the owner's name, account number, and area (hectare/are) in the top section of the extract.",
    guideStep3Title: "Read the 'Other Rights' Column",
    guideStep3Desc: "Any loan, encumbrance, or tenancy right appears in the 'Other Rights' column — always read this before a transaction.",
    guideStep4Title: "Verify the Digital Signature",
    guideStep4Desc: "Scan the QR code at the bottom of the extract to confirm it matches the record on the official server.",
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
 * BACKEND HELPERS — plain fetch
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

async function uploadDocumentForOcr(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE_URL}/api/ocr/scan`, { method: "POST", body: formData });
  if (!response.ok) throw new Error(`OCR request failed (${response.status})`);
  return response.json();
}

async function sendChatMessage(message, languageCode) {
  const response = await fetch(`${API_BASE_URL}/api/chat/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, language: languageCode }),
  });
  if (!response.ok) throw new Error(`Chat request failed (${response.status})`);
  return response.json();
}

async function queryLandRecord(surveyNumber) {
  const response = await fetch(
    `${API_BASE_URL}/api/records/query?survey_number=${encodeURIComponent(surveyNumber)}`
  );
  if (!response.ok) throw new Error(`Record lookup failed (${response.status})`);
  return response.json();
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
 * HEADER — BHUMIGRID branding (no "AI" in logo text)
 * ==========================================================================*/

function Header({ t, activeLanguage, onLanguageChange, onHelpClick }) {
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

        <div className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-white/70 p-1 backdrop-blur-md md:flex">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => onLanguageChange(lang.code)}
              className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors lang-devanagari ${
                lang.code === activeLanguage ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {lang.label}
            </button>
          ))}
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

      <div className="flex justify-center gap-1 border-t border-slate-200/60 bg-white/60 p-2 backdrop-blur-md md:hidden">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            type="button"
            onClick={() => onLanguageChange(lang.code)}
            className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-sm font-semibold lang-devanagari ${
              lang.code === activeLanguage ? "bg-slate-900 text-white" : "text-slate-600"
            }`}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </header>
  );
}

/* ============================================================================
 * HERO
 * ==========================================================================*/

function Hero({ t, onSearchSubmit }) {
  const [query, setQuery] = useState("");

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
            placeholder={t.heroSearchPlaceholder}
            className="min-h-[48px] flex-1 bg-transparent px-1 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none lang-devanagari"
          />
          <button
            type="button"
            onClick={() => onSearchSubmit("__voice__")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label="Voice input"
          >
            <Mic className="h-5 w-5" />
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
 * SCHEMES SECTION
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

function SchemesSection({ t }) {
  return (
    <section className="bg-[#F8FAFC] px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold text-slate-900 lang-devanagari sm:text-3xl">
            {t.schemesTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-500 lang-devanagari">{t.schemesSubtitle}</p>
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

/* ============================================================================
 * 7/12 & 8A MODAL — info + functional survey search
 * ==========================================================================*/

function Extract712Modal({ t, onClose }) {
  const [surveyNumber, setSurveyNumber] = useState("");
  const [status, setStatus] = useState("idle");
  const [record, setRecord] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSearch(e) {
    e.preventDefault();
    if (!surveyNumber.trim()) return;
    setStatus("loading");
    setErrorMessage("");
    try {
      const result = await queryLandRecord(surveyNumber.trim());
      setRecord(result);
      setStatus("done");
    } catch (err) {
      setErrorMessage(err?.message ?? "नोंद सापडली नाही.");
      setStatus("error");
    }
  }

  return (
    <FullscreenModal title={t.m1Title} closeLabel={t.close} accent="from-orange-400 to-amber-500" onClose={onClose}>
      <InfoBulletList points={t.m1Points} />
      <div className="mt-6 border-t border-slate-100 pt-6">
        <label className="block text-sm font-bold text-slate-700 lang-devanagari">{t.m1SearchLabel}</label>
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
            disabled={status === "loading"}
            className="flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-orange-400 to-amber-500 px-5 text-sm font-bold text-white disabled:opacity-50 lang-devanagari"
          >
            {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {t.searchButton}
          </button>
        </form>
        {status === "done" && record && (
          <pre className="mt-5 max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-700">
            {JSON.stringify(record, null, 2)}
          </pre>
        )}
        {status === "error" && <p className="mt-4 text-sm font-medium text-orange-600">{errorMessage}</p>}
      </div>
    </FullscreenModal>
  );
}

/* ============================================================================
 * E-FERFAR MODAL — informational only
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
 * BHU-NAKSHA MODAL — info + functional survey search
 * ==========================================================================*/

function BhuNakshaModal({ t, onClose }) {
  const [surveyNumber, setSurveyNumber] = useState("");
  const [status, setStatus] = useState("idle");
  const [record, setRecord] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSearch(e) {
    e.preventDefault();
    if (!surveyNumber.trim()) return;
    setStatus("loading");
    setErrorMessage("");
    try {
      const result = await queryLandRecord(surveyNumber.trim());
      setRecord(result);
      setStatus("done");
    } catch (err) {
      setErrorMessage(err?.message ?? "नोंद सापडली नाही.");
      setStatus("error");
    }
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
            disabled={status === "loading"}
            className="flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-indigo-400 to-blue-500 px-5 text-sm font-bold text-white disabled:opacity-50 lang-devanagari"
          >
            {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {t.searchButton}
          </button>
        </form>
        {status === "done" && record && (
          <pre className="mt-5 max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-700">
            {JSON.stringify(record, null, 2)}
          </pre>
        )}
        {status === "error" && <p className="mt-4 text-sm font-medium text-orange-600">{errorMessage}</p>}
      </div>
    </FullscreenModal>
  );
}

/* ============================================================================
 * OCR MODAL — info + functional scanner
 * ==========================================================================*/

function OcrModal({ t, onClose }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [resultText, setResultText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);

  async function handleFile(file) {
    if (!file) return;
    setSelectedFile(file);
    setStatus("uploading");
    setErrorMessage("");
    try {
      const result = await uploadDocumentForOcr(file);
      setResultText(result?.full_text ?? JSON.stringify(result, null, 2));
      setStatus("done");
    } catch (err) {
      setErrorMessage(err?.message ?? "Upload failed. Please try again.");
      setStatus("error");
    }
  }

  function resetFlow() {
    setSelectedFile(null);
    setStatus("idle");
    setResultText("");
    setErrorMessage("");
  }

  return (
    <FullscreenModal title={t.ocrModalTitle} closeLabel={t.close} accent="from-violet-400 to-purple-500" onClose={onClose}>
      <InfoBulletList points={t.m4Points} />

      <div className="mt-6 border-t border-slate-100 pt-6">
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
            className={`flex min-h-[200px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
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

        {status === "uploading" && (
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
            <p className="font-semibold text-slate-800 lang-devanagari">{t.ocrUploading}</p>
            <p className="max-w-xs truncate text-sm text-slate-500">{selectedFile?.name}</p>
          </div>
        )}

        {status === "done" && (
          <div className="flex flex-col gap-3">
            <h3 className="font-display font-bold text-slate-900 lang-devanagari">{t.ocrResultTitle}</h3>
            <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-700">
              {resultText}
            </pre>
            <button
              type="button"
              onClick={resetFlow}
              className="mt-1 inline-flex items-center gap-2 self-start rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 lang-devanagari"
            >
              <RotateCcw className="h-4 w-4" />
              {t.ocrRetry}
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-center">
            <p className="text-sm font-medium text-orange-600">{errorMessage}</p>
            <button
              type="button"
              onClick={resetFlow}
              className="rounded-full bg-gradient-to-r from-violet-500 to-purple-500 px-5 py-2.5 text-sm font-bold text-white lang-devanagari"
            >
              {t.ocrRetry}
            </button>
          </div>
        )}
      </div>
    </FullscreenModal>
  );
}

/* ============================================================================
 * CHAT MODAL
 * ==========================================================================*/

function ChatModal({ t, languageCode, initialMessage, onClose }) {
  const [messages, setMessages] = useState([{ role: "assistant", text: t.chatSubtitle }]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef(null);
  const initialSentRef = useRef(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function handleSend(text) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setIsSending(true);
    try {
      const response = await sendChatMessage(trimmed, languageCode);
      const answerText = response?.answer ?? response?.message ?? JSON.stringify(response);
      setMessages((prev) => [...prev, { role: "assistant", text: answerText }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "सेवा उपलब्ध नाही. कृपया पुन्हा प्रयत्न करा." }]);
    } finally {
      setIsSending(false);
    }
  }

  useEffect(() => {
    if (initialMessage && initialMessage !== "__voice__" && !initialSentRef.current) {
      initialSentRef.current = true;
      handleSend(initialMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage]);

  function toggleMic() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || isListening) {
      setIsListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = languageCode === "en" ? "en-IN" : languageCode === "mr" ? "mr-IN" : "hi-IN";
    recognition.onresult = (e) => setInput(e.results[0]?.[0]?.transcript ?? "");
    recognition.onend = () => setIsListening(false);
    recognition.start();
    setIsListening(true);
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
              <div
                className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed lang-devanagari ${
                  msg.role === "user" ? "bg-gradient-to-r from-indigo-500 to-blue-500 text-white" : "bg-slate-100 text-slate-800"
                }`}
              >
                {msg.text}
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
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 lang-devanagari"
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
              onClick={toggleMic}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                isListening ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Mic className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chatPlaceholder}
              className="min-h-[44px] flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 lang-devanagari"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 text-white disabled:opacity-40"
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
            <Languages className="h-8 w-8 text-sky-600" />
            <div>
              <p className="font-display text-2xl font-extrabold text-slate-900">3</p>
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
  const [activeLanguage, setActiveLanguage] = useState("mr");
  const [activeOverlay, setActiveOverlay] = useState(null); // "712" | "ferfar" | "map" | "ocr" | "chat" | null
  const [chatInitialMessage, setChatInitialMessage] = useState("");

  const t = translations[activeLanguage];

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
      <Header t={t} activeLanguage={activeLanguage} onLanguageChange={setActiveLanguage} onHelpClick={openChat} />

      <Hero t={t} onSearchSubmit={handleHeroSearch} />

      <CoreServicesGrid
        t={t}
        onOpen712={() => setActiveOverlay("712")}
        onOpenFerfar={() => setActiveOverlay("ferfar")}
        onOpenMap={() => setActiveOverlay("map")}
        onOpenOcr={() => setActiveOverlay("ocr")}
      />

      <SchemesSection t={t} />
      <HowToGuideSection t={t} />
      <Footer t={t} />

      <FloatingChatButton onClick={openChat} />

      {activeOverlay === "712" && <Extract712Modal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "ferfar" && <FerfarModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "map" && <BhuNakshaModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "ocr" && <OcrModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "chat" && (
        <ChatModal
          t={t}
          languageCode={activeLanguage}
          initialMessage={chatInitialMessage}
          onClose={() => setActiveOverlay(null)}
        />
      )}
    </div>
  );
}