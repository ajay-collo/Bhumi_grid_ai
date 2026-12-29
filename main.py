import hashlib
import json
import logging
import re
import sqlite3
import string
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Literal, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.database import get_database_url, get_db_connection, init_db
from app.farmer.routes import router as farmer_router
from backend.ocr_routes import router as ocr_router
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
FARMER_DB_PATH = Path(__file__).resolve().parent / "farmer_records.sqlite3"
FARMER_ID_ALPHABET = string.ascii_uppercase + string.digits

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("bhumigrid.api")

app = FastAPI(title="BhumiGrid AI RAG Engine")
app.include_router(farmer_router)
app.include_router(ocr_router)

@app.on_event("startup")
def initialize_postgresql() -> None:
    init_db()

# Frontend/Portal Integration साठी CORS support
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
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


class FarmerEligibilityRequest(BaseModel):
    farmer_name: str = Field(min_length=1, max_length=200)
    district: str = Field(min_length=1, max_length=100)
    taluka: str = Field(min_length=1, max_length=100)
    village: str = Field(min_length=1, max_length=100)
    land_area_hectares: float = Field(gt=0, allow_inf_nan=False)
    has_water_source: bool
    receives_pm_kisan: bool
    survey_no: Optional[str] = Field(default=None, max_length=100)


class FarmerRegistrationRequest(BaseModel):
    farmer_name: str = Field(min_length=1, max_length=200)
    district: str = Field(min_length=1, max_length=100)
    taluka: str = Field(min_length=1, max_length=100)
    village: str = Field(min_length=1, max_length=100)
    land_crop_note: Optional[str] = Field(default=None, max_length=500)


class FarmerAuthEventRequest(BaseModel):
    farmer_id: Optional[str] = Field(default=None, max_length=100)
    login_method: Literal[
        "Unique Farmer ID",
        "New Farmer ID",
        "OTP",
        "Mobile/Email OTP",
        "Google",
        "SSO",
        "Demo",
    ]
    status: str = Field(pattern="^(success|not_found|error)$")


def _clean_farmer_request(request: FarmerEligibilityRequest) -> dict:
    details = request.model_dump()
    for field in ("farmer_name", "district", "taluka", "village"):
        details[field] = details[field].strip()
        if not details[field]:
            raise HTTPException(status_code=422, detail=f"{field} must not be blank")
    if details["survey_no"] is not None:
        details["survey_no"] = details["survey_no"].strip() or None
    details["land_area_hectares"] = round(details["land_area_hectares"], 6)
    return details


def _clean_farmer_registration(request: FarmerRegistrationRequest) -> dict:
    details = request.model_dump()
    for field in ("farmer_name", "district", "taluka", "village"):
        details[field] = details[field].strip()
        if not details[field]:
            raise HTTPException(status_code=422, detail=f"{field} must not be blank")
    if details["land_crop_note"] is not None:
        details["land_crop_note"] = details["land_crop_note"].strip() or None
    return details


def _district_code(district: str) -> str:
    letters = re.sub(r"[^A-Za-z]", "", district).upper()
    if len(letters) >= 3:
        return letters[:3]
    return hashlib.sha256(district.casefold().encode("utf-8")).hexdigest()[:3].upper()


def _scheme_eligibility(details: dict) -> dict:
    land_area = details["land_area_hectares"]
    eligible_pm_kisan = land_area <= 2.0
    eligible_namo = details["receives_pm_kisan"]
    eligible_crop_insurance = land_area > 0
    eligible_solar_pump = details["has_water_source"]

    return {
        "pm_kisan": {
            "name_en": "PM-Kisan Samman Nidhi",
            "name_mr": "पीएम-किसान सन्मान निधी",
            "eligible": eligible_pm_kisan,
            "reason_en": (
                "Landholding is 2 hectares or less."
                if eligible_pm_kisan
                else "Landholding is greater than 2 hectares."
            ),
            "reason_mr": (
                "जमीनधारणा २ हेक्टर किंवा त्यापेक्षा कमी आहे."
                if eligible_pm_kisan
                else "जमीनधारणा २ हेक्टरपेक्षा जास्त आहे."
            ),
        },
        "namo_shetkari": {
            "name_en": "Namo Shetkari Mahasanman Nidhi",
            "name_mr": "नमो शेतकरी महासन्मान निधी",
            "eligible": eligible_namo,
            "reason_en": (
                "You receive PM-Kisan; Maharashtra scheme eligibility is assumed."
                if eligible_namo
                else "Receiving PM-Kisan is required for this check."
            ),
            "reason_mr": (
                "आपण पीएम-किसानचा लाभ घेत असल्याने महाराष्ट्र योजनेसाठी पात्र."
                if eligible_namo
                else "या तपासणीसाठी पीएम-किसानचा लाभ मिळणे आवश्यक आहे."
            ),
        },
        "crop_insurance": {
            "name_en": "₹1 Crop Insurance Scheme",
            "name_mr": "₹१ पीक विमा योजना",
            "eligible": eligible_crop_insurance,
            "reason_en": (
                "A positive landholding was provided."
                if eligible_crop_insurance
                else "A registered landholding is required."
            ),
            "reason_mr": (
                "सकारात्मक जमीनधारणा नोंदवली आहे."
                if eligible_crop_insurance
                else "नोंदणीकृत जमीनधारणा आवश्यक आहे."
            ),
        },
        "solar_farm_pump": {
            "name_en": "Solar Farm Pump Scheme",
            "name_mr": "सौर कृषी पंप योजना",
            "eligible": eligible_solar_pump,
            "reason_en": (
                "A water source is available."
                if eligible_solar_pump
                else "A water source is required for this check."
            ),
            "reason_mr": (
                "पाण्याचा स्रोत उपलब्ध आहे."
                if eligible_solar_pump
                else "या तपासणीसाठी पाण्याचा स्रोत आवश्यक आहे."
            ),
        },
    }


def _create_farmer_table(connection: sqlite3.Connection) -> None:
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS farmers (
            farmer_id TEXT PRIMARY KEY,
            identity_key TEXT NOT NULL UNIQUE,
            details_json TEXT NOT NULL,
            eligibility_json TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )


def _save_or_get_farmer(details: dict, eligibility: dict) -> tuple[str, bool, str]:
    identity_json = json.dumps(details, sort_keys=True, ensure_ascii=False)
    identity_key = hashlib.sha256(identity_json.encode("utf-8")).hexdigest()
    with sqlite3.connect(FARMER_DB_PATH, timeout=10) as connection:
        connection.execute("PRAGMA busy_timeout = 10000")
        _create_farmer_table(connection)
        connection.execute("BEGIN IMMEDIATE")
        existing = connection.execute(
            "SELECT farmer_id, created_at FROM farmers WHERE identity_key = ?",
            (identity_key,),
        ).fetchone()
        if existing:
            return existing[0], True, existing[1]

        year = date.today().year
        for attempt in range(1000):
            seed = f"{identity_key}:{year}:{attempt}".encode("utf-8")
            suffix_number = int.from_bytes(hashlib.sha256(seed).digest()[:8], "big")
            suffix = ""
            for _ in range(6):
                suffix = FARMER_ID_ALPHABET[suffix_number % len(FARMER_ID_ALPHABET)] + suffix
                suffix_number //= len(FARMER_ID_ALPHABET)
            farmer_id = f"MH-{_district_code(details['district'])}-{year}-{suffix}"
            created_at = datetime.now(timezone.utc).isoformat()
            try:
                connection.execute(
                    """
                    INSERT INTO farmers
                        (farmer_id, identity_key, details_json, eligibility_json, created_at)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        farmer_id,
                        identity_key,
                        json.dumps(details, ensure_ascii=False),
                        json.dumps(eligibility, ensure_ascii=False),
                        created_at,
                    ),
                )
                return farmer_id, False, created_at
            except sqlite3.IntegrityError:
                collision = connection.execute(
                    "SELECT farmer_id FROM farmers WHERE farmer_id = ?", (farmer_id,)
                ).fetchone()
                if collision is None:
                    raise
        raise RuntimeError("Unable to generate a unique farmer ID")


def _save_farmer_postgres(
    details: dict,
    eligibility: dict,
    created_source: str = "registration",
) -> tuple[str, bool, str]:
    if not get_database_url():
        raise HTTPException(
            status_code=503,
            detail="PostgreSQL backend is not configured",
        )

    identity_json = json.dumps(details, sort_keys=True, ensure_ascii=False)
    identity_key = hashlib.sha256(identity_json.encode("utf-8")).hexdigest()

    try:
        with get_db_connection() as connection:
            existing = connection.execute(
                """
                SELECT farmer_id, created_at
                FROM farmers
                WHERE identity_key = %s
                """,
                (identity_key,),
            ).fetchone()
            if existing:
                return str(existing[0]), True, existing[1].isoformat()

            year = date.today().year
            for attempt in range(1000):
                seed = f"{identity_key}:{year}:{attempt}".encode("utf-8")
                suffix_number = int.from_bytes(
                    hashlib.sha256(seed).digest()[:8],
                    "big",
                )
                suffix = ""
                for _ in range(6):
                    suffix = (
                        FARMER_ID_ALPHABET[suffix_number % len(FARMER_ID_ALPHABET)]
                        + suffix
                    )
                    suffix_number //= len(FARMER_ID_ALPHABET)

                farmer_id = f"MH-{_district_code(details['district'])}-{year}-{suffix}"
                created_at = datetime.now(timezone.utc)
                try:
                    connection.execute(
                        """
                        INSERT INTO farmers (
                            farmer_id,
                            identity_key,
                            farmer_name,
                            village,
                            taluka,
                            district,
                            land_crop_note,
                            eligibility_json,
                            created_at,
                            created_source
                        ) VALUES (
                            %s, %s, %s, %s, %s, %s, %s, %s::jsonb, %s, %s
                        )
                        """,
                        (
                            farmer_id,
                            identity_key,
                            details["farmer_name"],
                            details["village"],
                            details["taluka"],
                            details["district"],
                            details.get("land_crop_note") or details.get("survey_no"),
                            json.dumps(eligibility, ensure_ascii=False),
                            created_at,
                            created_source,
                        ),
                    )
                    connection.commit()
                    return farmer_id, False, created_at.isoformat()
                except Exception as error:
                    connection.rollback()
                    duplicate = connection.execute(
                        "SELECT 1 FROM farmers WHERE farmer_id = %s",
                        (farmer_id,),
                    ).fetchone()
                    if duplicate is None:
                        raise error
            raise RuntimeError("Unable to generate a unique farmer ID")
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"PostgreSQL backend unavailable: {error}",
        ) from error


@app.get("/")
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": "configured" if get_database_url() else "not_configured",
    }


@app.get("/health/ready")
def readiness_check():
    if not get_database_url():
        raise HTTPException(status_code=503, detail="PostgreSQL backend is not configured")
    try:
        with get_db_connection() as connection:
            connection.execute("SELECT 1")
    except Exception as error:
        logger.warning("readiness_check_failed", extra={"error_type": type(error).__name__})
        raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
    return {"status": "ready"}


@app.post("/api/farmer/check-eligibility")
async def check_farmer_eligibility(request: FarmerEligibilityRequest):
    details = _clean_farmer_request(request)
    eligibility = _scheme_eligibility(details)
    farmer_id, is_existing, created_at = _save_farmer_postgres(
        details,
        eligibility,
        created_source="quiz",
    )
    return {
        "farmer_id": farmer_id,
        "is_existing": is_existing,
        "created_at": created_at,
        "eligibility": eligibility,
    }


@app.post("/api/farmer")
async def create_farmer_id(request: FarmerRegistrationRequest):
    details = _clean_farmer_registration(request)
    farmer_id, is_existing, created_at = _save_farmer_postgres(
        details,
        {},
        created_source="registration",
    )
    return {
        "farmer_id": farmer_id,
        "is_existing": is_existing,
        "created_at": created_at,
        "details": details,
        "eligibility": {},
    }


@app.get("/api/farmer/stats")
async def get_farmer_stats():
    if not get_database_url():
        raise HTTPException(
            status_code=503,
            detail="PostgreSQL backend is not configured",
        )

    try:
        with get_db_connection() as connection:
            total_ids_created = connection.execute(
                "SELECT COUNT(*) FROM farmers"
            ).fetchone()[0]
            total_logins = connection.execute(
                """
                SELECT COUNT(*)
                FROM farmer_auth_events
                WHERE status = 'success'
                """
            ).fetchone()[0]
            unique_farmers_logged_in = connection.execute(
                """
                SELECT COUNT(DISTINCT farmer_id)
                FROM farmer_auth_events
                WHERE status = 'success' AND farmer_id IS NOT NULL
                """
            ).fetchone()[0]
            logins_by_method = {
                row[0]: row[1]
                for row in connection.execute(
                    """
                    SELECT login_method, COUNT(*)
                    FROM farmer_auth_events
                    WHERE status = 'success'
                    GROUP BY login_method
                    ORDER BY COUNT(*) DESC
                    """
                ).fetchall()
            }
            ids_by_district = {
                row[0]: row[1]
                for row in connection.execute(
                    """
                    SELECT district, COUNT(*)
                    FROM farmers
                    GROUP BY district
                    ORDER BY COUNT(*) DESC
                    """
                ).fetchall()
            }
            ids_by_date = [
                {"date": row[0].isoformat(), "count": row[1]}
                for row in connection.execute(
                    """
                    SELECT created_at::date AS activity_date, COUNT(*)
                    FROM farmers
                    GROUP BY activity_date
                    ORDER BY activity_date DESC
                    LIMIT 30
                    """
                ).fetchall()
            ]
            activity_24h = connection.execute(
                """
                SELECT COUNT(*)
                FROM farmer_auth_events
                WHERE created_at >= NOW() - INTERVAL '24 hours'
                """
            ).fetchone()[0]
            activity_7d = connection.execute(
                """
                SELECT COUNT(*)
                FROM farmer_auth_events
                WHERE created_at >= NOW() - INTERVAL '7 days'
                """
            ).fetchone()[0]
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"PostgreSQL backend unavailable: {error}",
        ) from error

    return {
        "total_ids_created": total_ids_created,
        "total_logins": total_logins,
        "unique_farmers_logged_in": unique_farmers_logged_in,
        "logins_by_method": logins_by_method,
        "ids_by_district": ids_by_district,
        "ids_by_date": ids_by_date,
        "recent_activity_count": {
            "24h": activity_24h,
            "7d": activity_7d,
        },
    }


@app.get("/api/farmer/{farmer_id}")
async def get_farmer_by_id(farmer_id: str):
    if not get_database_url():
        raise HTTPException(
            status_code=503,
            detail="PostgreSQL backend is not configured",
        )
    try:
        with get_db_connection() as connection:
            row = connection.execute(
                """
                SELECT
                    farmer_id,
                    farmer_name,
                    village,
                    taluka,
                    district,
                    land_crop_note,
                    eligibility_json,
                    created_at
                FROM farmers
                WHERE farmer_id = %s
                """,
                (farmer_id,),
            ).fetchone()
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"PostgreSQL backend unavailable: {error}",
        ) from error

    if row is None:
        raise HTTPException(status_code=404, detail="Farmer ID not found")

    details = {
        "farmer_name": row[1],
        "village": row[2],
        "taluka": row[3],
        "district": row[4],
        "land_crop_note": row[5],
    }
    return {
        "farmer_id": row[0],
        "details": details,
        "eligibility": row[6] if isinstance(row[6], dict) else json.loads(row[6]),
        "created_at": row[7].isoformat(),
    }


@app.post("/api/farmer/auth-event")
async def record_farmer_auth_event(request: FarmerAuthEventRequest):
    if not get_database_url():
        raise HTTPException(
            status_code=503,
            detail="PostgreSQL backend is not configured",
        )

    try:
        with get_db_connection() as connection:
            recorded_farmer_id = None
            if request.farmer_id:
                exists = connection.execute(
                    "SELECT 1 FROM farmers WHERE farmer_id = %s",
                    (request.farmer_id,),
                ).fetchone()
                if exists:
                    recorded_farmer_id = request.farmer_id

            connection.execute(
                """
                INSERT INTO farmer_auth_events (
                    farmer_id,
                    login_method,
                    status
                ) VALUES (%s, %s, %s)
                """,
                (
                    recorded_farmer_id,
                    request.login_method,
                    request.status,
                ),
            )
            if request.status == "success" and recorded_farmer_id:
                connection.execute(
                    """
                    UPDATE farmers
                    SET last_login_at = NOW()
                    WHERE farmer_id = %s
                    """,
                    (recorded_farmer_id,),
                )
            connection.commit()
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"PostgreSQL backend unavailable: {error}",
        ) from error

    return {"recorded": True}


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
    uvicorn.run("main:app", host="127.0.0.1", port=8002, reload=True)