from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import requests

app = FastAPI()

# 1. CORS Allow - सर्व डोमेन्स आणि पोर्ट्ससाठी परवानगी
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatPayload(BaseModel):
    prompt: Optional[str] = None
    message: Optional[str] = None
    query: Optional[str] = None

# Health Check Root
@app.get("/")
@app.get("/api/health")
async def root():
    return {"status": "online", "message": "BHUMIGRID API Active"}

# Chat Endpoint (/api/chat आणि /api/chat/query दोन्ही हाताळण्यासाठी)
@app.post("/api/chat")
@app.post("/api/chat/query")
async def chat_endpoint(payload: ChatPayload):
    user_query = payload.prompt or payload.message or payload.query or ""
    
    if not user_query:
        return {"reply": "कृपया तुमचा प्रश्न लिहा.", "response": "कृपया तुमचा प्रश्न लिहा."}

    try:
        ollama_res = requests.post(
            "http://127.0.0.1:11434/api/generate",
            json={
                "model": "qwen2.5:7b-instruct",
                "system": "तुम्ही 'भूमी ग्रिड AI' चे अधिकृत सहाय्यक आहात. महाराष्ट्रातील ७/१२, ८-अ, ई-फेरफार आणि शासकीय योजनांबद्दल थोडक्यात सोप्या मराठीत अचूक उत्तरे द्या.",
                "prompt": user_query,
                "stream": False
            },
            timeout=45
        )
        
        if ollama_res.status_code == 200:
            answer = ollama_res.json().get("response", "प्रतिसाद मिळाला नाही.")
            return {"reply": answer, "response": answer}
        else:
            return {"reply": "AI सर्व्हर प्रतिसाद देत नाही.", "response": "AI सर्व्हर प्रतिसाद देत नाही."}

    except Exception as e:
        print(f"Ollama Error: {e}")
        return {
            "reply": "Ollama AI शी संपर्क होऊ शकला नाही. टर्मिनलवर Ollama चालू आहे का तपासा.",
            "response": "Ollama AI शी संपर्क होऊ शकला नाही. टर्मिनलवर Ollama चालू आहे का तपासा."
        }