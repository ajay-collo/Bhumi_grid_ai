import { useCallback, useEffect, useRef, useState } from "react";
import { UploadCloud, FileText, RotateCcw, Loader2, ScanLine } from "lucide-react";
import { convertJpgToPdf, convertPdfToImage } from "../api/chatApi";
import { uploadDocumentForOcr } from "../api/client";
import FullscreenModal from "./FullscreenModal";

/**
 * Document scanner modal with explicit numbered steps (Step 1: place
 * document, Step 2: scan, Step 3: view result) per the brief's
 * simple, sequential guidance requirement for low-literacy users.
 *
 * @param {{ t: Record<string, string>, onClose: () => void }} props
 */
export default function OcrModal({ t, onClose }) {
  const [mode, setMode] = useState("ocr");
  const [imageFiles, setImageFiles] = useState([]);
  const [conversionStatus, setConversionStatus] = useState("idle");
  const [conversionError, setConversionError] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [imageFormat, setImageFormat] = useState("jpg");
  const imageInputRef = useRef(null);

  function formatFileSize(size) {
    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  function downloadConversion(blob) {
    const extension = blob.type === "application/pdf"
      ? "pdf"
      : blob.type === "application/zip"
        ? "zip"
        : imageFormat;
    const filename = mode === "jpg-to-pdf" ? "converted.pdf" : `converted.${extension}`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleImagesToPdf() {
    if (imageFiles.length === 0) {
      setConversionError(t.ocrSelectImages);
      return;
    }
    setConversionStatus("loading");
    setConversionError("");
    try {
      const blob = await convertJpgToPdf(imageFiles);
      downloadConversion(blob);
      setConversionStatus("done");
    } catch (error) {
      setConversionError(error?.code === "BACKEND_OFFLINE" ? t.ocrBackendOffline : t.ocrConversionError);
      setConversionStatus("error");
    }
  }
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | uploading | done | error
  const [resultText, setResultText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    setSelectedFile(file);
    setStatus("uploading");
    setProgress(0);
    setErrorMessage("");

    try {
      const result = await uploadDocumentForOcr(file, setProgress);
      setResultText(result?.full_text ?? JSON.stringify(result, null, 2));
      setStatus("done");
    } catch (err) {
      setErrorMessage(err?.message ?? "स्कॅन करता आले नाही. पुन्हा प्रयत्न करा.");
      setStatus("error");
    }
  }, []);

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  async function handlePdfToImage() {
    if (!pdfFile) {
      setConversionError(t.ocrSelectPdf);
      return;
    }
    setConversionStatus("loading");
    setConversionError("");
    try {
      const blob = await convertPdfToImage(pdfFile, imageFormat);
      downloadConversion(blob);
      setConversionStatus("done");
    } catch (error) {
      setConversionError(error?.code === "BACKEND_OFFLINE" ? t.ocrBackendOffline : t.ocrConversionError);
      setConversionStatus("error");
    }
  }

  function resetFlow() {
    setSelectedFile(null);
    setProgress(0);
    setStatus("idle");
    setResultText("");
    setErrorMessage("");
  }

  const steps = [
    { num: "1", title: t.ocrStep1Title, desc: t.ocrStep1Desc },
    { num: "2", title: t.ocrStep2Title, desc: t.ocrStep2Desc },
    { num: "3", title: t.ocrStep3Title, desc: t.ocrStep3Desc },
  ];

  return (
    <FullscreenModal title={t.ocrModalTitle} closeLabel={t.close} onClose={onClose}>
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 grid grid-cols-1 gap-2 sm:grid-cols-3" role="tablist" aria-label={t.ocrConversionModes}>
          {[
            ["ocr", t.ocrModeScan],
            ["jpg-to-pdf", t.ocrModeJpgToPdf],
            ["pdf-to-image", t.ocrModePdfToImage],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={mode === value}
              onClick={() => {
                setMode(value);
                setConversionStatus("idle");
                setConversionError("");
              }}
              className={`min-h-[52px] rounded-xl border-2 px-3 py-2 text-sm font-bold lang-devanagari ${
                mode === value
                  ? "border-field-600 bg-field-50 text-field-700"
                  : "border-ink-900/10 bg-white text-ink-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "jpg-to-pdf" && (
          <div className="rounded-3xl bg-sand-50 p-6" aria-busy={conversionStatus === "loading"}>
            <h3 className="font-display text-xl font-bold text-ink-900 lang-devanagari">{t.ocrJpgToPdfTitle}</h3>
            <input
              ref={imageInputRef}
              type="file"
              aria-label={t.ocrSelectImages}
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              multiple
              className="mt-4 block w-full text-base text-ink-700"
              onChange={(event) => {
                const selected = Array.from(event.target.files || []);
                if (selected.some((file) => !/\.(jpe?g|png)$/i.test(file.name))) {
                  setImageFiles([]);
                  setConversionError(t.ocrInvalidImages);
                } else {
                  setImageFiles(selected);
                  setConversionError("");
                }
                setConversionStatus("idle");
              }}
            />
            {imageFiles.length > 0 && (
              <ul className="mt-4 space-y-2 text-sm text-ink-700">
                {imageFiles.map((file, index) => (
                  <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-3">
                    <span className="truncate">{file.name}</span>
                    <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold">
                      {formatFileSize(file.size)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={handleImagesToPdf}
              disabled={imageFiles.length === 0 || conversionStatus === "loading"}
              className="mt-5 min-h-[52px] rounded-full bg-field-600 px-6 py-3 font-bold text-white disabled:opacity-50"
            >
              {conversionStatus === "loading" ? t.ocrConverting : t.ocrConvertToPdf}
            </button>
            {conversionStatus === "loading" && (
              <p className="mt-4 flex items-center gap-2 text-field-700" role="status">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                {t.ocrConverting}
              </p>
            )}
            {conversionStatus === "done" && <p className="mt-3 text-field-700" role="status">{t.ocrDownloadStarted}</p>}
            {conversionError && <p className="mt-3 text-saffron-700" role="alert">{conversionError}</p>}
          </div>
        )}

        {mode === "pdf-to-image" && (
          <div className="rounded-3xl bg-sand-50 p-6" aria-busy={conversionStatus === "loading"}>
            <h3 className="font-display text-xl font-bold text-ink-900 lang-devanagari">{t.ocrPdfToImageTitle}</h3>
            <input
              type="file"
              aria-label={t.ocrSelectPdf}
              accept=".pdf,application/pdf"
              className="mt-4 block w-full text-base text-ink-700"
              onChange={(event) => {
                const selected = event.target.files?.[0] ?? null;
                if (selected && !/\.pdf$/i.test(selected.name)) {
                  setPdfFile(null);
                  setConversionError(t.ocrInvalidPdf);
                } else {
                  setPdfFile(selected);
                  setConversionError("");
                }
                setConversionStatus("idle");
              }}
            />
            {pdfFile && (
              <p className="mt-3 flex items-center justify-between gap-3 text-sm text-ink-700">
                <span className="truncate">{pdfFile.name}</span>
                <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold">
                  {formatFileSize(pdfFile.size)}
                </span>
              </p>
            )}
            <fieldset className="mt-5 flex gap-3">
              <legend className="mb-2 font-semibold text-ink-800">{t.ocrOutputFormat}</legend>
              {["jpg", "png"].map((format) => (
                <button
                  key={format}
                  type="button"
                  aria-pressed={imageFormat === format}
                  onClick={() => setImageFormat(format)}
                    disabled={conversionStatus === "loading"}
                  className={`min-h-[48px] rounded-xl border-2 px-5 font-bold uppercase ${
                    imageFormat === format ? "border-field-600 bg-field-50 text-field-700" : "border-ink-900/10 bg-white text-ink-700"
                  }`}
                >
                  {format}
                </button>
              ))}
            </fieldset>
            <button
              type="button"
              onClick={handlePdfToImage}
              disabled={!pdfFile || conversionStatus === "loading"}
              className="mt-5 min-h-[52px] rounded-full bg-field-600 px-6 py-3 font-bold text-white disabled:opacity-50"
            >
              {conversionStatus === "loading" ? t.ocrConverting : t.ocrConvertToImage}
            </button>
            {conversionStatus === "loading" && (
              <p className="mt-4 flex items-center gap-2 text-field-700" role="status">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                {t.ocrConverting}
              </p>
            )}
            {conversionStatus === "done" && <p className="mt-3 text-field-700" role="status">{t.ocrDownloadStarted}</p>}
            {conversionError && <p className="mt-3 text-saffron-700" role="alert">{conversionError}</p>}
          </div>
        )}

        {mode === "ocr" && <>
        {/* Step-by-step guidance strip */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.num} className="flex flex-col items-center rounded-2xl bg-saffron-50 p-4 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-saffron-600 text-lg font-extrabold text-white">
                {step.num}
              </span>
              <p className="mt-2 font-display text-base font-bold text-ink-900 lang-devanagari">{step.title}</p>
              <p className="mt-1 text-sm text-ink-700 lang-devanagari">{step.desc}</p>
            </div>
          ))}
        </div>

        {status === "idle" && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex min-h-[240px] flex-col items-center justify-center rounded-3xl border-4 border-dashed p-8 text-center transition-colors ${
              isDragging ? "border-field-600 bg-field-50" : "border-ink-900/15 bg-sand-50"
            }`}
          >
            <UploadCloud className="h-14 w-14 text-ink-500" aria-hidden="true" />
            <p className="mt-4 font-display text-xl font-bold text-ink-900 lang-devanagari">{t.ocrDropText}</p>
            <p className="mt-1 text-base text-ink-500 lang-devanagari">{t.ocrDropSubtext}</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 flex min-h-[56px] items-center gap-2 rounded-full bg-field-600 px-7 py-3 text-lg font-bold text-white hover:bg-field-700 lang-devanagari"
            >
              <ScanLine className="h-5 w-5" aria-hidden="true" />
              {t.ocrBrowse}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              aria-label={t.ocrBrowse}
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
        )}

        {status === "uploading" && (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-3xl bg-sand-50 px-4 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-field-600" aria-hidden="true" />
            <p className="font-display text-xl font-bold text-ink-900 lang-devanagari">{t.ocrUploading}</p>
            <p className="max-w-xs truncate text-base text-ink-500">{selectedFile?.name}</p>
            <div className="h-3 w-full max-w-xs overflow-hidden rounded-full bg-ink-900/10">
              <div
                className="h-full rounded-full bg-field-600 transition-all"
                style={{ width: `${progress}%` }}
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
            <span className="font-mono text-base font-semibold text-ink-700">{progress}%</span>
          </div>
        )}

        {status === "done" && (
          <div className="flex flex-col gap-3 rounded-3xl bg-field-50 p-6">
            <div className="flex items-center gap-2 text-field-700">
              <FileText className="h-6 w-6" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold lang-devanagari">{t.ocrResultTitle}</h3>
            </div>
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl border-2 border-ink-900/10 bg-white p-4 font-mono text-base text-ink-900">
              {resultText}
            </pre>
            <button
              type="button"
              onClick={resetFlow}
              className="mt-2 inline-flex min-h-[52px] items-center justify-center gap-2 self-start rounded-full border-2 border-ink-900/20 px-5 py-2.5 text-base font-bold text-ink-700 hover:bg-white lang-devanagari"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              {t.ocrRetry}
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-3xl bg-saffron-50 text-center">
            <p className="text-lg font-semibold text-saffron-700 lang-devanagari">{errorMessage}</p>
            <button
              type="button"
              onClick={resetFlow}
              className="min-h-[52px] rounded-full bg-field-600 px-6 py-3 text-lg font-bold text-white hover:bg-field-700 lang-devanagari"
            >
              {t.ocrRetry}
            </button>
          </div>
        )}
        </>}
      </div>
    </FullscreenModal>
  );
}
