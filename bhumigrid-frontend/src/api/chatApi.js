const API_BASE_URL = "http://127.0.0.1:8002";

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
