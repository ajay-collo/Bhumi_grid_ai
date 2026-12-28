import { X } from "lucide-react";

/**
 * Shared fullscreen modal shell. Per the brief, every modal (OCR, chat,
 * query, help) is fullscreen with a large, unmissable "बंद करा" (Close)
 * button — small corner "X" buttons are easy for elderly or
 * unfamiliar users to miss or fear tapping incorrectly.
 *
 * @param {{
 *   title: string,
 *   closeLabel: string,
 *   onClose: () => void,
 *   children: React.ReactNode,
 * }} props
 */
export default function FullscreenModal({ title, closeLabel, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-white"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="flex items-center justify-between border-b-2 border-ink-900/10 px-5 py-4 sm:px-8">
        <h2 id="modal-title" className="font-display text-2xl font-extrabold text-ink-900 lang-devanagari">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="flex min-h-[52px] items-center gap-2 rounded-full bg-ink-900 px-5 py-2.5 text-lg font-bold text-white hover:bg-ink-700 lang-devanagari"
        >
          <X className="h-5 w-5" aria-hidden="true" />
          {closeLabel}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">{children}</div>
    </div>
  );
}
