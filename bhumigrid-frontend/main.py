from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    prompt: str | None = None
    message: str | None = None
    query: str | None = None
    language: str | None = "mr"

@app.post("/api/chat")
async def chat(req: ChatRequest):
    msg = req.prompt or req.message or req.query or ""
    
    if req.language == "mr":
        reply = f"तुमचा प्रश्न: '{msg}'\n\nउत्तर: महाभूमी पोर्टलवरून ७/१२ किंवा फेरफार तपासण्यासाठी तुमचा जिल्हा, तालुका आणि गाव निवडून गट क्रमांक टाका."
    else:
        reply = f"Your query: '{msg}'\n\nResponse: To check 7/12 or Ferfar on Mahabhumi portal, select District, Taluka, Village and enter your Gat number."
        
    return {"reply": reply}
