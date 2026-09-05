"use client";
/**
 * BhumiGridPortal — Land Records Portal (BhumiGrid Maharashtra)
 *
 * A single-file, framework-agnostic React component (works unmodified in
 * Vite, Create React App, or Next.js — including the App Router, hence the
 * "use client" directive above, which Vite/CRA simply ignore as a no-op
 * string literal).
 *
 * SSR safety:
 *   Every reference to `window`, `navigator`, or `speechSynthesis` is
 *   guarded behind `typeof window !== "undefined"` checks AND only ever
 *   invoked from inside event handlers or `useEffect` callbacks — never
 *   during render or at module top-level. This means the component can be
 *   safely imported and server-rendered (Next.js SSR/SSG) without ever
 *   throwing a `ReferenceError: window is not defined`.
 *
 * Sections:
 *   1. Bilingual header (Marathi / English toggle)
 *   2. Hero section with search bar + voice mic (Web Speech API)
 *   3. Services grid: 7/12 Extract, Ferfar (mutation), Bhu-Naksha
 *   4. Interactive chatbot drawer (slide-in panel, voice + text)
 */

import { useEffect, useRef, useState } from "react";
import {
  Landmark,
  Search,
  Mic,
  FileText,
  RefreshCw,
  MapPinned,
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

const API_BASE_URL = "http://127.0.0.1:8001";

/* ============================================================================
 * SSR-SAFE BROWSER HELPERS
 * All `window`/`navigator` access is centralized here so every call site
 * in the component tree stays guarded through a single, auditable choke
 * point rather than repeating `typeof window !== "undefined"` everywhere.
 * ==========================================================================*/

/** True only when running in a browser (false during SSR/SSG). */
function isBrowser() {
  return typeof window !== "undefined";
}

/** Returns the Web Speech API recognition constructor, or null if unavailable. */
function getSpeechRecognitionCtor() {
  if (!isBrowser()) return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

/** True if the browser exposes speechSynthesis (client-only check). */
function hasSpeechSynthesis() {
  return isBrowser() && "speechSynthesis" in window;
}

/**
 * Starts one-shot browser speech recognition and reports the transcript.
 * Safe to call from any environment — returns false immediately (no-op)
 * if `window` or the Speech Recognition API isn't available, so callers
 * never need their own SSR guard.
 *
 * @param {string} langCode - "mr" or "en"; mapped to a BCP-47 tag.
 * @param {(transcript: string) => void} onResult
 * @param {() => void} onEnd
 * @returns {boolean} true if recognition actually started.
 */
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
 * TRANSLATIONS — Marathi (default) <-> English
 * ==========================================================================*/

const translations = {
  mr: {
    brandName: "भूमीग्रिड महाराष्ट्र",
    brandSub: "BhumiGrid Maharashtra",
    heroTitle: "जमीन नोंदी — एका क्लिकवर",
    heroSubtitle: "सात-बारा, फेरफार व भू-नकाशा शोधा, तपासा आणि डाउनलोड करा.",
    searchPlaceholder: "उदा. सर्वे क्रमांक किंवा प्रश्न टाका…",
    listening: "ऐकत आहे…",
    servicesTitle: "मुख्य सेवा",
    service1Title: "७/१२ उतारा",
    service1Desc: "मालकी हक्क व पीक नोंदी त्वरित पहा.",
    service2Title: "फेरफार",
    service2Desc: "मालकी हस्तांतरण व वारसा नोंदी अद्ययावत करा.",
    service3Title: "भू-नकाशा",
    service3Desc: "जमिनीच्या सीमा व सर्वे नकाशा तपासा.",
    serviceCta: "पहा",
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
    searchPlaceholder: "e.g. survey number or a question…",
    listening: "Listening…",
    servicesTitle: "Core Services",
    service1Title: "7/12 Extract",
    service1Desc: "View ownership rights and crop records instantly.",
    service2Title: "Ferfar",
    service2Desc: "Update ownership transfer and inheritance records.",
    service3Title: "Bhu-Naksha",
    service3Desc: "Check your plot boundaries and survey map.",
    serviceCta: "View",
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
 * BACKEND CHAT CALL — resilient parsing, no runtime crash on non-JSON or
 * non-2xx responses; every branch returns/throws a plain string message.
 * ==========================================================================*/

async function sendChatMessage(message, languageCode) {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: message, message, query: message, language: languageCode }),
  });

  const rawText = await response.text();

  if (!response.ok) {
    throw new Error(`[HTTP ${response.status}] ${rawText || response.statusText}`);
  }

  try {
    const data = JSON.parse(rawText);
    return data.reply ?? data.response ?? data.answer ?? rawText;
  } catch {
    return rawText;
  }
}

/* ============================================================================
 * HEADER
 * ==========================================================================*/

function Header({ t, lang, onLanguageChange }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-green-600 text-white">
            <Landmark className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="font-bold text-slate-900">{t.brandName}</p>
            <p className="text-xs text-slate-500">{t.brandSub}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => onLanguageChange("mr")}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
              lang === "mr" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            मराठी
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange("en")}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
              lang === "en" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            English
          </button>
        </div>
      </div>
    </header>
  );
}

/* ============================================================================
 * HERO — search bar + voice mic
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
    <section className="bg-gradient-to-b from-orange-50 via-white to-white px-4 py-16 text-center sm:px-6">
      <h1 className="mx-auto max-w-2xl text-3xl font-extrabold text-slate-900 sm:text-4xl">{t.heroTitle}</h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-600">{t.heroSubtitle}</p>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full border border-slate-200 bg-white p-2 shadow-md"
      >
        <Search className="ml-2 h-5 w-5 shrink-0 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={isListening ? t.listening : t.searchPlaceholder}
          className="min-h-[46px] flex-1 bg-transparent px-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleMicClick}
          aria-pressed={isListening}
          aria-label="Voice search"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
            isListening ? "bg-red-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Mic className="h-4 w-4" />
        </button>
        <button
          type="submit"
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-green-600 px-4 text-sm font-bold text-white"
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

function ServiceCard({ icon: Icon, title, desc, cta, accent, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl text-white ${accent}`}>
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 flex-1 text-sm text-slate-600">{desc}</p>
      <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-slate-900">
        {cta}
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </button>
  );
}

function ServicesGrid({ t, onSelectService }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h2 className="text-center text-2xl font-extrabold text-slate-900">{t.servicesTitle}</h2>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <ServiceCard
          icon={FileText}
          title={t.service1Title}
          desc={t.service1Desc}
          cta={t.serviceCta}
          accent="bg-orange-500"
          onClick={() => onSelectService(t.service1Title)}
        />
        <ServiceCard
          icon={RefreshCw}
          title={t.service2Title}
          desc={t.service2Desc}
          cta={t.serviceCta}
          accent="bg-green-600"
          onClick={() => onSelectService(t.service2Title)}
        />
        <ServiceCard
          icon={MapPinned}
          title={t.service3Title}
          desc={t.service3Desc}
          cta={t.serviceCta}
          accent="bg-indigo-600"
          onClick={() => onSelectService(t.service3Title)}
        />
      </div>
    </section>
  );
}

/* ============================================================================
 * CHATBOT DRAWER — slide-in panel
 * ==========================================================================*/

function ChatDrawer({ t, lang, isOpen, initialMessage, onClose }) {
  const [messages, setMessages] = useState([{ role: "assistant", text: t.chatEmptyState }]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef(null);
  const consumedInitialRef = useRef("");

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
      const answer = await sendChatMessage(trimmed, lang);
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("BhumiGrid chat API error:", err);
      const detail = err instanceof Error ? err.message : String(err);
      setMessages((prev) => [...prev, { role: "assistant", text: `⚠️ ${t.chatErrorPrefix}: ${detail}` }]);
    } finally {
      setIsSending(false);
    }
  }

  // Auto-send a query handed in from the hero search bar, exactly once per
  // distinct value (guards against re-firing on unrelated re-renders).
  useEffect(() => {
    if (isOpen && initialMessage && initialMessage !== consumedInitialRef.current) {
      consumedInitialRef.current = initialMessage;
      handleSend(initialMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialMessage]);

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

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-slate-900/30 transition-opacity ${
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.chatTitle}
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <p className="font-bold text-slate-900">{t.chatTitle}</p>
            <p className="text-xs text-slate-500">{t.chatSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex items-start gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  msg.role === "user" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"
                }`}
              >
                {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </span>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user" ? "bg-gradient-to-r from-orange-500 to-green-600 text-white" : "bg-slate-100 text-slate-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isSending && (
            <div className="flex items-center gap-2 text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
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
            aria-pressed={isListening}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
              isListening ? "bg-red-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Mic className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={isListening ? t.listening : t.chatPlaceholder}
            className="min-h-[44px] flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-green-600 text-white disabled:opacity-40"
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
      className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-green-600 text-white shadow-xl transition-transform hover:scale-110"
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
      <ServicesGrid t={t} onSelectService={(serviceName) => openChatWithQuery(serviceName)} />

      <ChatToggleButton label={t.chatToggleLabel} onClick={openChat} />
      <ChatDrawer t={t} lang={lang} isOpen={isChatOpen} initialMessage={pendingQuery} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}
