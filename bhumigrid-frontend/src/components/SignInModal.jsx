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
  KeyRound,
  RotateCcw,
  Eye,
  EyeOff,
  Building2,
  Check,
  Smartphone,
  ChevronRight,
} from "lucide-react";

/**
 * Pre-configured Maharashtra Citizen personas for instant one-click login/testing.
 */
const DEMO_CITIZENS = [
  {
    id: "MH-PUN-14203",
    name: "Ramchandra Patil",
    nameMr: "श्री. रामचंद्र पाटील",
    initials: "RP",
    phone: "+91 98234 56789",
    aadhaar: "•••• •••• 4821",
    email: "ramchandra.patil@agri.mahabhumi.gov.in",
    role: "शेतकरी खातेदार / Farmer",
    district: "पुणे (Pune)",
    taluka: "हवेली (Haveli)",
    village: "वाघोली (Wagholi)",
    surveyNo: "142/3A",
    khataNo: "खाते क्र. 492",
    landArea: "2.40 हेक्टर",
    verified: true,
    verifiedBy: "MahaOnline / UIDAI e-KYC",
    schemeBeneficiary: "नमो शेतकरी महासन्मान निधी + PM-Kisan",
  },
  {
    id: "MH-NSK-88192",
    name: "Sunita Jadhav",
    nameMr: "श्रीमती सुनीता जाधव",
    initials: "SJ",
    phone: "+91 94220 12345",
    aadhaar: "•••• •••• 9104",
    email: "sunita.jadhav@agri.mahabhumi.gov.in",
    role: "शेतकरी व योजना लाभार्थी",
    district: "नाशिक (Nashik)",
    taluka: "निफाड (Niphad)",
    village: "लासलगाव (Lasalgaon)",
    surveyNo: "88/1B",
    khataNo: "खाते क्र. 318",
    landArea: "1.85 हेक्टर",
    verified: true,
    verifiedBy: "MahaOnline / UIDAI e-KYC",
    schemeBeneficiary: "१ रुपयात पीक विमा + सौर कृषी पंप",
  },
  {
    id: "MH-SAT-45012",
    name: "Vitthal Shinde",
    nameMr: "श्री. विठ्ठल शिंदे",
    initials: "VS",
    phone: "+91 97654 98765",
    aadhaar: "•••• •••• 6332",
    email: "vitthal.shinde@citizen.maha.gov.in",
    role: "नागरिक / जमीन मालक",
    district: "सातारा (Satara)",
    taluka: "कराड (Karad)",
    village: "कराड गाव (Karad Town)",
    surveyNo: "45/2",
    khataNo: "खाते क्र. 104",
    landArea: "0.95 हेक्टर",
    verified: true,
    verifiedBy: "UIDAI Aadhaar Verified",
    schemeBeneficiary: "ई-फेरफार नोंदणी अर्जदार",
  },
];

export default function SignInModal({ isOpen, onClose, onLoginSuccess, lang = "mr" }) {
  const isMr = lang === "mr";
  const [activeTab, setActiveTab] = useState("mobile"); // "mobile" | "aadhaar" | "email"
  
  // Mobile flow state
  const [mobileNumber, setMobileNumber] = useState("");
  const [mobileStep, setMobileStep] = useState("input"); // "input" | "otp"
  const [mobileOtp, setMobileOtp] = useState("");
  
  // Aadhaar flow state
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [aadhaarStep, setAadhaarStep] = useState("input"); // "input" | "otp"
  const [aadhaarOtp, setAadhaarOtp] = useState("");
  
  // Email flow state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // UI helpers
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successUser, setSuccessUser] = useState(null);
  const [resendTimer, setResendTimer] = useState(30);
  const timerRef = useRef(null);

  // Close on Escape key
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

  // Countdown timer for OTP resend
  useEffect(() => {
    if ((mobileStep === "otp" || aadhaarStep === "otp") && resendTimer > 0) {
      timerRef.current = setTimeout(() => setResendTimer((t) => t - 1), 1000);
    }
    return () => clearTimeout(timerRef.current);
  }, [mobileStep, aadhaarStep, resendTimer]);

  if (!isOpen) return null;

  function resetErrors() {
    setErrorMessage("");
  }

  // --- 1. Mobile Number & OTP Handlers ---
  function handleRequestMobileOtp(e) {
    e?.preventDefault();
    resetErrors();

    const cleaned = mobileNumber.replace(/\D/g, "");
    if (cleaned.length !== 10) {
      setErrorMessage(isMr ? "कृपया १० अंकी वैध मोबाइल क्रमांक प्रविष्ट करा." : "Please enter a valid 10-digit mobile number.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setMobileStep("otp");
      setMobileOtp("789123"); // Auto-suggest demo OTP
      setResendTimer(30);
    }, 700);
  }

  function handleVerifyMobileOtp(e) {
    e?.preventDefault();
    resetErrors();

    if (mobileOtp.trim().length !== 6) {
      setErrorMessage(isMr ? "कृपया ६ अंकी ओटीपी प्रविष्ट करा." : "Please enter the 6-digit OTP.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const user = {
        ...DEMO_CITIZENS[0],
        phone: `+91 ${mobileNumber.slice(-10)}`,
        loginMethod: "Mobile OTP",
      };
      completeLogin(user);
    }, 800);
  }

  // --- 2. Aadhaar & OTP Handlers ---
  function handleAadhaarFormat(val) {
    const raw = val.replace(/\D/g, "").slice(0, 12);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, "$1 ");
    setAadhaarNumber(formatted);
  }

  function handleRequestAadhaarOtp(e) {
    e?.preventDefault();
    resetErrors();

    const raw = aadhaarNumber.replace(/\D/g, "");
    if (raw.length !== 12) {
      setErrorMessage(isMr ? "कृपया १२ अंकी वैध आधार क्रमांक टाका." : "Please enter a valid 12-digit Aadhaar number.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setAadhaarStep("otp");
      setAadhaarOtp("456789");
      setResendTimer(30);
    }, 700);
  }

  function handleVerifyAadhaarOtp(e) {
    e?.preventDefault();
    resetErrors();

    if (aadhaarOtp.trim().length !== 6) {
      setErrorMessage(isMr ? "कृपया ६ अंकी आधार ओटीपी प्रविष्ट करा." : "Please enter the 6-digit Aadhaar OTP.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const raw = aadhaarNumber.replace(/\D/g, "");
      const user = {
        ...DEMO_CITIZENS[1],
        aadhaar: `•••• •••• ${raw.slice(-4) || "9104"}`,
        loginMethod: "UIDAI Aadhaar OTP",
      };
      completeLogin(user);
    }, 800);
  }

  // --- 3. Email / Aaple Sarkar ID Handler ---
  function handleEmailLogin(e) {
    e?.preventDefault();
    resetErrors();

    if (!email.trim() || !email.includes("@")) {
      setErrorMessage(isMr ? "कृपया वैध ईमेल किंवा वापरकर्ता आयडी टाका." : "Please enter a valid email address or Citizen ID.");
      return;
    }
    if (password.length < 4) {
      setErrorMessage(isMr ? "पासवर्ड किमान ४ अक्षरांचा असावा." : "Password must be at least 4 characters.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const user = {
        ...DEMO_CITIZENS[2],
        email: email,
        loginMethod: "Citizen ID & Password",
      };
      completeLogin(user);
    }, 800);
  }

  // --- 4. Instant Demo Citizen Login ---
  function handleSelectDemoCitizen(citizen) {
    resetErrors();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      completeLogin(citizen);
    }, 500);
  }

  // Finalize login with celebration state
  function completeLogin(userData) {
    setSuccessUser(userData);
    setTimeout(() => {
      onLoginSuccess(userData);
      onClose();
    }, 1100);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-md transition-all duration-300 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      onClick={onClose}
    >
      {/* Glassmorphic Modal Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/60 bg-white/90 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] backdrop-blur-2xl transition-all"
      >
        {/* Background Glass Lighting Blobs */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-emerald-400/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl" />

        {/* Modal Top Bar */}
        <div className="relative border-b border-slate-200/80 px-6 py-4.5 bg-gradient-to-r from-emerald-50/70 via-white/80 to-teal-50/70">
          <div className="flex items-center justify-between">
            {/* Logo & Maharashtra Citizen Badge */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 shadow-md shadow-emerald-600/20 text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-sans text-base font-bold text-slate-900">
                    BhumiGrid AI
                  </span>
                  <span className="rounded-full bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-300/60">
                    {isMr ? "नागरिक सेवा केंद्र" : "Citizen Kiosk SSO"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {isMr
                    ? "महाराष्ट्र शासन • ई-प्रमाण व महा-ऑनलाइन"
                    : "Govt. of Maharashtra • e-Pramaan SSO"}
                </p>
              </div>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={isMr ? "खिडकी बंद करा" : "Close"}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* SUCCESS CELEBRATION STATE */}
        {successUser ? (
          <div className="relative px-6 py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner animate-bounce">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h3 className="mt-4 font-sans text-xl font-bold text-slate-900">
              {isMr ? "लॉगिन यशस्वी!" : "Login Successful!"}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {isMr ? "आपले स्वागत आहे" : "Welcome back"},{" "}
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
            {/* Title & Introduction */}
            <div className="mb-4">
              <h2
                id="signin-modal-title"
                className="font-sans text-lg font-bold text-slate-900"
              >
                {isMr ? "नागरिक व शेतकरी साइन इन" : "Citizen & Farmer Sign In"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isMr
                  ? "तुमच्या ७/१२ नोंदी, ई-फेरफार, व शासकीय योजना लाभांसाठी अधिकृत प्रवेश"
                  : "Access your 7/12 land records, mutation entries, and welfare benefits"}
              </p>
            </div>

            {/* Error Message Box */}
            {errorMessage && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50/90 p-3 text-xs text-rose-700">
                {errorMessage}
              </div>
            )}

            {/* TAB SELECTOR */}
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100/90 p-1.5 text-xs font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("mobile");
                  resetErrors();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 transition-all ${
                  activeTab === "mobile"
                    ? "bg-white text-slate-900 shadow-sm font-bold"
                    : "hover:text-slate-900"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
                <span>{isMr ? "मोबाइल OTP" : "Mobile OTP"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("aadhaar");
                  resetErrors();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 transition-all ${
                  activeTab === "aadhaar"
                    ? "bg-white text-slate-900 shadow-sm font-bold"
                    : "hover:text-slate-900"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                <span>{isMr ? "आधार कार्ड" : "Aadhaar"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("email");
                  resetErrors();
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 transition-all ${
                  activeTab === "email"
                    ? "bg-white text-slate-900 shadow-sm font-bold"
                    : "hover:text-slate-900"
                }`}
              >
                <Mail className="h-3.5 w-3.5 text-slate-600" />
                <span>{isMr ? "ईमेल / आयडी" : "Email / ID"}</span>
              </button>
            </div>

            {/* TAB 1: MOBILE & OTP FORM */}
            {activeTab === "mobile" && (
              <div className="mt-5 space-y-4">
                {mobileStep === "input" ? (
                  <form onSubmit={handleRequestMobileOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isMr ? "मोबाइल क्रमांक टाका" : "Enter Mobile Number"}
                      </label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3 flex items-center gap-1 text-xs font-bold text-slate-500 border-r border-slate-200 pr-2">
                          🇮🇳 +91
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          value={mobileNumber}
                          onChange={(e) => {
                            setMobileNumber(e.target.value.replace(/\D/g, ""));
                            resetErrors();
                          }}
                          placeholder={isMr ? "उदा. 9823456789" : "e.g. 9823456789"}
                          className="w-full rounded-xl border border-slate-300 bg-white/95 py-2.5 pl-20 pr-4 text-sm font-mono tracking-wider text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                          autoFocus
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {isMr
                          ? "नोंदणीकृत मोबाइलवर ६ अंकी ओटीपी पडताळणीसाठी पाठवला जाईल."
                          : "A 6-digit OTP will be sent for instant authentication."}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || mobileNumber.length < 10}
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
                  <form onSubmit={handleVerifyMobileOtp} className="space-y-4 animate-fadeIn">
                    {/* Demo OTP Banner */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 flex items-center justify-between">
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
                        onClick={() => setMobileOtp("789123")}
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
                          onClick={() => setMobileStep("input")}
                          className="text-[11px] text-emerald-600 hover:underline"
                        >
                          {isMr ? "नंबर बदला" : "Change number"}
                        </button>
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        value={mobileOtp}
                        onChange={(e) => {
                          setMobileOtp(e.target.value.replace(/\D/g, ""));
                          resetErrors();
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
                            onClick={handleRequestMobileOtp}
                            className="font-semibold text-emerald-600 hover:underline"
                          >
                            {isMr ? "ओटीपी पुन्हा पाठवा" : "Resend OTP"}
                          </button>
                        )}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || mobileOtp.length !== 6}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 active:scale-[0.99]"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <span>{isMr ? "पडताळणी करा व लॉगिन व्हा" : "Verify & Sign In"}</span>
                          <Check className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* TAB 2: AADHAAR AUTH FORM */}
            {activeTab === "aadhaar" && (
              <div className="mt-5 space-y-4">
                {aadhaarStep === "input" ? (
                  <form onSubmit={handleRequestAadhaarOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isMr ? "१२ अंकी आधार क्रमांक" : "12-Digit Aadhaar Number"}
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          maxLength={14}
                          value={aadhaarNumber}
                          onChange={(e) => {
                            handleAadhaarFormat(e.target.value);
                            resetErrors();
                          }}
                          placeholder="XXXX XXXX XXXX"
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-4 pr-10 text-sm font-mono tracking-wider text-slate-800 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                          autoFocus
                        />
                        <ShieldCheck className="absolute right-3 h-4 w-4 text-teal-600" />
                      </div>
                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Lock className="h-3 w-3 text-teal-600" />
                        <span>
                          {isMr
                            ? "UIDAI २-स्तर बायोमेट्रिक व ओटीपी सुरक्षित एन्क्रिप्शन."
                            : "Protected by UIDAI 2-Factor Authentication."}
                        </span>
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || aadhaarNumber.replace(/\D/g, "").length !== 12}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 py-3 text-sm font-semibold text-white shadow-md shadow-teal-600/20 transition-all hover:from-teal-700 hover:to-emerald-700 disabled:opacity-50 active:scale-[0.99]"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <span>{isMr ? "आधार ओटीपी मिळवा" : "Get Aadhaar OTP"}</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyAadhaarOtp} className="space-y-4 animate-fadeIn">
                    <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3 flex items-center justify-between">
                      <div className="text-xs text-teal-900">
                        <span className="font-semibold">
                          {isMr ? "आधार चाचणी ओटीपी: " : "Aadhaar Demo OTP: "}
                        </span>
                        <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-teal-300">
                          456789
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAadhaarOtp("456789")}
                        className="text-xs font-bold text-teal-700 underline underline-offset-2 hover:text-teal-800"
                      >
                        {isMr ? "ऑटो-फिल करा" : "Auto-fill"}
                      </button>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">
                          {isMr ? "आधार नोंदणीकृत मोबाइलचा ओटीपी टाका" : "Enter UIDAI Registered Mobile OTP"}
                        </label>
                        <button
                          type="button"
                          onClick={() => setAadhaarStep("input")}
                          className="text-[11px] text-teal-600 hover:underline"
                        >
                          {isMr ? "आधार क्रमांक बदला" : "Change Aadhaar"}
                        </button>
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        value={aadhaarOtp}
                        onChange={(e) => {
                          setAadhaarOtp(e.target.value.replace(/\D/g, ""));
                          resetErrors();
                        }}
                        placeholder="••••••"
                        className="w-full text-center tracking-[0.5em] text-lg font-mono rounded-xl border border-slate-300 bg-white py-2.5 text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                        autoFocus
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || aadhaarOtp.length !== 6}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 py-3 text-sm font-semibold text-white shadow-md shadow-teal-600/20 transition-all hover:from-teal-700 hover:to-emerald-700 disabled:opacity-50 active:scale-[0.99]"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <span>{isMr ? "आधार प्रमाणीकरण करा" : "Authenticate via UIDAI"}</span>
                          <Check className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* TAB 3: EMAIL / AAPLE SARKAR ID */}
            {activeTab === "email" && (
              <form onSubmit={handleEmailLogin} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isMr ? "ईमेल किंवा आपले सरकार नागरिक आयडी" : "Email or Aaple Sarkar Citizen ID"}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        resetErrors();
                      }}
                      placeholder="citizen@mahabhumi.gov.in"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-700/20"
                      autoFocus
                    />
                    <Mail className="absolute right-3 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isMr ? "पासवर्ड" : "Password"}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        resetErrors();
                      }}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-700/20"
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

                <button
                  type="submit"
                  disabled={isLoading || !email.trim() || password.length < 4}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-black disabled:opacity-50 active:scale-[0.99]"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>{isMr ? "साइन इन करा" : "Sign In to Dashboard"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* SEPARATOR */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white/90 px-3 text-slate-500 font-semibold tracking-wider">
                  {isMr ? "किंवा जलद नागरिक निवड (Demo)" : "Or Instant Citizen Login (Demo)"}
                </span>
              </div>
            </div>

            {/* QUICK ONE-CLICK CITIZEN PROFILES */}
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-slate-500">
                {isMr
                  ? "थेट चाचणीसाठी खालीलपैकी कोणत्याही अधिकृत शेतकरी खात्यावर स्पर्श करा:"
                  : "Tap any verified Maharashtra farmer profile below for instant access:"}
              </p>

              <div className="grid grid-cols-1 gap-2">
                {DEMO_CITIZENS.map((citizen) => (
                  <button
                    key={citizen.id}
                    type="button"
                    onClick={() => handleSelectDemoCitizen(citizen)}
                    className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white/70 p-2.5 text-left transition-all hover:border-emerald-500 hover:bg-emerald-50/50 hover:shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 font-bold text-xs text-white shadow-sm">
                        {citizen.initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                            {isMr ? citizen.nameMr : citizen.name}
                          </span>
                          <span className="rounded bg-emerald-100 px-1 py-0.2 text-[9px] font-semibold text-emerald-800">
                            Verified
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {citizen.village}, {citizen.taluka} • {citizen.surveyNo} ({citizen.landArea})
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>

            {/* FOOTER GUARANTEE */}
            <div className="mt-5 border-t border-slate-100 pt-3 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                {isMr
                  ? "महाराष्ट्र शासन महसूल विभाग • सुरक्षित नागरिक डेटा धोरण २०२६"
                  : "Govt. of Maharashtra Revenue Dept • Data Privacy Compliant 2026"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
