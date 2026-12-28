/**
 * Footer — BhumiGrid AI (Cleaned & Fixed)
 */

import React from "react";
import {
  FileText,
  FileEdit,
  MapPinned,
  ScanLine,
  Bot,
  Mic,
  FileCheck2,
  Sparkles,
  HelpCircle,
  Wheat,
  IndianRupee,
  ShieldCheck,
  ExternalLink,
  Phone,
  Terminal,
  Activity,
  Layers,
  UserPlus,
} from "lucide-react";

const API_BASE_URL = "http://127.0.0.1:8002";

export default function Footer({
  onOpen712,
  onOpenFerfar,
  onOpenMap,
  onOpenOcr,
  onOpenQuiz,
  openChat,
  t,
  lang = "mr",
  onOpenAuth,
  user,
}) {
  const isMr = lang === "mr";

  return (
    <footer className="relative w-full border-t border-slate-200/80 bg-white font-sans text-slate-600">
      
      {/* MULTI-COLUMN WHITE CONTENT GRID */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          
          {/* COLUMN 1: Land Services */}
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                <Layers className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                {isMr ? "भूमी अभिलेख सेवा" : "Land Services"}
              </h3>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpen712}
                  className="group flex w-full items-center justify-between text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-400 transition-colors group-hover:text-emerald-600" />
                    <span>{isMr ? "७/१२ उतारा (7/12 Extract)" : "7/12 Extract (Saat-Baara)"}</span>
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-700">
                    Live
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpen712}
                  className="group flex w-full items-center justify-between text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4 text-slate-400 transition-colors group-hover:text-emerald-600" />
                    <span>{isMr ? "८-अ खाते नोंद (8-A Extract)" : "8-A Holding Extract"}</span>
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenFerfar}
                  className="group flex w-full items-center justify-between text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FileEdit className="h-4 w-4 text-slate-400 transition-colors group-hover:text-emerald-600" />
                    <span>{isMr ? "ई-फेरफार नोंदणी (E-Ferfar)" : "E-Ferfar & Mutation"}</span>
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-700">
                    Workflow
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="group flex w-full items-center justify-between text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <MapPinned className="h-4 w-4 text-slate-400 transition-colors group-hover:text-emerald-600" />
                    <span>{isMr ? "भू-नकाशा (BhuNaksha Cadastral)" : "BhuNaksha Cadastral Map"}</span>
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenOcr}
                  className="group flex w-full items-center justify-between text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <ScanLine className="h-4 w-4 text-slate-400 transition-colors group-hover:text-emerald-600" />
                    <span>{isMr ? "दस्तऐवज OCR स्कॅनर (OCR Scan)" : "Document OCR Scanner"}</span>
                  </span>
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                    AI OCR
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAuth && onOpenAuth("signup")}
                  className="group flex w-full items-center justify-between text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4 text-slate-400 transition-colors group-hover:text-emerald-600" />
                    <span>{isMr ? "नवीन नागरिक खाते नोंदणी" : "Register New Account"}</span>
                  </span>
                  <span className="rounded bg-emerald-100/80 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    New
                  </span>
                </button>
              </li>
            </ul>
          </div>

          {/* COLUMN 2: AI Capabilities */}
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-violet-50 text-violet-600">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                {isMr ? "AI क्षमता व तंत्रज्ञान" : "AI Capabilities"}
              </h3>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={openChat}
                  className="group flex w-full items-center justify-between text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Bot className="h-4 w-4 text-slate-400 transition-colors group-hover:text-violet-600" />
                    <span>{isMr ? "मराठी बहुभाषिक RAG" : "Multilingual Marathi RAG"}</span>
                  </span>
                  <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-medium text-violet-700">
                    Sovereign
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openChat}
                  className="group flex w-full items-center gap-2 text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <Mic className="h-4 w-4 text-slate-400 transition-colors group-hover:text-violet-600" />
                  <span>{isMr ? "आवाज संभाषण (Voice Interface)" : "Voice-First STT & Speech"}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenOcr}
                  className="group flex w-full items-center gap-2 text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <ScanLine className="h-4 w-4 text-slate-400 transition-colors group-hover:text-violet-600" />
                  <span>{isMr ? "भूमी दस्तऐवज व्हिजन पार्सर" : "Land Record Vision Parser"}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openChat}
                  className="group flex w-full items-center gap-2 text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <FileText className="h-4 w-4 text-slate-400 transition-colors group-hover:text-violet-600" />
                  <span>{isMr ? "शासन निर्णय व संदर्भ (GR Citations)" : "Real-time GR Citations"}</span>
                </button>
              </li>
              <li className="flex items-center gap-2 text-slate-500">
                <Activity className="h-4 w-4 text-slate-400" />
                <span>{isMr ? "स्थानिक सोव्हरिन LLM इन्फरन्स" : "100% Offline Sovereign Node"}</span>
              </li>
            </ul>
          </div>

          {/* COLUMN 3: Schemes & Welfare */}
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-50 text-amber-600">
                <Wheat className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                {isMr ? "शासकीय योजना" : "Schemes & Welfare"}
              </h3>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenQuiz}
                  className="group flex w-full items-center justify-between text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-slate-400 transition-colors group-hover:text-amber-600" />
                    <span>{isMr ? "योजना पात्रता तपासणी" : "Eligibility Quiz"}</span>
                  </span>
                  <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                    Interactive
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openChat}
                  className="group flex w-full items-center gap-2 text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <IndianRupee className="h-4 w-4 text-slate-400 transition-colors group-hover:text-amber-600" />
                  <span>{isMr ? "नमो शेतकरी महासन्मान निधी" : "Namo Shetkari Yojana (₹6K)"}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openChat}
                  className="group flex w-full items-center gap-2 text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-slate-400 transition-colors group-hover:text-amber-600" />
                  <span>{isMr ? "१ रुपयात पीक विमा योजना" : "₹1 Crop Insurance Scheme"}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openChat}
                  className="group flex w-full items-center gap-2 text-left text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <Wheat className="h-4 w-4 text-slate-400 transition-colors group-hover:text-amber-600" />
                  <span>{isMr ? "पीएम किसान सन्मान निधी" : "PM-Kisan Samman Nidhi"}</span>
                </button>
              </li>
              <li className="text-xs text-slate-500 pt-1">
                {isMr
                  ? "कृषी विभाग, महाराष्ट्र शासन अधिकृत योजना"
                  : "Agriculture Department, Govt. of Maharashtra"}
              </li>
            </ul>
          </div>

          {/* COLUMN 4: FastAPI & Developers */}
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-sky-50 text-sky-600">
                <Terminal className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                {isMr ? "FastAPI व अधिकृत दुवे" : "FastAPI & Developers"}
              </h3>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={`${API_BASE_URL}/docs`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between text-slate-600 transition-colors hover:text-slate-900"
                >
                  <span className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-slate-400 transition-colors group-hover:text-slate-900" />
                    <span>FastAPI Swagger /docs</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600 group-hover:bg-slate-200">
                    API <ExternalLink className="h-2.5 w-2.5" />
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="https://mahabhumi.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between text-slate-600 transition-colors hover:text-slate-900"
                >
                  <span>{isMr ? "महाभूमी पोर्टल (mahabhumi.gov.in)" : "Mahabhumi Land Portal"}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-slate-900" />
                </a>
              </li>
              <li>
                <a
                  href="https://aaplesarkar.mahaonline.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between text-slate-600 transition-colors hover:text-slate-900"
                >
                  <span>{isMr ? "आपले सरकार (MahaOnline)" : "Aaple Sarkar Portal"}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-slate-900" />
                </a>
              </li>
              <li className="pt-1">
                <a
                  href="tel:18002334600"
                  className="group block rounded-2xl border border-slate-200/90 bg-slate-50/60 p-3 transition-colors hover:border-slate-300 hover:bg-slate-100/60"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5 font-medium text-slate-700">
                      <Phone className="h-3.5 w-3.5 text-emerald-600" />
                      {isMr ? "नागरिक मदत कक्ष" : "Land Records Helpline"}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      Toll Free
                    </span>
                  </div>
                  <p className="mt-1 text-base font-bold tracking-tight text-slate-900">1800-233-4600</p>
                  <p className="text-[11px] text-slate-500">
                    {isMr ? "२४x७ शेतकरी व नागरिक सहाय्यता" : "24x7 Revenue Department Assistance"}
                  </p>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* GIANT BOTTOM WATERMARK 'bhumigrid' */}
      <div className="relative w-full overflow-hidden border-t border-slate-100 bg-gradient-to-b from-white via-slate-50/40 to-slate-100/40 py-3 sm:py-6 select-none pointer-events-none">
        <style>{`
          @keyframes sarvamBhumiColorShift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          .sarvam-animated-bhumigrid-text {
            background: linear-gradient(
              -45deg,
              #059669, #0d9488, #2563eb, #7c3aed, #d97706, #e11d48, #059669
            );
            background-size: 350% 350%;
            animation: sarvamBhumiColorShift 9s ease infinite;
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            color: transparent;
          }
        `}</style>

        <div className="flex items-center justify-center">
          <h2
            aria-hidden="true"
            className="sarvam-animated-bhumigrid-text text-center font-sans text-[17.5vw] font-black tracking-tighter sm:tracking-tight leading-none lowercase select-none pointer-events-none filter drop-shadow-[0_8px_24px_rgba(5,150,105,0.12)]"
          >
            bhumigrid
          </h2>
        </div>
      </div>

      {/* SUB-FOOTER */}
      <div className="border-t border-slate-200/60 bg-slate-50/95 py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 text-center sm:text-left">
            <span>© 2026 BhumiGrid AI.</span>
            <span className="hidden sm:inline">•</span>
            <span>
              {isMr
                ? "जिल्हा प्रशासन व महसूल विभाग, महाराष्ट्र शासन डिजिटल उपक्रम"
                : "A District Administration & Revenue Department Digital Initiative."}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              <span>Govt. of Maharashtra Partner</span>
            </span>
            <span>•</span>
            <span>Data Privacy Compliant</span>
            <span>•</span>
            <a
              href={`${API_BASE_URL}/docs`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 underline-offset-2 hover:underline hover:text-slate-900"
            >
              FastAPI Docs
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}