import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Kiosk frontend build config. Dev server runs on 5173 by default;
// the backend (FastAPI) is expected on http://127.0.0.1:8001 and is
// called directly via the API client (see src/api/client.js) rather
// than proxied, since the kiosk browser and backend run on the same
// local machine in the field deployment.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});
