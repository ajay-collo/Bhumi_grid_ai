# Bhumi Grid AI — Rural Citizen Kiosk Frontend

React (Vite) + Tailwind CSS frontend for the Bhumi Grid AI self-service
land-records kiosk, redesigned for farmers (शेतकरी) and rural citizens:
bright light theme, extra-large touch targets, Marathi-first copy, and
a voice-first entry point. Talks to a local FastAPI backend at
`http://127.0.0.1:8001`.

## Design choices for this audience

- **No dark mode** — pure white / soft warm-gray backgrounds only, for
  outdoor sunlight legibility.
- **Color-coded cards** — each of the four services uses a distinct
  saturated color (green, saffron, blue, purple) so a citizen who
  cannot read can still tell them apart by color + icon shape alone.
- **Marathi-first** — every label shows Marathi at full size with the
  English/other-language term as a smaller sub-label underneath, not
  the other way around.
- **Voice-first** — a large green mic button sits above the dashboard
  grid, not buried inside the chat screen.
- **Step-by-step OCR guidance** — the scanner modal shows Step 1 / 2 / 3
  before the upload area, per the brief.
- **Fullscreen modals with a large, labeled close button** ("बंद करा")
  instead of a small corner "X", so it's never missed or feared.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:5173)
npm run dev

# 3. Production build (outputs to dist/)
npm run build
npm run preview
```

## Packages used

| Package | Purpose |
|---|---|
| `react`, `react-dom` | UI framework |
| `vite`, `@vitejs/plugin-react` | Build tooling / dev server |
| `tailwindcss`, `postcss`, `autoprefixer` | Styling |
| `lucide-react` | Icon set |
| `axios` | API client (see `src/api/client.js`) |

## Project structure

```
src/
├── api/client.js          # Axios instance + typed API calls to FastAPI
├── i18n/translations.js   # Marathi (default) / Hindi / English UI strings
├── components/
│   ├── Header.jsx           # White bar: branding, date, status, language
│   ├── ConnectionStatus.jsx # Polls backend health every 15s
│   ├── LanguageSelector.jsx # मराठी | हिंदी | English text pills
│   ├── VoiceButton.jsx      # Large green mic — primary entry point
│   ├── Dashboard.jsx        # Voice button + hero + 4-card grid
│   ├── Hero.jsx
│   ├── ActionCard.jsx       # Massive colorful touch card
│   ├── SealMark.jsx         # Small header branding emblem (SVG)
│   ├── FullscreenModal.jsx  # Shared modal shell w/ large "बंद करा" button
│   ├── OcrModal.jsx         # Step 1/2/3 guidance + upload + result
│   ├── ChatDrawer.jsx       # Fullscreen AI assistant, voice + text
│   ├── QueryModal.jsx       # 7/12 & 8A survey number lookup
│   └── HelpModal.jsx        # "Call Staff" fallback for stuck users
└── App.jsx                  # Root: language + overlay state
```

## Backend endpoints expected

The API client (`src/api/client.js`) currently expects these FastAPI
routes. Adjust paths there to match your actual backend router names:

- `GET  /` — health check (used for the connection status indicator)
- `POST /api/ocr/scan` — multipart file upload → `{ full_text, ... }`
- `POST /api/chat/query` — `{ message, language }` → `{ answer }`
- `GET  /api/records/query?survey_number=...` — land record lookup

## Notes

- **Voice input** in the chat drawer uses the browser's native
  `SpeechRecognition` API where available (Chrome/Edge). It degrades
  gracefully (mic button becomes inert) on browsers without support —
  no extra dependency required.
- **Accessibility**: all interactive elements meet a 44px minimum touch
  target, visible focus rings are enforced globally (`src/index.css`),
  and `prefers-reduced-motion` is respected.
- **Offline fonts**: currently loaded from Google Fonts via `index.html`
  for development convenience. For a fully air-gapped kiosk deployment,
  download the Manrope, Inter, Noto Sans Devanagari, and IBM Plex Mono
  font files and self-host them (swap the `<link>` tags for local
  `@font-face` declarations in `index.css`).
