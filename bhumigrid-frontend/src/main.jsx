import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import BhumiGridPortal from "./components/BhumiGridPortal.jsx";
import AgriCrmDashboard from "./components/AgriCrmDashboard.jsx";
import "./index.css";

/**
 * Lightweight path-based page switcher.
 *
 * This project currently has three independent, standalone screens built
 * at different stages of the thesis project:
 *   - "/"           → the citizen-facing kiosk (App.jsx)
 *   - "/portal"      → the BhumiGrid land-records portal (BhumiGridPortal.jsx)
 *   - "/agri-crm"    → the shop-owner Agri-CRM dashboard (AgriCrmDashboard.jsx)
 *
 * No router library (react-router-dom, etc.) is used here on purpose —
 * each screen is a fully separate experience with no shared navigation
 * state, so a full page load per route is simpler and more reliable than
 * introducing client-side routing machinery for three static entry points.
 *
 * Vite's dev server automatically serves index.html for any path that
 * isn't a real file (SPA fallback is on by default), so visiting
 * http://localhost:5173/portal directly in the browser works out of the
 * box in development. For a production static build, your hosting must
 * be configured to fall back to index.html for unknown paths (e.g.
 * Netlify's _redirects, Vercel's rewrites, or nginx's try_files) — the
 * same requirement any client-rendered SPA route has.
 */
function resolvePageForPath(pathname) {
  if (pathname.startsWith("/agri-crm")) return AgriCrmDashboard;
  if (pathname.startsWith("/portal")) return BhumiGridPortal;
  return App;
}

const PageComponent = resolvePageForPath(window.location.pathname);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PageComponent />
  </React.StrictMode>
);
