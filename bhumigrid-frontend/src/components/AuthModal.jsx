import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Phone,
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Sparkles,
  User,
  Eye,
  EyeOff,
  Building2,
  Check,
  Smartphone,
  ChevronRight,
  MapPin,
  ExternalLink,
} from "lucide-react";
import {
  createFarmerId,
  getFarmerById,
  getFarmerStats,
  recordFarmerAuthEvent,
} from "../api/chatApi";

/**
 * 36 Maharashtra Districts (Bilingual mr/en)
 */
const MAHARASHTRA_DISTRICTS = [
  { id: "pune", mr: "पुणे", en: "Pune" },
  { id: "nashik", mr: "नाशिक", en: "Nashik" },
  { id: "csn", mr: "छत्रपती संभाजीनगर", en: "Chhatrapati Sambhajinagar" },
  { id: "nagpur", mr: "नागपूर", en: "Nagpur" },
  { id: "thane", mr: "ठाणे", en: "Thane" },
  { id: "kolhapur", mr: "कोल्हापूर", en: "Kolhapur" },
  { id: "solapur", mr: "सोलापूर", en: "Solapur" },
  { id: "satara", mr: "सातारा", en: "Satara" },
  { id: "ahilyanagar", mr: "अहिल्यानगर (अहमदनगर)", en: "Ahilyanagar" },
  { id: "sangli", mr: "सांगली", en: "Sangli" },
  { id: "jalgaon", mr: "जळगाव", en: "Jalgaon" },
  { id: "amravati", mr: "अमरावती", en: "Amravati" },
  { id: "nanded", mr: "नांदेड", en: "Nanded" },
  { id: "latur", mr: "लातूर", en: "Latur" },
  { id: "raigad", mr: "रायगड", en: "Raigad" },
  { id: "ratnagiri", mr: "रत्नागिरी", en: "Ratnagiri" },
  { id: "sindhudurg", mr: "सिंधुदुर्ग", en: "Sindhudurg" },
  { id: "palghar", mr: "पालघर", en: "Palghar" },
  { id: "beed", mr: "बीड", en: "Beed" },
  { id: "jalna", mr: "जालना", en: "Jalna" },
  { id: "parbhani", mr: "परभणी", en: "Parbhani" },
  { id: "dharashiv", mr: "धाराशिव (उस्मानाबाद)", en: "Dharashiv" },
  { id: "hingoli", mr: "हिंगोली", en: "Hingoli" },
  { id: "buldhana", mr: "बुलढाणा", en: "Buldhana" },
  { id: "akola", mr: "अकोला", en: "Akola" },
  { id: "washim", mr: "वाशिम", en: "Washim" },
  { id: "yavatmal", mr: "यवतमाळ", en: "Yavatmal" },
  { id: "wardha", mr: "वर्धा", en: "Wardha" },
  { id: "chandrapur", mr: "चंद्रपूर", en: "Chandrapur" },
  { id: "gadchiroli", mr: "गडचिरोली", en: "Gadchiroli" },
  { id: "bhandara", mr: "भंडारा", en: "Bhandara" },
  { id: "gondia", mr: "गोंदिया", en: "Gondia" },
  { id: "dhule", mr: "धुळे", en: "Dhule" },
  { id: "nandurbar", mr: "नंदुरबार", en: "Nandurbar" },
  { id: "mumbai_suburban", mr: "मुंबई उपनगर", en: "Mumbai Suburban" },
  { id: "mumbai_city", mr: "मुंबई शहर", en: "Mumbai City" },
];

/**
 * Pre-configured Maharashtra Citizen personas for instant demo testing
 */
const DEMO_CITIZENS = [
  {
    id: "MH-PUN-14203",
    name: "Ramchandra Patil",
    nameMr: "श्री. रामचंद्र पाटील",
    initials: "RP",
    phone: "+91 98234 56789",
    email: "ramchandra.patil@agri.mahabhumi.gov.in",
    role: "शेतकरी खातेदार / Farmer",
    district: "पुणे (Pune)",
    taluka: "हवेली (Haveli)",
    village: "वाघोली (Wagholi)",
    surveyNo: "142/3A",
    khataNo: "खाते क्र. 492",
    landArea: "2.40 हेक्टर",
    verified: true,
    verifiedBy: "MahaOnline profile",
    schemeBeneficiary: "नमो शेतकरी महासन्मान निधी + PM-Kisan",
  },
  {
    id: "MH-NSK-88192",
    name: "Sunita Jadhav",
    nameMr: "श्रीमती सुनीता जाधव",
    initials: "SJ",
    phone: "+91 94220 12345",
    email: "sunita.jadhav@agri.mahabhumi.gov.in",
    role: "शेतकरी व योजना लाभार्थी",
    district: "नाशिक (Nashik)",
    taluka: "निफाड (Niphad)",
    village: "लासलगाव (Lasalgaon)",
    surveyNo: "88/1B",
    khataNo: "खाते क्र. 318",
    landArea: "1.85 हेक्टर",
    verified: true,
    verifiedBy: "MahaOnline profile",
    schemeBeneficiary: "१ रुपयात पीक विमा + सौर कृषी पंप",
  },
  {
    id: "MH-SAT-45012",
    name: "Vitthal Shinde",
    nameMr: "श्री. विठ्ठल शिंदे",
    initials: "VS",
    phone: "+91 97654 98765",
    email: "vitthal.shinde@citizen.maha.gov.in",
    role: "नागरिक / जमीन मालक",
    district: "सातारा (Satara)",
    taluka: "कराड (Karad)",
    village: "कराड गाव (Karad Town)",
    surveyNo: "45/2",
    khataNo: "खाते क्र. 104",
    landArea: "0.95 हेक्टर",
    verified: true,
    verifiedBy: "Demo profile",
    schemeBeneficiary: "ई-फेरफार नोंदणी अर्जदार",
  },
];

/* Official Google "G" Icon */
function GoogleIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

/* Maharashtra Government Seal / Aaple Sarkar Emblem */
function AapleSarkarIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="#ea580c" strokeWidth="2" fill="#fff7ed" />
      <path
        d="M12 5v14M5 12h14"
        stroke="#ea580c"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="4" fill="#ea580c" />
    </svg>
  );
}

export default function AuthModal({
  isOpen,
  initialMode = "signin", // "signin" | "signup"
  onClose,
  onAuthSuccess,
  onOpenQuiz,
  lang = "mr",
}) {
  const isMr = lang === "mr";
  const [activeTab, setActiveTab] = useState(initialMode === "signup" ? "signup" : "signin");

  // Keep activeTab synced if initialMode changes
  useEffect(() => {
    setActiveTab(initialMode === "signup" ? "signup" : "signin");
  }, [initialMode]);

  // Sign In tab state
  const [signInIdentifier, setSignInIdentifier] = useState("");
  const [signInStep, setSignInStep] = useState("input"); // "input" | "otp"
  const [signInOtp, setSignInOtp] = useState("");
  const [signInMethod, setSignInMethod] = useState("otp");
  const [farmerId, setFarmerId] = useState("");

  // Sign Up tab state
  const [fullName, setFullName] = useState("");
  const [district, setDistrict] = useState("pune");
  const [signUpMobile, setSignUpMobile] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [registrationName, setRegistrationName] = useState("");
  const [registrationDistrict, setRegistrationDistrict] = useState("pune");
  const [registrationTaluka, setRegistrationTaluka] = useState("");
  const [registrationVillage, setRegistrationVillage] = useState("");
  const [registrationNote, setRegistrationNote] = useState("");
  const [createdFarmer, setCreatedFarmer] = useState(null);
  const [farmerIdCopied, setFarmerIdCopied] = useState(false);

  // Common UI states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successUser, setSuccessUser] = useState(null);
  const [resendTimer, setResendTimer] = useState(30);
  const timerRef = useRef(null);
  const [farmerStats, setFarmerStats] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    getFarmerStats()
      .then((stats) => {
        if (!cancelled) setFarmerStats(stats);
      })
      .catch(() => {
        if (!cancelled) setFarmerStats(null);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Keyboard accessibility
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Resend OTP Countdown
  useEffect(() => {
    if (signInStep === "otp" && resendTimer > 0) {
      timerRef.current = setTimeout(() => setResendTimer((t) => t - 1), 1000);
    }
    return () => clearTimeout(timerRef.current);
  }, [signInStep, resendTimer]);

  if (!isOpen) return null;

  function clearErrors() {
    setErrorMessage("");
  }

  // --- SSO: Google Login ---
  function handleGoogleSSO() {
    clearErrors();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const googleUser = {
        id: "GOOG-CITIZEN-99120",
        name: "Sanjay Deshmukh",
        nameMr: "श्री. संजय देशमुख",
        initials: "SD",
        phone: "+91 98221 44556",
        email: "sanjay.deshmukh@gmail.com",
        role: "नागरिक / शेतकरी",
        district: "पुणे (Pune)",
        taluka: "बारामती (Baramati)",
        village: "माळेगाव (Malegaon)",
        surveyNo: "214/1",
        khataNo: "खाते क्र. 182",
        landArea: "1.75 हेक्टर",
        verified: true,
        verifiedBy: "Google OAuth 2.0 Verified",
        loginMethod: "Google SSO",
      };
      completeAuth(googleUser);
    }, 800);
  }

  // --- SSO: Aaple Sarkar Portal SSO ---
  function handleAapleSarkarSSO() {
    clearErrors();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const aapleUser = {
        id: "MAHA-GOV-55102",
        name: "Ramchandra Patil",
        nameMr: "श्री. रामचंद्र पाटील",
        initials: "RP",
        phone: "+91 98234 56789",
        email: "ramchandra.patil@agri.mahabhumi.gov.in",
        role: "शेतकरी खातेदार / Farmer",
        district: "पुणे (Pune)",
        taluka: "हवेली (Haveli)",
        village: "वाघोली (Wagholi)",
        surveyNo: "142/3A",
        khataNo: "खाते क्र. 492",
        landArea: "2.40 हेक्टर",
        verified: true,
        verifiedBy: "आपले सरकार (MahaOnline e-Pramaan SSO)",
        loginMethod: "Aaple Sarkar Portal SSO",
      };
      completeAuth(aapleUser);
    }, 800);
  }

  // --- SIGN IN FLOW: Request OTP ---
  function handleRequestSignInOtp(e) {
    e?.preventDefault();
    clearErrors();

    const clean = signInIdentifier.trim();
    if (!clean) {
      setErrorMessage(
        isMr
          ? "कृपया मोबाइल क्रमांक किंवा ईमेल प्रविष्ट करा."
          : "Please enter your mobile number or email."
      );
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSignInStep("otp");
      setSignInOtp("789123"); // Default demo OTP
      setResendTimer(30);
    }, 600);
  }

  // --- SIGN IN FLOW: Verify OTP ---
  function handleVerifySignInOtp(e) {
    e?.preventDefault();
    clearErrors();

    if (signInOtp.trim().length !== 6) {
      setErrorMessage(isMr ? "कृपया ६ अंकी ओटीपी टाका." : "Please enter the 6-digit OTP.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const isNumber = /^\d+$/.test(signInIdentifier.replace(/\D/g, ""));
      const user = {
        ...DEMO_CITIZENS[0],
        phone: isNumber ? `+91 ${signInIdentifier.slice(-10)}` : DEMO_CITIZENS[0].phone,
        email: isNumber ? DEMO_CITIZENS[0].email : signInIdentifier,
        loginMethod: "Mobile/Email OTP",
      };
      completeAuth(user);
    }, 800);
  }

  async function handleFarmerIdSignIn(e) {
    e.preventDefault();
    if (isLoading) return;

    const normalizedId = farmerId.trim().toUpperCase();
    if (!normalizedId) return;

    clearErrors();
    setFarmerId(normalizedId);
    setIsLoading(true);

    try {
      const farmer = await getFarmerById(normalizedId);
      const details = farmer.details ?? farmer;
      const farmerName = details.farmer_name ?? farmer.farmer_name;

      completeAuth({
        ...farmer,
        id: farmer.farmer_id,
        farmer_id: farmer.farmer_id,
        name: farmerName,
        nameMr: farmerName,
        farmer_name: farmerName,
        village: details.village ?? farmer.village,
        taluka: details.taluka ?? farmer.taluka,
        district: details.district ?? farmer.district,
        eligibility: farmer.eligibility,
        verifiedBy: "Unique Farmer ID",
        loginMethod: "Unique Farmer ID",
      });
    } catch (error) {
      recordFarmerAuthEvent({
        farmerId: normalizedId,
        loginMethod: "Unique Farmer ID",
        status: error.status === 404 ? "not_found" : "error",
      }).catch(() => {});
      setErrorMessage(
        error.status === 404
          ? "हा शेतकरी आयडी सापडला नाही / Farmer ID not found. Please check and try again."
          : error.code === "BACKEND_OFFLINE"
            ? "सर्व्हरशी संपर्क होऊ शकला नाही / Cannot reach backend server. Please try again."
            : "साइन इन करता आले नाही / Sign-in failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateFarmerId(e) {
    e.preventDefault();
    if (isLoading) return;

    clearErrors();
    setCreatedFarmer(null);
    setFarmerIdCopied(false);
    setIsLoading(true);

    try {
      const selectedDistrict = MAHARASHTRA_DISTRICTS.find(
        (item) => item.id === registrationDistrict,
      );
      const farmer = await createFarmerId({
        farmer_name: registrationName.trim(),
        district: selectedDistrict?.en ?? registrationDistrict,
        taluka: registrationTaluka.trim(),
        village: registrationVillage.trim(),
        land_crop_note: registrationNote.trim() || undefined,
      });
      setCreatedFarmer(farmer);
    } catch (error) {
      setErrorMessage(
        error.code === "BACKEND_OFFLINE"
          ? "सर्व्हरशी संपर्क होऊ शकला नाही / Cannot reach backend server. Please try again."
          : error.status === 422
            ? "कृपया आवश्यक माहिती तपासा / Please check the required details."
            : "आयडी तयार करता आला नाही / Could not create Farmer ID. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function copyCreatedFarmerId() {
    try {
      await navigator.clipboard.writeText(createdFarmer.farmer_id);
      setFarmerIdCopied(true);
    } catch {
      setErrorMessage(
        "आयडी कॉपी करता आला नाही / Could not copy ID. Please select and copy it.",
      );
    }
  }

  function continueWithCreatedFarmer() {
    const details = createdFarmer.details;
    completeAuth({
      ...createdFarmer,
      id: createdFarmer.farmer_id,
      farmer_id: createdFarmer.farmer_id,
      name: details.farmer_name,
      nameMr: details.farmer_name,
      farmer_name: details.farmer_name,
      village: details.village,
      taluka: details.taluka,
      district: details.district,
      eligibility: createdFarmer.eligibility,
      verifiedBy: "Unique Farmer ID",
      loginMethod: "New Farmer ID",
    });
  }

  // --- SIGN UP FLOW: Create Account ---
  function handleCreateAccount(e) {
    e?.preventDefault();
    clearErrors();

    if (!fullName.trim() || fullName.trim().length < 3) {
      setErrorMessage(isMr ? "कृपया आपले पूर्ण नाव प्रविष्ट करा." : "Please enter your full name.");
      return;
    }
    const cleanMobile = signUpMobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      setErrorMessage(
        isMr
          ? "कृपया १० अंकी वैध मोबाइल क्रमांक टाका."
          : "Please enter a valid 10-digit mobile number."
      );
      return;
    }
    if (!signUpPassword || signUpPassword.length < 6) {
      setErrorMessage(
        isMr ? "पासवर्ड किमान ६ अक्षरांचा असावा." : "Password must be at least 6 characters."
      );
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const distObj = MAHARASHTRA_DISTRICTS.find((d) => d.id === district);
      const initials = fullName
        .split(" ")
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "MH";

      const newUser = {
        id: `MH-REG-${Math.floor(10000 + Math.random() * 90000)}`,
        name: fullName,
        nameMr: fullName,
        initials: initials,
        phone: `+91 ${cleanMobile}`,
        email: `${cleanMobile}@citizen.mahabhumi.gov.in`,
        role: "नोंदणीकृत नागरिक / Registered Citizen",
        district: isMr ? distObj?.mr : distObj?.en,
        taluka: isMr ? `${distObj?.mr} मुख्यालय` : `${distObj?.en} HQ`,
        village: isMr ? "मुख्य गाव" : "Main Village",
        surveyNo: "Pending Linking",
        landArea: "--",
        verified: true,
        verifiedBy: "महाराष्ट्र शासन नवीन नागरिक नोंदणी",
        loginMethod: "New Account Registration",
      };
      completeAuth(newUser);
    }, 900);
  }

  // --- Complete Auth & Close ---
  function completeAuth(userData) {
    setSuccessUser(userData);
    setTimeout(() => {
      const methodName = userData.loginMethod || "";
      let loginMethod = "Demo";
      if (methodName === "Unique Farmer ID") loginMethod = "Unique Farmer ID";
      else if (methodName === "New Farmer ID") loginMethod = "New Farmer ID";
      else if (methodName.includes("OTP")) loginMethod = "OTP";
      else if (methodName.includes("Google")) loginMethod = "Google";
      else if (methodName.includes("Sarkar")) loginMethod = "SSO";

      recordFarmerAuthEvent({
        farmerId: userData.farmer_id || userData.id,
        loginMethod,
        status: "success",
      }).catch(() => {});

      onAuthSuccess(userData);
      onClose();
    }, 1100);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-md transition-all duration-300 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      {/* Modal Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white/90 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] backdrop-blur-2xl transition-all"
      >
        {/* Background Light Glow Orbs */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-60 w-60 rounded-full bg-emerald-400/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-60 w-60 rounded-full bg-teal-400/20 blur-3xl" />

        {/* Modal Top Header */}
        <div className="relative border-b border-slate-200/80 px-6 py-4 bg-gradient-to-r from-emerald-50/70 via-white/80 to-teal-50/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 shadow-md shadow-emerald-600/20 text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-sans text-base font-bold text-slate-900">
                    BhumiGrid AI
                  </span>
                  <span className="rounded-full bg-emerald-100/90 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-300/60">
                    {isMr ? "नागरिक पोर्टल" : "Citizen Portal"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {isMr
                    ? "महाराष्ट्र शासन • ई-प्रमाण व महा-ऑनलाइन"
                    : "Govt. of Maharashtra • e-Pramaan SSO"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={isMr ? "बंद करा" : "Close"}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* SUCCESS CELEBRATION */}
        {successUser ? (
          <div className="relative px-6 py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner animate-bounce">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h3 className="mt-4 font-sans text-xl font-bold text-slate-900">
              {isMr ? "प्रवेश यशस्वी झाला!" : "Authentication Successful!"}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {isMr ? "आपले स्वागत आहे" : "Welcome"},{" "}
              <span className="font-semibold text-emerald-700">
                {isMr ? successUser.nameMr : successUser.name}
              </span>
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>{successUser.verifiedBy}</span>
            </div>
          </div>
        ) : (
          <div className="relative px-6 py-5 max-h-[82vh] overflow-y-auto">
            {/* DUAL TAB SELECTOR (Sign In vs Create New Account) */}
            <div className="relative flex rounded-2xl bg-slate-100/90 p-1.5 text-xs font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("signin");
                  clearErrors();
                }}
                className={`relative z-10 flex-1 py-2 text-center transition-all duration-200 rounded-xl ${
                  activeTab === "signin"
                    ? "bg-white text-slate-900 font-bold shadow-sm"
                    : "hover:text-slate-900"
                }`}
              >
                {isMr ? "साइन इन (Sign In)" : "Sign In"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("signup");
                  clearErrors();
                }}
                className={`relative z-10 flex-1 py-2 text-center transition-all duration-200 rounded-xl ${
                  activeTab === "signup"
                    ? "bg-white text-slate-900 font-bold shadow-sm"
                    : "hover:text-slate-900"
                }`}
              >
                {isMr ? "नवीन खाते तयार करा (Register)" : "Create New Account"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("farmerCreate");
                  setCreatedFarmer(null);
                  clearErrors();
                }}
                className={`relative z-10 flex-1 py-2 text-center transition-all duration-200 rounded-xl ${
                  activeTab === "farmerCreate"
                    ? "bg-white text-slate-900 font-bold shadow-sm"
                    : "hover:text-slate-900"
                }`}
              >
                {isMr ? "शेतकरी आयडी तयार करा" : "Create Farmer ID"}
              </button>
            </div>

            {farmerStats && (
              <div
                className="mt-3 grid grid-cols-3 gap-2"
                aria-label={isMr ? "शेतकरी आयडी आकडेवारी" : "Farmer ID telemetry"}
              >
                {[
                  {
                    value: farmerStats.total_ids_created,
                    mr: "एकूण आयडी",
                    en: "Total IDs Ready",
                  },
                  {
                    value: farmerStats.total_logins,
                    mr: "एकूण लॉगिन",
                    en: "Total Logins",
                  },
                  {
                    value: farmerStats.unique_farmers_logged_in,
                    mr: "अद्वितीय शेतकरी",
                    en: "Unique Farmers",
                  },
                ].map((item) => (
                  <div
                    key={item.en}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-2 py-2 text-center"
                  >
                    <p className="text-sm font-bold text-emerald-700">
                      {item.value ?? 0}
                    </p>
                    <p className="text-[9px] leading-tight text-slate-500">
                      {isMr ? item.mr : item.en}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* SSO BUTTONS SECTION */}
            <div className="mt-4 space-y-2.5">
              {/* Google SSO */}
              <button
                type="button"
                onClick={handleGoogleSSO}
                disabled={isLoading}
                className="group flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] disabled:opacity-60"
              >
                <GoogleIcon className="h-4 w-4 shrink-0" />
                <span>Continue with Google</span>
              </button>

              {/* Aaple Sarkar Portal SSO */}
              <button
                type="button"
                onClick={handleAapleSarkarSSO}
                disabled={isLoading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-2.5 text-xs font-bold text-amber-950 shadow-sm transition-all hover:bg-amber-100/70 hover:border-amber-300 active:scale-[0.99] disabled:opacity-60"
              >
                <AapleSarkarIcon className="h-4 w-4 shrink-0" />
                <span>
                  {isMr
                    ? "महाराष्ट्राचे आपले सरकार Portal SSO"
                    : "Continue with Aaple Sarkar Portal SSO"}
                </span>
              </button>
            </div>

            {/* SEPARATOR */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white/90 px-3 text-slate-400 font-medium text-[11px] tracking-wider">
                  {isMr ? "किंवा माहितीसह पुढे जा" : "or continue with details"}
                </span>
              </div>
            </div>

            {/* Error Message Box */}
            {errorMessage && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50/90 p-3 text-xs text-rose-700 animate-fadeIn">
                {errorMessage}
              </div>
            )}

            {/* TAB 1: SIGN IN (Mobile / Email + OTP) */}
            {activeTab === "signin" && (
              <div className="space-y-4">
                <div
                  className="flex rounded-xl bg-slate-100 p-1"
                  role="tablist"
                  aria-label={isMr ? "साइन इन पद्धत" : "Sign-in method"}
                >
                  {[
                    {
                      id: "farmerId",
                      label: isMr ? "शेतकरी आयडी" : "Farmer ID",
                    },
                    {
                      id: "otp",
                      label: isMr ? "मोबाईल / ओटीपी" : "Mobile / OTP",
                    },
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      role="tab"
                      aria-selected={signInMethod === method.id}
                      onClick={() => {
                        setSignInMethod(method.id);
                        clearErrors();
                      }}
                      className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                        signInMethod === method.id
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>

                {signInMethod === "farmerId" ? (
                  <form
                    onSubmit={handleFarmerIdSignIn}
                    className="space-y-3"
                  >
                    <label className="block text-xs font-semibold text-slate-700">
                      {isMr ? "युनिक शेतकरी आयडी" : "Unique Farmer ID"}
                      <input
                        type="text"
                        value={farmerId}
                        onChange={(event) => {
                          setFarmerId(event.target.value.toUpperCase());
                          clearErrors();
                        }}
                        placeholder="उदा. MH-PUN-2026-4A9K2B"
                        autoComplete="off"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3.5 text-sm font-sans text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={isLoading || !farmerId.trim()}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:from-emerald-700 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.99]"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <span>Sign In with Farmer ID →</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("farmerCreate");
                        setCreatedFarmer(null);
                        clearErrors();
                      }}
                      className="w-full text-center text-xs font-medium text-emerald-700 hover:underline"
                    >
                      आयडी नाही का? नवीन आयडी तयार करा / Don&apos;t have an ID? Create one
                    </button>
                  </form>
                ) : signInStep === "input" ? (
                  <form onSubmit={handleRequestSignInOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isMr
                          ? "मोबाइल क्रमांक किंवा अधिकृत ईमेल"
                          : "Mobile Number or Email"}
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          value={signInIdentifier}
                          onChange={(e) => {
                            setSignInIdentifier(e.target.value);
                            clearErrors();
                          }}
                          placeholder={
                            isMr ? "उदा. 9823456789 किंवा citizen@gov.in" : "e.g. 9823456789 or citizen@gov.in"
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm font-sans text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                          autoFocus
                        />
                        <Smartphone className="absolute right-3 h-4 w-4 text-slate-400" />
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {isMr
                          ? "लॉगिन करण्यासाठी तात्काळ ६ अंकी ओटीपी पाठवला जाईल."
                          : "A 6-digit one-time password (OTP) will be sent instantly."}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || !signInIdentifier.trim()}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <span>{isMr ? "ओटीपी मागवा" : "Request OTP"}</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifySignInOtp} className="space-y-4 animate-fadeIn">
                    {/* Demo OTP Box */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-2.5 flex items-center justify-between">
                      <div className="text-xs text-emerald-900">
                        <span className="font-semibold">
                          {isMr ? "चाचणी ओटीपी: " : "Demo OTP: "}
                        </span>
                        <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-emerald-300">
                          789123
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSignInOtp("789123")}
                        className="text-xs font-bold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                      >
                        {isMr ? "ऑटो-फिल करा" : "Auto-fill"}
                      </button>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">
                          {isMr ? "६ अंकी ओटीपी टाका" : "Enter 6-Digit OTP"}
                        </label>
                        <button
                          type="button"
                          onClick={() => setSignInStep("input")}
                          className="text-[11px] text-emerald-600 hover:underline"
                        >
                          {isMr ? "नंबर बदला" : "Change input"}
                        </button>
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        value={signInOtp}
                        onChange={(e) => {
                          setSignInOtp(e.target.value.replace(/\D/g, ""));
                          clearErrors();
                        }}
                        placeholder="••••••"
                        className="w-full text-center tracking-[0.5em] text-lg font-mono rounded-xl border border-slate-300 bg-white py-2.5 text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        autoFocus
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {resendTimer > 0 ? (
                          <span>
                            {isMr ? "पुन्हा पाठवण्यासाठी: " : "Resend in: "}
                            <strong className="font-mono text-slate-700">{resendTimer}s</strong>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleRequestSignInOtp}
                            className="font-semibold text-emerald-600 hover:underline"
                          >
                            {isMr ? "ओटीपी पुन्हा पाठवा" : "Resend OTP"}
                          </button>
                        )}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || signInOtp.length !== 6}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 active:scale-[0.99]"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <span>{isMr ? "पडताळणी करा व साइन इन व्हा" : "Verify & Sign In"}</span>
                          <Check className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* Quick 1-Click Demo Citizen Profiles */}
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-500 mb-2">
                    {isMr ? "⚡ जलद चाचणी नागरिक खाती (Demo):" : "⚡ Instant Demo Farmer Profiles:"}
                  </p>
                  <div className="space-y-1.5">
                    {DEMO_CITIZENS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          clearErrors();
                          setIsLoading(true);
                          setTimeout(() => {
                            setIsLoading(false);
                            completeAuth(c);
                          }, 400);
                        }}
                        className="group flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-left transition-all hover:border-emerald-400 hover:bg-emerald-50/60"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white text-[11px] font-bold">
                            {c.initials}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                              {isMr ? c.nameMr : c.name}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {c.village}, {c.taluka} • {c.surveyNo}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-600" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CREATE NEW ACCOUNT (Sign Up) */}
            {activeTab === "signup" && (
              <form onSubmit={handleCreateAccount} className="space-y-3.5">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isMr ? "पूर्ण नाव (Full Name)" : "Full Name"}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearErrors();
                      }}
                      placeholder={isMr ? "उदा. तुकाराम बबन कदम" : "e.g. Tukaram Baban Kadam"}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      autoFocus
                    />
                    <User className="absolute right-3 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                {/* Maharashtra District Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isMr ? "महाराष्ट्र जिल्हा (Maharashtra District)" : "Maharashtra District"}
                  </label>
                  <div className="relative flex items-center">
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    >
                      {MAHARASHTRA_DISTRICTS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {isMr ? `${d.mr} (${d.en})` : `${d.en} - ${d.mr}`}
                        </option>
                      ))}
                    </select>
                    <MapPin className="absolute right-3 h-4 w-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isMr ? "मोबाइल क्रमांक (Mobile Number)" : "Mobile Number"}
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 flex items-center gap-1 text-xs font-bold text-slate-500 border-r border-slate-200 pr-2">
                      🇮🇳 +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={signUpMobile}
                      onChange={(e) => {
                        setSignUpMobile(e.target.value.replace(/\D/g, ""));
                        clearErrors();
                      }}
                      placeholder="98XXXXXXXX"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-20 pr-4 text-sm font-mono tracking-wider text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isMr ? "सुरक्षित पासवर्ड (Password)" : "Set Password"}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={signUpPassword}
                      onChange={(e) => {
                        setSignUpPassword(e.target.value);
                        clearErrors();
                      }}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Agreement */}
                <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    {isMr
                      ? "नोंदणी करून मी महाराष्ट्र शासन डेटा सुरक्षा व ई-प्रमाण धोरणाशी सहमत आहे."
                      : "By creating an account, I agree to the Govt. of Maharashtra Data Privacy Policy."}
                  </span>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isLoading || !fullName.trim() || signUpMobile.length < 10}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 active:scale-[0.99]"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>{isMr ? "खाते तयार करा व प्रवेश करा" : "Create Account & Sign In"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {activeTab === "farmerCreate" && (
              <div className="mt-4 space-y-4">
                {createdFarmer ? (
                  <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                    <div className="text-center">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                      <h3 className="mt-2 text-base font-bold text-emerald-900">
                        {createdFarmer.is_existing
                          ? "शेतकरी आयडी आधीपासून उपलब्ध / Farmer ID already exists"
                          : "नवीन शेतकरी आयडी तयार झाला / Farmer ID created"}
                      </h3>
                    </div>
                    <p className="rounded-xl border border-emerald-200 bg-white px-3 py-3 text-center font-mono text-lg font-bold tracking-wide text-slate-900">
                      {createdFarmer.farmer_id}
                    </p>
                    <button
                      type="button"
                      onClick={copyCreatedFarmerId}
                      className="w-full rounded-xl border border-emerald-300 bg-white py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                    >
                      {farmerIdCopied
                        ? "कॉपी झाला / Copied"
                        : "आयडी कॉपी करा / Copy ID"}
                    </button>
                    <button
                      type="button"
                      onClick={continueWithCreatedFarmer}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:from-emerald-700 hover:to-teal-700"
                    >
                      पोर्टलवर पुढे जा / Continue to Portal
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {isMr
                          ? "झटपट शेतकरी आयडी नोंदणी"
                          : "Quick Farmer ID Registration"}
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {isMr
                          ? "आधार किंवा सरकारी ओळखपत्र आवश्यक नाही."
                          : "No Aadhaar or government ID required."}
                      </p>
                    </div>
                    <form
                      onSubmit={handleCreateFarmerId}
                      className="space-y-3"
                    >
                      <label className="block text-xs font-semibold text-slate-700">
                        {isMr ? "शेतकऱ्याचे नाव" : "Farmer Name"}
                        <input
                          required
                          maxLength={200}
                          value={registrationName}
                          onChange={(event) => {
                            setRegistrationName(event.target.value);
                            clearErrors();
                          }}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        />
                      </label>
                      <label className="block text-xs font-semibold text-slate-700">
                        {isMr ? "जिल्हा" : "District"}
                        <select
                          value={registrationDistrict}
                          onChange={(event) =>
                            setRegistrationDistrict(event.target.value)
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        >
                          {MAHARASHTRA_DISTRICTS.map((item) => (
                            <option key={item.id} value={item.id}>
                              {isMr ? `${item.mr} (${item.en})` : item.en}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="block text-xs font-semibold text-slate-700">
                          {isMr ? "तालुका" : "Taluka"}
                          <input
                            required
                            maxLength={100}
                            value={registrationTaluka}
                            onChange={(event) =>
                              setRegistrationTaluka(event.target.value)
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                          />
                        </label>
                        <label className="block text-xs font-semibold text-slate-700">
                          {isMr ? "गाव" : "Village"}
                          <input
                            required
                            maxLength={100}
                            value={registrationVillage}
                            onChange={(event) =>
                              setRegistrationVillage(event.target.value)
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                          />
                        </label>
                      </div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {isMr
                          ? "जमीन / पिकाची नोंद (ऐच्छिक)"
                          : "Land / crop note (optional)"}
                        <textarea
                          maxLength={500}
                          value={registrationNote}
                          onChange={(event) =>
                            setRegistrationNote(event.target.value)
                          }
                          rows={2}
                          className="mt-1 w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={
                          isLoading ||
                          !registrationName.trim() ||
                          !registrationTaluka.trim() ||
                          !registrationVillage.trim()
                        }
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          "शेतकरी आयडी तयार करा / Create Farmer ID"
                        )}
                      </button>
                    </form>
                    <div className="relative py-1">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-white px-3 text-[10px] uppercase tracking-wide text-slate-400">
                          {isMr ? "किंवा" : "or"}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenQuiz}
                      className="w-full rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      पात्रता तपासा आणि आयडी तयार करा / Check Eligibility &amp; Generate ID
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Footer Attribution */}
            <div className="mt-5 border-t border-slate-100 pt-3 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                {isMr
                  ? "महाराष्ट्र शासन महसूल विभाग • सुरक्षित डिजिटल ओळख प्रणाली २०२६"
                  : "Govt. of Maharashtra Revenue Dept • Sovereign Digital Identity 2026"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
