import ConnectionStatus from "./ConnectionStatus";
import LanguageSelector from "./LanguageSelector";
import SealMark from "./SealMark";
import { User, LogOut } from "lucide-react";

/**
 * Integrated Header component with Auth, Language Toggle, and Date
 */
export default function Header({ 
  t, 
  lang, 
  onLanguageChange, 
  onOpenAuth, 
  user, 
  onLogout 
}) {
  const activeLang = lang || "mr";
  const today = new Date().toLocaleDateString(
    activeLang === "en" ? "en-IN" : `${activeLang}-IN`,
    { day: "numeric", month: "long", year: "numeric" }
  );

  return (
    <header className="sticky top-0 z-40 border-b-2 border-slate-200/80 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        
        {/* Branding & Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <SealMark className="h-8 w-8" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-xl font-extrabold text-slate-900 lang-devanagari">
              {t?.brandName || "भूमीनकाशा / BhumiGrid"}
            </p>
            <p className="text-sm text-slate-500">
              {t?.brandNameSub || "महाराष्ट्र शासन"} · {t?.brandTagline || "डिजिटल भूमी व शेतकरी सेवा"}
            </p>
          </div>
        </div>

        {/* Right Action Items */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Today's Date */}
          <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 md:inline-block">
            {today}
          </span>

          {/* Backend Connection Status */}
          <ConnectionStatus t={t} />

          {/* Language Switcher */}
          <LanguageSelector activeLanguage={activeLang} onChange={onLanguageChange} />

          {/* User Auth Section */}
          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 p-1 pl-3">
              <span className="text-xs font-bold text-slate-700">{user.name || "नागरिक"}</span>
              <button
                onClick={onLogout}
                title="Log Out"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-rose-600 shadow-sm hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth("signin")}
              className="flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition-transform hover:scale-105"
            >
              <User className="h-3.5 w-3.5" />
              <span>साइन इन / Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}