import { sendChatMessage } from "../api/chatApi";
"use client";
/**
 * BhumiGridPortal — Land Records Portal (BhumiGrid Maharashtra)
 * Fully Fixed White Screen Crash & Chat Drawer Implementation
 */

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Landmark,
  Search,
  Mic,
  FileText,
  Edit3,
  MapPin,
  Scan,
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Loader2,
  ArrowRight,
} from "lucide-react";

/* ============================================================================
 * CONFIG
 * ==========================================================================*/

const API_BASE_URL = "http://127.0.0.1:8002";

/* ============================================================================
 * SSR-SAFE BROWSER HELPERS
 * ==========================================================================*/

function isBrowser() {
  return typeof window !== "undefined";
}

function getSpeechRecognitionCtor() {
  if (!isBrowser()) return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function startSpeechRecognition(langCode, onResult, onEnd) {
  const RecognitionCtor = getSpeechRecognitionCtor();
  if (!RecognitionCtor) return false;

  const recognition = new RecognitionCtor();
  recognition.lang = langCode === "en" ? "en-IN" : "mr-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = (event) => onResult(event.results?.[0]?.[0]?.transcript ?? "");
  recognition.onerror = () => onEnd();
  recognition.onend = () => onEnd();
  recognition.start();
  return true;
}

/* ============================================================================
 * ACTION CARD COMPONENT
 * ==========================================================================*/

function ActionCard({ icon: Icon, color, title, subLabel, description, onClick }) {
  const styles = {
    saffron: {
      bg: "bg-amber-50/60",
      border: "border-amber-500/30 hover:border-amber-500",
      iconBg: "bg-amber-500 text-white",
      arrow: "text-amber-600",
    },
    field: {
      bg: "bg-emerald-50/60",
      border: "border-emerald-500/30 hover:border-emerald-500",
      iconBg: "bg-emerald-600 text-white",
      arrow: "text-emerald-700",
    },
    sky2: {
      bg: "bg-sky-50/60",
      border: "border-sky-500/30 hover:border-sky-500",
      iconBg: "bg-sky-600 text-white",
      arrow: "text-sky-600",
    },
    plum: {
      bg: "bg-purple-50/60",
      border: "border-purple-500/30 hover:border-purple-500",
      iconBg: "bg-purple-600 text-white",
      arrow: "text-purple-600",
    },
  }[color] || {
    bg: "bg-slate-50",
    border: "border-slate-200",
    iconBg: "bg-slate-700 text-white",
    arrow: "text-slate-700",
  };

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={`group flex min-h-[250px] flex-col items-center rounded-3xl border-2 ${styles.border} ${styles.bg} p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer w-full select-none`}
    >
      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${styles.iconBg} shadow-md pointer-events-none`}>
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 font-bold text-lg text-slate-900 pointer-events-none">
        {title}
      </h3>
      <p className="mt-0.5 text-xs font-semibold text-slate-500 pointer-events-none">{subLabel}</p>
      <p className="mt-2 flex-1 text-xs text-slate-600 leading-relaxed pointer-events-none">
        {description}
      </p>
      <span className={`mt-4 inline-flex items-center gap-1.5 text-xs font-bold ${styles.arrow} pointer-events-none`}>
        <span>Savistar Paha</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </div>
  );
}

/* ============================================================================
 * TRANSLATIONS — Marathi (default) <-> English
 * ==========================================================================*/

const translations = {
  mr: {
    brandName: "भूमीग्रिड महाराष्ट्र",
    brandSub: "BhumiGrid Maharashtra",
    heroTitle: "जमीन नोंदी — एका क्लिकवर",
    heroSubtitle: "सात-बारा, फेरफार व भू-नकाशा शोधा, तपासा आणि डाउनलोड करा.",
    searchPlaceholder: "उदा. सर्व्हे किंवा ७/१२ विषयी टाका…",
    listening: "ऐकत आहे…",
    servicesTitle: "मुख्य डिजिटल सेवा",
    service1Title: "७/१२ व ८-अ उतारा",
    service1Sub: "7/12 & 8A Extract",
    service1Desc: "मालकी हक्क, पीक नोंदी व डिजिटल स्वाक्षरी तपासा.",
    service2Title: "ई-फेरफार व नोंदणी",
    service2Sub: "E-Ferfar & Mutation",
    service2Desc: "वारसा व मालकी हस्तांतरण नोंदी ऑनलाइन अद्ययावत करा.",
    service3Title: "भू-नकाशा",
    service3Sub: "Bhu-Naksha / Cadastral Map",
    service3Desc: "तुमच्या जमिनीच्या सीमा व सर्व्हे नकाशा पहा.",
    service4Title: "दस्तऐवज OCR स्कॅनर",
    service4Sub: "Document Scanner",
    service4Desc: "कागदी कागदपत्र स्कॅन करून मजकूर मिळवा.",
    chatToggleLabel: "सहाय्यकाशी बोला",
    chatTitle: "डिजिटल भूमी सहाय्यक",
    chatSubtitle: "आपले प्रश्न विचारा",
    chatPlaceholder: "तुमचा प्रश्न लिहा…",
    chatEmptyState: "नमस्कार! मी तुम्हाला जमीन नोंदींबाबत कशी मदत करू शकतो?",
    chatErrorPrefix: "सेवेत त्रुटी आली",
    close: "बंद करा",
  },
  en: {
    brandName: "BhumiGrid Maharashtra",
    brandSub: "भूमीग्रिड महाराष्ट्र",
    heroTitle: "Land Records — One Click Away",
    heroSubtitle: "Search, verify, and download your 7/12, Ferfar, and Bhu-Naksha records.",
    searchPlaceholder: "e.g. search 7/12 or survey number…",
    listening: "Listening…",
    servicesTitle: "Core Digital Services",
    service1Title: "7/12 & 8A Extract",
    service1Sub: "7/12 & 8A Extract",
    service1Desc: "View ownership rights, crop records, and digital signatures.",
    service2Title: "E-Ferfar & Mutation",
    service2Sub: "E-Ferfar & Mutation",
    service2Desc: "Update land ownership transfer and inheritance records online.",
    service3Title: "Bhu-Naksha",
    service3Sub: "Bhu-Naksha / Cadastral Map",
    service3Desc: "Check your plot boundaries and official survey map.",
    service4Title: "Document OCR Scanner",
    service4Sub: "Document Scanner",
    service4Desc: "Scan physical documents to extract text.",
    chatToggleLabel: "Chat with Assistant",
    chatTitle: "Digital Land Assistant",
    chatSubtitle: "Ask your questions",
    chatPlaceholder: "Type your question…",
    chatEmptyState: "Hello! How can I help you with your land records today?",
    chatErrorPrefix: "Service error",
    close: "Close",
  },
};

/* ============================================================================
 * BACKEND CHAT CALL WITH IMMEDIATE LOCAL RESPONSE
 * ==========================================================================*/


/* ============================================================================
 * HEADER
 * ==========================================================================*/

function Header({ t, lang, onLanguageChange }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-emerald-600 text-white shadow-sm font-bold">
            <Landmark className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="font-bold text-slate-900">{t.brandName}</p>
            <p className="text-xs text-slate-500">{t.brandSub}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => onLanguageChange("mr")}
            className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
              lang === "mr" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-200"
            }`}
          >
            मराठी
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange("en")}
            className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
              lang === "en" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-200"
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}

/* ============================================================================
 * HERO
 * ==========================================================================*/

function Hero({ t, lang, onSubmitQuery }) {
  const [query, setQuery] = useState("");
  const [isListening, setIsListening] = useState(false);

  function handleMicClick() {
    if (isListening) return;
    const started = startSpeechRecognition(
      lang,
      (transcript) => {
        setQuery(transcript);
        onSubmitQuery(transcript);
      },
      () => setIsListening(false)
    );
    if (started) setIsListening(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onSubmitQuery(trimmed);
  }

  return (
    <section className="bg-gradient-to-b from-amber-50/50 via-white to-white px-4 py-12 text-center sm:px-6">
      <h1 className="mx-auto max-w-2xl text-3xl font-extrabold text-slate-900 sm:text-4xl">{t.heroTitle}</h1>
      <p className="mx-auto mt-2 max-w-xl text-slate-600 text-sm sm:text-base">{t.heroSubtitle}</p>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-6 flex max-w-xl items-center gap-2 rounded-full border border-slate-200 bg-white p-2 shadow-md"
      >
        <Search className="ml-2 h-5 w-5 shrink-0 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={isListening ? t.listening : t.searchPlaceholder}
          className="min-h-[44px] flex-1 bg-transparent px-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleMicClick}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
            isListening ? "bg-red-500 text-white animate-pulse" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Mic className="h-4 w-4" />
        </button>
        <button
          type="submit"
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-slate-900 hover:bg-slate-800 px-5 text-sm font-bold text-white transition-all"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}

/* ============================================================================
 * SERVICES GRID
 * ==========================================================================*/

function ServicesGrid({ t, onSelectService }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h2 className="text-center text-2xl font-extrabold text-slate-900 mb-8">{t.servicesTitle}</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ActionCard
          icon={FileText}
          color="saffron"
          title={t.service1Title}
          subLabel={t.service1Sub}
          description={t.service1Desc}
          onClick={() => onSelectService("7/12 satbara mahiti")}
        />

        <ActionCard
          icon={Edit3}
          color="field"
          title={t.service2Title}
          subLabel={t.service2Sub}
          description={t.service2Desc}
          onClick={() => onSelectService("ferfar mahiti")}
        />

        <ActionCard
          icon={MapPin}
          color="sky2"
          title={t.service3Title}
          subLabel={t.service3Sub}
          description={t.service3Desc}
          onClick={() => onSelectService("naksha mahiti")}
        />

        <ActionCard
          icon={Scan}
          color="plum"
          title={t.service4Title}
          subLabel={t.service4Sub}
          description={t.service4Desc}
          onClick={() => onSelectService("ocr mahiti")}
        />
      </div>
    </section>
  );
}

/* ============================================================================
 * SAFE CHATBOT DRAWER
 * ==========================================================================*/

function ChatDrawer({ t, lang, isOpen, initialMessage, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef(null);
  const handledQueryRef = useRef("");

  const handleSend = useCallback(
    async (text) => {
      const trimmed = text?.trim();
      if (!trimmed) return;

      setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
      setInput("");
      setIsSending(true);

      const { answer: rawAnswer } = await sendChatMessage(trimmed, lang);
      const answer = typeof rawAnswer === 'string' ? rawAnswer : JSON.stringify(rawAnswer);
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
      setIsSending(false);
    },
    [lang]
  );

  useEffect(() => {
    if (!isOpen) {
      handledQueryRef.current = "";
      return;
    }

    if (messages.length === 0) {
      setMessages([{ role: "assistant", text: t.chatEmptyState }]);
    }

    if (initialMessage && handledQueryRef.current !== initialMessage) {
      handledQueryRef.current = initialMessage;
      handleSend(initialMessage);
    }
  }, [isOpen, initialMessage, handleSend, t.chatEmptyState, messages.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  function handleMicClick() {
    if (isListening) return;
    const started = startSpeechRecognition(
      lang,
      (transcript) => {
        setInput(transcript);
        handleSend(transcript);
      },
      () => setIsListening(false)
    );
    if (started) setIsListening(true);
  }

  if (!isOpen) return null;

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm transition-opacity"
      />

      <div
        role="dialog"
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 bg-slate-50">
          <div>
            <p className="font-bold text-slate-900">{t.chatTitle}</p>
            <p className="text-xs text-slate-500">{t.chatSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex items-start gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  msg.role === "user" ? "bg-amber-100 text-amber-800 font-bold" : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </span>
              <div
                className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isSending && (
            <div className="flex items-center gap-2 text-slate-500 text-xs pl-2">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
              <span>Uttara shodhat ahe...</span>
            </div>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSend(input);
          }}
          className="flex items-center gap-2 border-t border-slate-100 px-5 py-4"
        >
          <button
            type="button"
            onClick={handleMicClick}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
              isListening ? "bg-red-500 text-white animate-pulse" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Mic className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={isListening ? t.listening : t.chatPlaceholder}
            className="min-h-[44px] flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </>
  );
}

/* ============================================================================
 * FLOATING CHAT TOGGLE BUTTON
 * ==========================================================================*/

function ChatToggleButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-xl transition-transform hover:scale-110 cursor-pointer"
    >
      <MessageCircle className="h-6 w-6" />
    </button>
  );
}

/* ============================================================================
 * ROOT COMPONENT
 * ==========================================================================*/

export default function BhumiGridPortal() {
  const [lang, setLang] = useState("mr");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [pendingQuery, setPendingQuery] = useState("");

  const t = translations[lang];

  function openChatWithQuery(query) {
    setPendingQuery(query);
    setIsChatOpen(true);
  }

  function openChat() {
    setPendingQuery("");
    setIsChatOpen(true);
  }

  return (
    <div className="min-h-screen bg-white">
      <Header t={t} lang={lang} onLanguageChange={setLang} />
      <Hero t={t} lang={lang} onSubmitQuery={openChatWithQuery} />
      
      <ServicesGrid t={t} onSelectService={openChatWithQuery} />

      <ChatToggleButton label={t.chatToggleLabel} onClick={openChat} />
      <ChatDrawer 
        t={t} 
        lang={lang} 
        isOpen={isChatOpen} 
        initialMessage={pendingQuery} 
        onClose={() => setIsChatOpen(false)} 
      />
    </div>
  );
}