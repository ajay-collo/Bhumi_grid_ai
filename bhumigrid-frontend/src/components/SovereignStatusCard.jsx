import React from 'react';

export default function SovereignStatusCard({ ttftLatency = 120 }) {
  return (
    <div className="flex items-center gap-4 p-3 bg-slate-900/80 border border-slate-700/60 rounded-xl text-xs text-slate-300">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="font-semibold text-emerald-400">Offline Sovereign Node</span>
      </div>
      <div className="border-l border-slate-700 pl-4">
        <span>TTFT Latency: <strong className="text-amber-400">{ttftLatency} ms</strong></span>
      </div>
      <div className="border-l border-slate-700 pl-4">
        <span>Engine: <strong className="text-cyan-400">Ollama Llama-3 + ChromaDB</strong></span>
      </div>
    </div>
  );
}
