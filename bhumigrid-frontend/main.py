import os
import random
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import chromadb
from sentence_transformers import SentenceTransformer
import anthropic

# ------------------------------------------------------------------------------
# 1. App Configuration & Initialization
# ------------------------------------------------------------------------------
app = FastAPI(
    title="BhumiGrid AI & Krushi Seva Kendra API",
    version="1.0.0",
    description="Sovereign Land Intelligence & Integrated Agri-Input E-Commerce Network"
)

# Enable CORS for Frontend Communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize SentenceTransformer Embedding Model
print("Loading Embedding Model...")
embedding_model = SentenceTransformer("intfloat/multilingual-e5-base")

# Initialize ChromaDB Vector Database
VECTOR_DB_DIR = "./vector_db"
chroma_client = chromadb.PersistentClient(path=VECTOR_DB_DIR)
collection = chroma_client.get_or_create_collection(name="maharashtra_services")

# Initialize Anthropic Claude Client
# Ensure ANTHROPIC_API_KEY is set in your environment variables
anthropic_client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", "your-api-key-here"))

# ------------------------------------------------------------------------------
# 2. System Prompts & Constants
# ------------------------------------------------------------------------------
RAG_SYSTEM_PROMPT = """You are an intelligent AI assistant for 'BhumiGrid - Citizen Kiosk' in Maharashtra.
Your primary task is to help farmers and citizens understand land services and government schemes in simple, clear, and accurate Marathi.

[VECTOR DB CONTEXT DATA]
{rag_context}

[RESPONSE INSTRUCTIONS]
1. Answer questions based ONLY on the data provided in [VECTOR DB CONTEXT DATA].
2. Use polite, warm, and easy-to-understand Marathi language suitable for rural users.
3. For document services (7/12, 8-A, e-Ferfar, BhuNaksha): Explain their purpose and step-by-step application process.
4. For government schemes (PM Kisan, Namo Shetkari, Crop Insurance, Solar Pump): Specify financial benefits, eligibility criteria, and required documents.
5. If the answer is not available in the context, politely instruct the user to contact customer support at 1800-233-4600 or visit their nearest CSC center.
"""

# ------------------------------------------------------------------------------
# 3. Pydantic Request & Response Models
# ------------------------------------------------------------------------------
class ChatRequest(BaseModel):
    user_id: Optional[str] = None
    farmer_id: Optional[str] = None
    query: str

class ChatResponse(BaseModel):
    query: str
    response: str
    sources: List[str]

class FarmerRegisterRequest(BaseModel):
    name: str
    mobile: str
    district: str
    taluka: str

class OrderRequest(BaseModel):
    farmer_id: str
    product_id: str
    quantity: int
    delivery_type: str  # 'pickup' or 'delivery'

# ------------------------------------------------------------------------------
# 4. Helper Functions
# ------------------------------------------------------------------------------
def retrieve_context(query: str, top_k: int = 3) -> tuple[str, List[str]]:
    """Encodes user query and retrieves top matching chunks from ChromaDB."""
    try:
        query_vector = embedding_model.encode([f"query: {query}"]).tolist()
        results = collection.query(query_embeddings=query_vector, n_results=top_k)
        
        docs = results.get("documents", [[]])[0]
        ids = results.get("ids", [[]])[0]
        
        context_str = "\n---\n".join(docs) if docs else "No relevant records found."
        return context_str, ids
    except Exception as e:
        print(f"Vector search error: {e}")
        return "No context available due to vector DB lookup error.", []

# ------------------------------------------------------------------------------
# 5. Core RAG API Endpoint
# ------------------------------------------------------------------------------
@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    # Step 1: Query Vector DB
    context_data, source_ids = retrieve_context(request.query)

    # Step 2: Format System Prompt
    formatted_system_prompt = RAG_SYSTEM_PROMPT.format(rag_context=context_data)

    # Step 3: Query Claude API
    try:
        message = anthropic_client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=1000,
            temperature=0.2,
            system=formatted_system_prompt,
            messages=[
                {"role": "user", "content": request.query}
            ]
        )
        ai_response = message.content[0].text
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM Provider Error: {str(e)}")

    return ChatResponse(
        query=request.query,
        response=ai_response,
        sources=source_ids
    )

# ------------------------------------------------------------------------------
# 6. Unique Farmer ID & Profile Endpoints
# ------------------------------------------------------------------------------
@app.post("/api/farmer/register")
async def register_farmer(data: FarmerRegisterRequest):
    # Generate Unique Farmer ID (MH-FARM-2026-XXXX)
    farmer_id = f"MH-FARM-2026-{random.randint(1000, 9999)}"
    return {
        "status": "success",
        "message": "Farmer registered successfully",
        "farmer_id": farmer_id,
        "profile": {
            "name": data.name,
            "mobile": data.mobile,
            "district": data.district,
            "taluka": data.taluka
        }
    }

# ------------------------------------------------------------------------------
# 7. Krushi Seva Kendra E-Commerce Endpoints
# ------------------------------------------------------------------------------
# Mock Product Catalog
MOCK_PRODUCTS = [
    {"id": "PROD-001", "name": "Mahyco Cotton Seed BG-II", "category": "Seeds", "price_inr": 864, "stock": 150, "unit": "packet"},
    {"id": "PROD-002", "name": "Iffco NPK 10:26:26 Fertilizer", "category": "Fertilizer", "price_inr": 1470, "stock": 80, "unit": "bag (50kg)"},
    {"id": "PROD-003", "name": "Urea Fertilizer", "category": "Fertilizer", "price_inr": 266, "stock": 200, "unit": "bag (45kg)"},
    {"id": "PROD-004", "name": "Bayer Confidor Insecticide", "category": "Pesticides", "price_inr": 450, "stock": 45, "unit": "100ml bottle"}
]

@app.get("/api/krushi-seva/products")
async def get_products(category: Optional[str] = None):
    if category:
        filtered = [p for p in MOCK_PRODUCTS if p["category"].lower() == category.lower()]
        return {"products": filtered}
    return {"products": MOCK_PRODUCTS}

@app.post("/api/krushi-seva/order")
async def place_order(order: OrderRequest):
    product = next((p for p in MOCK_PRODUCTS if p["id"] == order.product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    total_amount = product["price_inr"] * order.quantity
    order_id = f"ORD-2026-{random.randint(10000, 99999)}"

    return {
        "status": "confirmed",
        "order_id": order_id,
        "farmer_id": order.farmer_id,
        "product_name": product["name"],
        "quantity": order.quantity,
        "total_amount_inr": total_amount,
        "qr_verification_code": f"QR-{order_id}-{order.farmer_id}",
        "message": "Order placed at Krushi Seva Kendra. Digital invoice generated."
    }

# ------------------------------------------------------------------------------
# 8. Server Health Check
# ------------------------------------------------------------------------------
@app.get("/")
async def root():
    return {"status": "online", "system": "BhumiGrid AI Engine v1.0.0"}