import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import re

from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings
from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

VECTOR_DB_DIR = "./vector_db_ollama"
COLLECTION_NAME = "bhumigrid_land_records"
EMBEDDING_MODEL_NAME = "nomic-embed-text"
OLLAMA_MODEL = "qwen2.5:3b"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("bhumigrid.api")

app = FastAPI(title="BhumiGrid AI RAG Engine")

# Frontend/Portal Integration साठी CORS support
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

logger.info("Initializing Embeddings & ChromaDB...")
embeddings = OllamaEmbeddings(model="nomic-embed-text", base_url="http://127.0.0.1:11434")

vector_store = Chroma(
    persist_directory=VECTOR_DB_DIR,
    embedding_function=embeddings,
    collection_name=COLLECTION_NAME,
)

retriever = vector_store.as_retriever(search_kwargs={"k": 3})

logger.info("Initializing Ollama LLM (%s)...", OLLAMA_MODEL)
llm = ChatOllama(
    model=OLLAMA_MODEL,
    base_url="http://127.0.0.1:11434",
    temperature=0.2,
    num_predict=250,
    repeat_penalty=1.2,
    top_p=0.9,
)

SYSTEM_PROMPT = """तुम्ही 'भूमीग्रीड AI' (BhumiGrid AI) नावाचे महाराष्ट्र जमीन महसूल आणि भू-अभिलेखांचे अधिकृत सहाय्यक आहात.

महत्त्वाचे नियम:
1. नागरिकांनी प्रश्न देवनागरी मराठीत ("सात-बारा उतारा म्हणजे काय?"), इंग्रजीत ("What is 7/12 extract?") किंवा रोमन मराठीत / Minglish मध्ये ("7/12 mnje kay", "satbara kasa kadhaycha") विचारला तरी तुमचे उत्तर नेहमी शुद्ध, सोप्या आणि अचूक देवनागरी मराठीतच द्या.
2. अचूक महसूल शब्द वापरा: Farmer = शेतकरी, 7/12 Extract = ७/१२ उतारा (गाव नमुना ७ आणि १२), Mutation = फेरफार नोंद, Land Record = भूमी अभिलेख, Tehsildar = तहसीलदार, Talathi = तलाठी.
3. खाली दिलेल्या संदर्भाचा (Context) वापर करूनच अचूक उत्तर द्या. संदर्भात माहिती नसल्यास खोटे मराठी शब्द तयार करू नका; त्याऐवजी महाराष्ट्र जमीन महसूल नियमांनुसार सोप्या भाषेत मार्गदर्शन करा.

संदर्भ (Context):
{context}

प्रश्न (Question):
{question}

उत्तर (मराठीत):"""

prompt = ChatPromptTemplate.from_template(SYSTEM_PROMPT)

def format_docs(docs):
    if not docs:
        return "कोणताही थेट संदर्भ सापडला नाही."
    return "\n\n".join(doc.page_content for doc in docs)

rag_chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)

# Farmer / User Profiling साठी Request Model सुधारले आहे
class ChatRequest(BaseModel):
    user_id: Optional[str] = "GUEST_FARMER"  # उदा. FG-892301 किंवा GUEST
    question: str

@app.get("/")
@app.get("/health")
def health_check():
    return {"status": "healthy", "database": "ChromaDB Connected"}

# पोर्टलमधील शोध आणि चॅटसाठी API Endpoints
@app.post("/chat")
@app.post("/api/query")
@app.post("/api/chat")
@app.post("/api/rag/search")  # नवीन Endpoint
async def chat(request: ChatRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="प्रश्न रिकामी असू शकत नाही.")
    
    try:
        clean_question = re.sub(r"^[^\w\u0900-\u097F]+", "", request.question).strip() or request.question.strip()
        logger.info("User [%s] processing question: %s", request.user_id, clean_question)
        response = await rag_chain.ainvoke(clean_question)
        
        return {
            "status": "success",
            "user_id": request.user_id,
            "answer": response,
            "response": response
        }
    except Exception as e:
        logger.error("Error: %s", e)
        raise HTTPException(status_code=500, detail=f"Internal Error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)