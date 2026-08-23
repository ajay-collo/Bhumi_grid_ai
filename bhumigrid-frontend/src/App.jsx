import { useState } from "react";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import OcrModal from "./components/OcrModal";
import ChatDrawer from "./components/ChatDrawer";
import QueryModal from "./components/QueryModal";
import HelpModal from "./components/HelpModal";
import { translations } from "./i18n/translations";

/**
 * Root application component for the Bhumi Grid AI rural/farmer kiosk.
 *
 * Default language is Marathi (मराठी) per the brief. The prominent
 * top-level mic button opens the AI Assistant directly in listening
 * mode, since voice is the primary interaction path for low-literacy
 * citizens — it is not just a feature inside the chat modal.
 */
export default function App() {
  const [activeLanguage, setActiveLanguage] = useState("mr");
  const [activeOverlay, setActiveOverlay] = useState(null); // "ocr" | "chat" | "query" | "help" | null

  const t = translations[activeLanguage];

  function handleMicClick() {
    setActiveOverlay("chat");
  }

  return (
    <div className="min-h-screen bg-sand-50">
      <Header t={t} activeLanguage={activeLanguage} onLanguageChange={setActiveLanguage} />

      <Dashboard
        t={t}
        isListening={false}
        onMicClick={handleMicClick}
        onOpenQuery={() => setActiveOverlay("query")}
        onOpenOcr={() => setActiveOverlay("ocr")}
        onOpenChat={() => setActiveOverlay("chat")}
        onOpenHelp={() => setActiveOverlay("help")}
      />

      {activeOverlay === "ocr" && <OcrModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "chat" && (
        <ChatDrawer t={t} languageCode={activeLanguage} onClose={() => setActiveOverlay(null)} />
      )}
      {activeOverlay === "query" && <QueryModal t={t} onClose={() => setActiveOverlay(null)} />}
      {activeOverlay === "help" && <HelpModal t={t} onClose={() => setActiveOverlay(null)} />}
    </div>
  );
}
