const API_BASE_URL = "http://127.0.0.1:8002";

async function convertFile(endpoint, formData) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      body: formData,
    });
  } catch (cause) {
    const error = new Error("Cannot reach backend server");
    error.code = "BACKEND_OFFLINE";
    error.cause = cause;
    throw error;
  }

  if (!response.ok) {
    let detail;
    try {
      detail = (await response.json()).detail;
    } catch {
      detail = null;
    }
    const error = new Error(detail || `Conversion failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return response.blob();
}

export async function convertJpgToPdf(files) {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }
  return convertFile("/api/ocr/convert/jpg-to-pdf", formData);
}

export async function convertPdfToImage(file, format = "jpg") {
  const formData = new FormData();
  formData.append("file", file);
  return convertFile(
    `/api/ocr/convert/pdf-to-image?format=${encodeURIComponent(format)}`,
    formData,
  );
}

export async function getFarmerById(farmerId) {
  const normalizedId = farmerId.trim().toUpperCase();
  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/farmer/${encodeURIComponent(normalizedId)}`,
    );
  } catch (cause) {
    const error = new Error("Cannot reach backend server");
    error.code = "BACKEND_OFFLINE";
    error.cause = cause;
    throw error;
  }

  if (!response.ok) {
    const error =
      response.status === 404
        ? new Error("Farmer ID not found")
        : new Error(`Farmer lookup failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export async function createFarmerId(payload) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/farmer`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (cause) {
    const error = new Error("Cannot reach backend server");
    error.code = "BACKEND_OFFLINE";
    error.cause = cause;
    throw error;
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(
      body?.detail
        ? Array.isArray(body.detail)
          ? body.detail.map((issue) => issue.msg).join(", ")
          : body.detail
        : `Farmer registration failed (${response.status})`,
    );
    error.status = response.status;
    throw error;
  }

  return body;
}

export async function getFarmerStats() {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/farmer/stats`);
  } catch (cause) {
    const error = new Error("Cannot reach backend server");
    error.code = "BACKEND_OFFLINE";
    error.cause = cause;
    throw error;
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(
      body?.detail || `Farmer stats request failed (${response.status})`,
    );
    error.status = response.status;
    throw error;
  }

  return body;
}

export async function recordFarmerAuthEvent({
  farmerId,
  loginMethod,
  status,
}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/farmer/auth-event`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        farmer_id: farmerId || null,
        login_method: loginMethod,
        status,
      }),
    });
  } catch (cause) {
    const error = new Error("Cannot reach backend server");
    error.code = "BACKEND_OFFLINE";
    error.cause = cause;
    throw error;
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(
      body?.detail || `Auth event request failed (${response.status})`,
    );
    error.status = response.status;
    throw error;
  }

  return body;
}

export async function sendChatMessage(
  prompt,
  lang = "mr",
  userId = "GUEST_FARMER",
  timeoutMs = 90000
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}/api/rag/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        user_id: userId,
        question: prompt,
        lang,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`API Error ${response.status}: ${errText}`);
    }

    const data = await response.json();

    const answer =
      data.answer ??
      data.response ??
      data.reply ??
      data.result ??
      (typeof data === "string" ? data : JSON.stringify(data));

    return { answer, raw: data };
  } finally {
    clearTimeout(timer);
  }
}
