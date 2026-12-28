import React from "react";
import LanguageSelector from "./LanguageSelector";

export default function SiteHeader({
  activeLanguage,
  onLanguageChange,
  onOpenAuth,
  onStartKiosk,
}) {
  return (
    <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        
        {/* Left: Logo & Subtitle */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            भ
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl text-slate-900 tracking-tight">
                BhumiGrid
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200">
                AI
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              महाराष्ट्र शासन — डिजिटल भूमी अभिलेख व शेतकरी सहाय्यक
            </p>
          </div>
        </div>

        {/* Right: Language Selector, Badges & Action Buttons */}
        <div className="flex items-center gap-3">
          
          {/* Status Badge */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>सेवा सुरू आहे • ऑनलाइन</span>
          </div>

          {/* Toll Free Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
            <span className="text-emerald-600">📞</span>
            <span>1800-233-4600</span>
            <span className="px-1.5 py-0.5 text-[10px] bg-emerald-100 text-emerald-800 rounded font-bold">
              Toll-Free
            </span>
          </div>

          {/* EN / म Toggle Switch */}
          <LanguageSelector
            activeLanguage={activeLanguage}
            onChange={onLanguageChange}
          />

          {/* Sign In / Register Button */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-all shadow-sm cursor-pointer"
          >
            <span>👤</span>
            <span>साइन इन / नोंदणी (Sign In / Register)</span>
            <span className="text-slate-400">↗</span>
          </button>

          {/* Digital Kiosk CTA */}
          <button
            onClick={onStartKiosk}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all shadow-sm cursor-pointer"
          >
            <span>डिजिटल किओस्क सुरू करा</span>
            <span className="text-emerald-400">↗</span>
          </button>

        </div>

      </div>
    </header>
  );
}