import ConnectionStatus from "./ConnectionStatus";
import LanguageSelector from "./LanguageSelector";
import SealMark from "./SealMark";

/**
 * Top header bar: Maharashtra/govt-style branding mark, today's date,
 * live backend status, and the language switcher. Clean white bar per
 * the brief — no dark surfaces anywhere in this theme.
 *
 * @param {{
 *   t: Record<string, string>,
 *   activeLanguage: string,
 *   onLanguageChange: (code: string) => void,
 * }} props
 */
export default function Header({ t, activeLanguage, onLanguageChange }) {
  const today = new Date().toLocaleDateString(
    activeLanguage === "en" ? "en-IN" : `${activeLanguage}-IN`,
    { day: "numeric", month: "long", year: "numeric" }
  );

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink-900/10 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-field-50 text-field-700">
            <SealMark className="h-8 w-8" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-xl font-extrabold text-ink-900 lang-devanagari">
              {t.brandName}
            </p>
            <p className="text-sm text-ink-500">{t.brandNameSub} · {t.brandTagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden rounded-full border-2 border-ink-900/10 bg-sand-50 px-3 py-1.5 text-sm font-semibold text-ink-700 md:inline-block">
            {today}
          </span>
          <ConnectionStatus t={t} />
          <LanguageSelector activeLanguage={activeLanguage} onChange={onLanguageChange} />
        </div>
      </div>
    </header>
  );
}
