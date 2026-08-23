import axios from "axios";

/**
 * Base URL for the local FastAPI backend. The kiosk browser and backend
 * run on the same machine in the field, so this points at loopback —
 * it is intentionally NOT proxied through Vite, since the production
 * kiosk build is served statically and talks to the backend directly.
 */
export const API_BASE_URL = "http://127.0.0.1:8001";

/**
 * Shared Axios instance for all backend calls. Centralizing this means
 * every request gets the same base URL, timeout, and error shape without
 * repeating configuration across components.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});

/**
 * Pings the backend root endpoint to determine live connection status.
 * Used by the header's connection indicator on a polling interval.
 *
 * @returns {Promise<boolean>} true if the backend responded successfully.
 */
export async function checkBackendHealth() {
  try {
    const response = await apiClient.get("/", { timeout: 5000 });
    return response.status === 200;
  } catch {
    return false;
  }
}

/**
 * Uploads a scanned document (7/12 extract, property document) for OCR
 * processing. Reports upload progress via the optional callback so the
 * UI can render a determinate progress bar.
 *
 * @param {File} file - The document file selected/dropped by the citizen.
 * @param {(percent: number) => void} [onProgress] - Called with 0-100.
 * @returns {Promise<object>} Parsed OCR result from the backend.
 */
export async function uploadDocumentForOcr(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post("/api/ocr/scan", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (event) => {
      if (onProgress && event.total) {
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    },
  });
  return response.data;
}

/**
 * Sends a citizen's chat message to the AI assistant endpoint (backed
 * by the RAG pipeline / Ollama) and returns the grounded response.
 *
 * @param {string} message - The citizen's question, in any supported language.
 * @param {string} languageCode - Active UI language code ("en" | "mr" | "hi").
 * @returns {Promise<object>} The assistant's response payload.
 */
export async function sendChatMessage(message, languageCode) {
  const response = await apiClient.post("/api/chat/query", {
    message,
    language: languageCode,
  });
  return response.data;
}

/**
 * Looks up a land record by survey/Gat number.
 *
 * @param {string} surveyNumber - The survey or Gat number to search.
 * @returns {Promise<object>} Matching land record data.
 */
export async function queryLandRecord(surveyNumber) {
  const response = await apiClient.get("/api/records/query", {
    params: { survey_number: surveyNumber },
  });
  return response.data;
}
