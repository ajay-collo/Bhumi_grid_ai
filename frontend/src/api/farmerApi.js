const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8002";

async function parseResponse(response) {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = body?.detail;
    const message = Array.isArray(detail)
      ? detail.map((issue) => issue.msg).join(", ")
      : detail || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return body;
}

export async function checkFarmerEligibility(payload) {
  const response = await fetch(`${API_BASE_URL}/api/farmer/check-eligibility`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(response);
}

export async function getFarmerById(farmerId) {
  const response = await fetch(
    `${API_BASE_URL}/api/farmer/${encodeURIComponent(farmerId)}`,
  );
  return parseResponse(response);
}
