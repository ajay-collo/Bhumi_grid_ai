import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { queryLandRecord } from "../api/client";
import FullscreenModal from "./FullscreenModal";

/**
 * 7/12 & 8A extract lookup modal by survey/Gat number.
 *
 * @param {{ t: Record<string, string>, onClose: () => void }} props
 */
export default function QueryModal({ t, onClose }) {
  const [surveyNumber, setSurveyNumber] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [record, setRecord] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSearch(event) {
    event.preventDefault();
    if (!surveyNumber.trim()) return;
    setStatus("loading");
    setErrorMessage("");
    try {
      const result = await queryLandRecord(surveyNumber.trim());
      setRecord(result);
      setStatus("done");
    } catch (err) {
      setErrorMessage(err?.message ?? "नोंद सापडली नाही. क्रमांक तपासा.");
      setStatus("error");
    }
  }

  return (
    <FullscreenModal title={t.queryModalTitle} closeLabel={t.close} onClose={onClose}>
      <div className="mx-auto max-w-xl">
        <label htmlFor="survey-input" className="block text-lg font-bold text-ink-900 lang-devanagari">
          {t.querySurveyLabel}
        </label>
        <form onSubmit={handleSearch} className="mt-3 flex gap-3">
          <input
            id="survey-input"
            type="text"
            value={surveyNumber}
            onChange={(e) => setSurveyNumber(e.target.value)}
            placeholder="उदा. 142/3A"
            className="min-h-[56px] flex-1 rounded-full border-2 border-ink-900/15 bg-white px-5 font-mono text-lg text-ink-900 placeholder:text-ink-500"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="flex min-h-[56px] items-center gap-2 rounded-full bg-field-600 px-6 text-lg font-bold text-white hover:bg-field-700 disabled:opacity-50 lang-devanagari"
          >
            {status === "loading" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
            {t.querySearchButton}
          </button>
        </form>

        {status === "done" && record && (
          <pre className="mt-6 max-h-72 overflow-auto whitespace-pre-wrap rounded-2xl border-2 border-ink-900/10 bg-sand-50 p-5 font-mono text-base text-ink-900">
            {JSON.stringify(record, null, 2)}
          </pre>
        )}

        {status === "error" && (
          <p className="mt-5 text-lg font-semibold text-saffron-700 lang-devanagari">{errorMessage}</p>
        )}
      </div>
    </FullscreenModal>
  );
}
