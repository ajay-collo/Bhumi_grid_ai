import { useEffect, useState } from "react";
import { checkBackendHealth } from "../api/client";

const POLL_INTERVAL_MS = 15000;

/**
 * Live backend connection indicator shown in the header.
 *
 * Uses a simple colored dot + text rather than anything decorative —
 * for a low-literacy audience, a green/red dot reads faster than an
 * icon or animation ever could.
 *
 * @param {{ t: Record<string, string> }} props
 */
export default function ConnectionStatus({ t }) {
  const [status, setStatus] = useState("checking"); // "checking" | "online" | "offline"

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      const isHealthy = await checkBackendHealth();
      if (!cancelled) setStatus(isHealthy ? "online" : "offline");
    }

    poll();
    const intervalId = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, []);

  const config = {
    checking: { label: t.statusChecking, dot: "bg-ink-500" },
    online: { label: t.statusOnline, dot: "bg-field-600" },
    offline: { label: t.statusOffline, dot: "bg-saffron-600" },
  }[status];

  return (
    <div
      className="flex items-center gap-2 rounded-full border-2 border-ink-900/10 bg-sand-50 px-3 py-1.5"
      role="status"
      aria-live="polite"
    >
      <span className={`h-3 w-3 rounded-full ${config.dot}`} />
      <span className="text-sm font-semibold text-ink-700 lang-devanagari">{config.label}</span>
    </div>
  );
}
