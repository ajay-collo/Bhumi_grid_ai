import { LANGUAGES } from "../i18n/translations";

/**
 * Language switcher: मराठी | हिंदी | English text pills. Text-based
 * rather than a flag/globe icon, since the language names themselves,
 * in their own script, are the clearest way for a citizen to recognize
 * their language.
 *
 * @param {{ activeLanguage: string, onChange: (code: string) => void }} props
 */
export default function LanguageSelector({ activeLanguage, onChange }) {
  return (
    <div
      className="flex items-center gap-1 rounded-full border-2 border-ink-900/10 bg-sand-50 p-1"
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
            className={`min-h-[44px] rounded-full px-4 py-2 text-base font-bold transition-colors lang-devanagari ${
              isActive ? "bg-field-600 text-white shadow-sm" : "text-ink-700 hover:bg-ink-900/5"
            }`}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
}
