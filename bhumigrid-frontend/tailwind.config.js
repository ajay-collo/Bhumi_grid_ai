/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Design tokens for the Bhumi Grid AI rural/farmer-facing kiosk.
        // Bright, light theme — no dark backgrounds. "field" (forest green)
        // carries land/agriculture meaning; "saffron" is the warm highlight
        // and primary call-to-action color, chosen for outdoor sunlight
        // legibility and cultural familiarity (tricolor-adjacent, not literal).
        field: {
          700: "#14532d",
          600: "#15803d",
          500: "#16a34a",
          100: "#dcfce7",
          50: "#f0fdf4",
        },
        saffron: {
          700: "#c2410c",
          600: "#ea580c",
          500: "#f97316",
          100: "#ffedd5",
          50: "#fff7ed",
        },
        sky2: {
          600: "#0284c7",
          500: "#0ea5e9",
          100: "#e0f2fe",
        },
        plum: {
          600: "#7e22ce",
          500: "#9333ea",
          100: "#f3e8ff",
        },
        ink: {
          900: "#111827",
          700: "#374151",
          500: "#6b7280",
        },
        sand: {
          50: "#f8fafc",
        },
      },
      fontFamily: {
        display: ["Manrope", "Noto Sans Devanagari", "sans-serif"],
        body: ["Inter", "Noto Sans Devanagari", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      keyframes: {
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.8" },
          "70%": { transform: "scale(1.8)", opacity: "0" },
          "100%": { transform: "scale(1.8)", opacity: "0" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        micPulse: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
        },
      },
      animation: {
        pulseRing: "pulseRing 1.8s cubic-bezier(0.4,0,0.6,1) infinite",
        fadeUp: "fadeUp 0.4s ease-out both",
        micPulse: "micPulse 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
