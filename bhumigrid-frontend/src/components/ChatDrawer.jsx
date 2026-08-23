import { useState, useRef, useEffect } from "react";
import { Mic, Send, Bot, User } from "lucide-react";
import { sendChatMessage } from "../api/client";
import FullscreenModal from "./FullscreenModal";

/**
 * Fullscreen AI Citizen Assistant chat modal. Voice input is offered
 * alongside typing (mic button next to the text field) rather than
 * being the only option, so citizens can use whichever mode is more
 * comfortable for them.
 *
 * @param {{
 *   t: Record<string, string>,
 *   languageCode: string,
 *   onClose: () => void,
 * }} props
 */
export default function ChatDrawer({ t, languageCode, onClose }) {
  const [messages, setMessages] = useState([{ role: "assistant", text: t.chatSubtitle }]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef(null);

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
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "सेवा उपलब्ध नाही. कृपया पुन्हा प्रयत्न करा." },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function toggleMic() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || isListening) {
      setIsListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = languageCode === "en" ? "en-IN" : languageCode === "mr" ? "mr-IN" : "hi-IN";
    recognition.onresult = (event) => setInput(event.results[0]?.[0]?.transcript ?? "");
    recognition.onend = () => setIsListening(false);
    recognition.start();
    setIsListening(true);
  }

  return (
    <FullscreenModal title={t.chatTitle} closeLabel={t.close} onClose={onClose}>
      <div className="mx-auto flex h-full max-w-2xl flex-col">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pb-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                  msg.role === "user" ? "bg-field-100 text-field-700" : "bg-sky2-100 text-sky2-600"
                }`}
              >
                {msg.role === "user" ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
              </span>
              <div
                className={`max-w-[78%] rounded-2xl px-5 py-3 text-lg leading-relaxed lang-devanagari ${
                  msg.role === "user" ? "bg-field-600 text-white" : "bg-sand-50 text-ink-900"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isSending && (
            <div className="flex items-center gap-2 text-ink-500">
              <Bot className="h-5 w-5" />
              <span className="flex gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-ink-500 [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-ink-500 [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-ink-500" />
              </span>
            </div>
          )}
        </div>

        <div className="border-t-2 border-ink-900/10 pt-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {t.chatQuickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="rounded-full border-2 border-ink-900/15 px-4 py-2 text-base text-ink-700 hover:bg-sand-50 lang-devanagari"
              >
                {prompt}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-3"
          >
            <button
              type="button"
              onClick={toggleMic}
              aria-pressed={isListening}
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-colors ${
                isListening ? "bg-saffron-600 text-white" : "bg-field-600 text-white hover:bg-field-700"
              }`}
            >
              <Mic className="h-6 w-6" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chatPlaceholder}
              className="min-h-[56px] flex-1 rounded-full border-2 border-ink-900/15 bg-white px-5 text-lg text-ink-900 placeholder:text-ink-500 lang-devanagari"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink-900 text-white transition-colors hover:bg-ink-700 disabled:opacity-40"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </FullscreenModal>
  );
}
