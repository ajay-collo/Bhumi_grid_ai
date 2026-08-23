import { useState } from "react";
import { PhoneCall, CheckCircle2 } from "lucide-react";
import FullscreenModal from "./FullscreenModal";

/**
 * Help & Inquiry modal — the fallback for any citizen who gets stuck.
 * A single, unmissable button pages a nearby staff member. Kept
 * deliberately simple: no forms, no typing required.
 *
 * @param {{ t: Record<string, string>, onClose: () => void }} props
 */
export default function HelpModal({ t, onClose }) {
  const [requestSent, setRequestSent] = useState(false);

  function handleCallStaff() {
    // Placeholder hook: wire this to a backend endpoint that pages/alerts
    // an on-site kiosk attendant (e.g. POST /api/help/call-staff).
    setRequestSent(true);
  }

  return (
    <FullscreenModal title={t.helpModalTitle} closeLabel={t.close} onClose={onClose}>
      <div className="mx-auto flex max-w-xl flex-col items-center gap-6 py-10 text-center">
        <p className="text-xl text-ink-700 lang-devanagari">{t.helpModalDesc}</p>

        {!requestSent ? (
          <button
            type="button"
            onClick={handleCallStaff}
            className="flex min-h-[72px] items-center gap-3 rounded-full bg-plum-600 px-10 py-4 text-xl font-extrabold text-white shadow-lg hover:bg-plum-600/90 lang-devanagari"
          >
            <PhoneCall className="h-7 w-7" aria-hidden="true" />
            {t.helpCallButton}
          </button>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-field-50 px-8 py-6">
            <CheckCircle2 className="h-12 w-12 text-field-600" aria-hidden="true" />
            <p className="text-xl font-bold text-field-700 lang-devanagari">{t.helpCallSent}</p>
          </div>
        )}
      </div>
    </FullscreenModal>
  );
}
