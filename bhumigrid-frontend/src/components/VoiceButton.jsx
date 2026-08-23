import { Mic } from "lucide-react";

/**
 * The kiosk's primary, voice-first entry point — a large, prominent
 * green microphone button shown at the top of the dashboard, above the
 * action card grid. Per the brief, voice is the FIRST interaction
 * offered, since it works for citizens who cannot read or type.
 *
 * @param {{
 *   t: Record<string, string>,
 *   isListening: boolean,
 *   onClick: () => void,
 * }} props
 */
export default function VoiceButton({ t, isListening, onClick }) {
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={isListening}
        className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105 sm:h-28 sm:w-28 ${
          isListening ? "bg-saffron-600" : "bg-field-600 animate-micPulse"
        }`}
      >
        {isListening && (
          <span className="absolute inset-0 rounded-full bg-saffron-500/60 animate-pulseRing" />
        )}
        <Mic className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true" />
      </button>
      <div className="text-center">
        <p className="font-display text-lg font-bold text-ink-900 lang-devanagari">
          {isListening ? t.micListening : t.micPrompt}
        </p>
        {!isListening && <p className="text-sm text-ink-500">{t.micPromptSub}</p>}
      </div>
    </div>
  );
}
