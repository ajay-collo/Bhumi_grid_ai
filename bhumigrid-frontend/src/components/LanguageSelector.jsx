import React from "react";
import { LANGUAGES } from "../i18n/translations";

/**
 * Modern EN / म Sliding Pill Toggle & Multi-Language Selector
 *
 * @param {{ activeLanguage: string, onChange: (code: string) => void }} props
 */
export default function LanguageSelector({ activeLanguage, onChange }) {
  const isEnglish = activeLanguage === "en";

  const handleToggle = () => {
    const nextLang = isEnglish ? "mr" : "en";
    if (typeof onChange === "function") {
      onChange(nextLang);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {/* 1. Primary Sliding Pill Switch (EN / म Toggle) */}
      <div
        onClick={handleToggle}
        className="relative flex h-10 w-24 cursor-pointer select-none items-center rounded-full bg-[#085b73] p-1 shadow-md transition-all duration-300 hover:opacity-95"
        role="button"
        tabIndex={0}
        aria-label="भाषा निवडा / Toggle language"
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleToggle()}
      >
        {/* Sliding White Circle Pill */}
        <div
          className={`absolute top-1 flex h-8 w-10 items-center justify-center rounded-full bg-white shadow-md transition-all duration-300 ease-in-out ${
            isEnglish ? "left-1" : "left-[calc(100%-2.75rem)]"
          }`}
        >
          <span className="text-sm font-extrabold text-[#085b73]">
            {isEnglish ? "EN" : "म"}
          </span>
        </div>

        {/* Background Text Labels */}
        <div className="flex w-full items-center justify-between px-3 text-sm font-bold text-white">
          <span className={`transition-opacity duration-200 ${isEnglish ? "opacity-0" : "opacity-100"}`}>
            EN
          </span>
          <span className={`transition-opacity duration-200 ${!isEnglish ? "opacity-0" : "opacity-100"}`}>
            म
          </span>
        </div>
      </div>

      {/* 2. Original Text Pills (Preserved from original component) */}
      {LANGUAGES && LANGUAGES.length > 0 && (
        <div
          className="hidden sm:flex items-center gap-1 rounded-full border-2 border-ink-900/10 bg-sand-50 p-1"
          role="radiogroup"
          aria-label="भाषा निवडा / Select language"
        >
          {LANGUAGES.map((lang) => {
            const isActive = lang.code === activeLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => onChange(lang.code)}
                className={`min-h-[38px] rounded-full px-4 py-1.5 text-sm font-bold transition-all duration-200 lang-devanagari ${
                  isActive
                    ? "bg-field-600 text-white shadow-sm"
                    : "text-ink-700 hover:bg-ink-900/5"
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}