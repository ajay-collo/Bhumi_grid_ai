BHUMIGRID – Offline AI Citizen Kiosk

BHUMIGRID is a privacy-first, air-gapped AI kiosk assistant built to help citizens navigate Maharashtra land records—including 7/12 extracts, 8-A documents, e-Ferfar mutation processes, and state government schemes.

Unlike traditional setups that rely on third-party cloud APIs (such as OpenAI or Anthropic), BHUMIGRID runs its entire processing pipeline locally. This ensures complete data sovereignty, eliminates per-token API fees, and guarantees full functionality in rural locations with limited or zero internet access.

Why BHUMIGRID?

    100% Offline Execution: Operates without an active internet connection or cloud service dependencies.

    Localized Intelligence: Uses qwen2.5:7b-instruct conditioned with land administration context to deliver clear, concise guidance in Marathi and English.

    Data Sovereignty: All citizen queries stay local to the host hardware, preventing external logging or tracking.



  System Architecture:

  ┌─────────────────────────────────────────────────────────────┐
│                 LOCAL HOST MACHINE (KIOSK)                  │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ 1. Frontend (React + Vite)                            │  │
│  │    • Kiosk UI Interface                               │  │
│  │    • Static Local Assets (No External CDNs)           │  │
│  └───────────────────────────┬───────────────────────────┘  │
│                              │ HTTP POST (127.0.0.1:8001)   │
│  ┌───────────────────────────▼───────────────────────────┐  │
│  │ 2. Backend Gateway (FastAPI)                          │  │
│  │    • Multi-method API Routing                         │  │
│  │    • Request Validation & CORS Policy                 │  │
│  └───────────────────────────┬───────────────────────────┘  │
│                              │ REST API (127.0.0.1:11434)   │
│  ┌───────────────────────────▼───────────────────────────┐  │
│  │ 3. Local Inference Engine (Ollama)                    │  │
│  │    • Model: qwen2.5:7b-instruct (Local Storage)        │  │
│  │    • Air-Gapped Response Generation                   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

Tech Stack

    Frontend: React.js, Vite, CSS3

    Backend: Python 3.10+, FastAPI, Uvicorn, Requests

    Local LLM Runtime: Ollama Daemon (qwen2.5:7b-instruct)

    Target OS: Linux / Ubuntu (Standalone Kiosk Hardware)

    Prerequisites

Ensure the following tools are installed on your host system:

    Node.js (v18 or higher)

    Python 3.10+

    Ollama
