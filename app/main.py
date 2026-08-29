from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import requests

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
@app.get("/api/health")
def health_check():
    return {"status": "online", "message": "BHUMIGRID Active"}

@app.api_route("/api/chat", methods=["GET", "POST"])
@app.api_route("/api/chat/", methods=["GET", "POST"])
@app.api_route("/api/chat/query", methods=["GET", "POST"])
async def chat_handler(request: Request):
    user_query = ""
    
    try:
        if request.method == "POST":
            data = await request.json()
            user_query = data.get("prompt") or data.get("message") or data.get("query") or ""
    except Exception:
        pass

    if not user_query:
        user_query = request.query_params.get("prompt") or request.query_params.get("query") or ""

    if not user_query:
        return {"reply": "कृपया प्रश्न विचारा.", "response": "कृपया प्रश्न विचारा."}

    try:
        print(f"Processing query: {user_query}")
        ollama_res = requests.post(
            "http://127.0.0.1:11434/api/generate",
            json={
                "model": "qwen2.5:7b-instruct",
                "system": "तुम्ही भूमी ग्रिड AI चे सहाय्यक आहात. २ ओळींत सोप्या मराठीत उत्तर द्या.",
                "prompt": user_query,
                "stream": False
            },
            timeout=120  # उशिरा उत्तर आले तरी कॅन्सल होणार नाही
        )

        if ollama_res.status_code == 200:
            ans = ollama_res.json().get("response", "उत्तर मिळाले नाही.")
            return {"reply": ans, "response": ans}
        else:
            return {"reply": "AI सर्व्हर व्यस्त आहे.", "response": "AI सर्व्हर व्यस्त आहे."}

    except Exception as e:
        print(f"Ollama Error: {e}")
        return {"reply": "उत्तर मिळण्यास वेळ लागत आहे, पुन्हा प्रयत्न करा.", "response": "Error"}