import React, { useState } from "react";
import { X, Send, Bot, User, Sparkles } from "lucide-react";

const API_BASE_URL = "http://127.0.0.1:8002";

export default function ChatDrawer({ isOpen, onClose, lang = "en" }) {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text:
        lang === "mr"
          ? "नमस्कार! मी तुमचा डिजिटल भूमी सहाय्यक आहे. ७/१२, ८-अ, फेरफार किंवा जमीन मोजणीबद्दल प्रश्न विचारा."
          : "Hello! I am your Digital Bhumi Assistant. Ask me about 7/12 extract, 8A, Ferfar, or land measurement.",
    },
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const quickPrompts =
    lang === "mr"
      ? [
          "📜 ७/१२ उतारा कसा पहावा?",
          "📑 ८-अ उतारा म्हणजे काय?",
          "🔄 ई-फेरफार प्रक्रिया कशी होते?",
          "📐 जमीन मोजणीसाठी अर्ज कसा करावा?",
        ]
      : [
          "📜 How to view 7/12 extract?",
          "📑 What is 8A extract?",
          "🔄 How does e-Ferfar work?",
          "📐 How to apply for land measurement?",
        ];

  const handleSend = async (textToSend) => {
    const query = (typeof textToSend === "string" ? textToSend : inputMsg).trim();
    if (!query || loading) return;

    const updatedMessages = [...messages, { sender: "user", text: query }];
    setMessages(updatedMessages);
    if (typeof textToSend !== "string") {
      setInputMsg("");
    }
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/rag/search`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify({
          user_id: "GUEST_FARMER",
          question: query,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const botAnswer =
        data.answer ??
        data.response ??
        data.reply ??
        data.result ??
        (typeof data === "string" ? data : JSON.stringify(data));

      setMessages([
        ...updatedMessages,
        {
          sender: "bot",
          text: botAnswer || "No answer received. Please try again.",
        },
      ]);
    } catch (error) {
      console.error("RAG API Error:", error);
      setMessages([
        ...updatedMessages,
        {
          sender: "bot",
          text: `Could not connect to backend (${error.message}). Make sure FastAPI is running on port 8001.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="flex h-[85vh] w-full max-w-2xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Digital Bhumi Assistant
              </h2>
              <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Active (RAG)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close chat drawer"
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                msg.sender === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                }`}
              >
                {msg.sender === "user" ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap shadow-sm ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white rounded-tr-none"
                    : "bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200/60"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium p-2">
              <Sparkles className="h-4 w-4 animate-spin text-blue-600" />
              Generating response...
            </div>
          )}
        </div>

        <div className="px-6 py-2 bg-slate-50/50 border-t border-slate-100">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-all shadow-sm"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 bg-white flex items-center gap-2">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type your query here..."
            className="flex-1 rounded-full border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputMsg.trim() || loading}
            aria-label="Send message"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
