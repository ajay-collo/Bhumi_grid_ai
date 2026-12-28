BHUMIGRID – Offline AI Citizen Kiosk

BHUMIGRID is a privacy-first, air-gapped AI kiosk assistant built to help citizens navigate Maharashtra land records—including 7/12 extracts, 8-A documents, e-Ferfar mutation processes, and state government schemes.

Unlike traditional setups that rely on third-party cloud APIs (such as OpenAI or Anthropic), BHUMIGRID runs its entire processing pipeline locally. This ensures complete data sovereignty, eliminates per-token API fees, and guarantees full functionality in rural locations with limited or zero internet access.

Why BHUMIGRID?

    100% Offline Execution: Operates without an active internet connection or cloud service dependencies.

    Localized Intelligence: Uses qwen2.5:7b-instruct conditioned with land administration context to deliver clear, concise guidance in Marathi and English.

    Data Sovereignty: All citizen queries stay local to the host hardware, preventing external logging or tracking.



  System Architecture:

```text
+-------------------------------------------------------------+
|                 LOCAL HOST MACHINE (KIOSK)                  |
|                                                             |
|  +-------------------------------------------------------+  |
|  | 1. Frontend (React + Vite)                            |  |
|  |    - Kiosk UI Interface                               |  |
|  |    - Static Local Assets (No External CDNs)           |  |
|  +---------------------------+---------------------------+  |
|                              | HTTP POST (127.0.0.1:8002)   |
|  +---------------------------v---------------------------+  |
|  | 2. Backend Gateway (FastAPI)                          |  |
|  |    - Multi-method API Routing                         |  |
|  |    - Request Validation & CORS Policy                 |  |
|  +---------------------------+---------------------------+  |
|                              | REST API (127.0.0.1:11434)   |
|  +---------------------------v---------------------------+  |
|  | 3. Local Inference Engine (Ollama)                    |  |
|  |    - Model: qwen2.5:7b-instruct (Local Storage)        |  |
|  |    - Air-Gapped Response Generation                   |  |
|  +-------------------------------------------------------+  |
+-------------------------------------------------------------+
```

    Frontend: React.js, Vite, CSS3

    Backend: Python 3.10+, FastAPI, Uvicorn, Requests

    Local LLM Runtime: Ollama Daemon (qwen2.5:7b-instruct)

    Target OS: Linux / Ubuntu (Standalone Kiosk Hardware)

    Prerequisites

Ensure the following tools are installed on your host system:

    Node.js (v18 or higher)

    Python 3.10+

    Ollama

Farmer eligibility checks are available locally at `POST /api/farmer/check-eligibility`, with saved records retrievable at `GET /api/farmer/{farmer_id}`. Generated IDs and eligibility results are stored in the project-root `farmer_records.sqlite3` database. The preliminary checks use landholding of at most 2 hectares for PM-Kisan, PM-Kisan receipt for Namo Shetkari (assuming a Maharashtra farmer), any positive landholding for crop insurance, and an available water source for a solar pump. These are not an official government eligibility determination.

Run the API on loopback with `python -m uvicorn main:app --host 127.0.0.1 --port 8002` (or `python main.py`). CORS is allowed for the local Vite origins `http://localhost:5173` and `http://127.0.0.1:5173`. To start the local frontend, run `cd frontend && npm install && npm run dev`; it uses the local API at `http://127.0.0.1:8002` by default. Set `VITE_API_BASE_URL` to use a different local API address.
