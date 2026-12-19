"""RAG retrieval engine for BhumiGrid AI.

Connects to the local ChromaDB knowledge base built by
``app/ingestion/ingest_pdf.py`` and exposes the retrieval + grounding
logic shared by every LLM client in ``app/llm/`` (Ollama, Claude, etc.) —
retrieval only happens once here, not duplicated per LLM backend.

Design notes:
    - The embedding model used for retrieval MUST match the one used at
      ingestion time, or similarity scores become meaningless. Both
      files import ``EMBEDDING_MODEL_NAME`` and ``VECTOR_DB_DIR`` from
      the same place (here) to guarantee they can't drift apart.
    - The vector store and embedding model are loaded once (module-level
      singletons) and reused across requests — both are expensive to
      construct and must not be rebuilt per citizen query.
"""

from __future__ import annotations

import logging
import sys
from pathlib import Path

from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

# ---------------------------------------------------------------------------
# Logging Configuration (Ensures terminal output on standalone execution)
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - [%(levelname)s] - %(name)s - %(message)s",
)
logger = logging.getLogger("bhumigrid.rag_engine")

# ---------------------------------------------------------------------------
# Configuration — kept identical to app/ingestion/ingest_pdf.py's values
# ---------------------------------------------------------------------------
APP_DIR = Path(__file__).resolve().parent
VECTOR_DB_DIR = APP_DIR / "vector_db" / "chroma_db_store"
EMBEDDING_MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
COLLECTION_NAME = "bhumigrid_revenue_docs"

# Strict grounding instruction injected ahead of retrieved context.
STRICT_GROUNDING_SYSTEM_PROMPT = """\
तुम्ही महाराष्ट्र महसूल विभागाच्या अधिकृत दस्तऐवजांवर आधारित उत्तर देणारे सहाय्यक आहात.

कठोर नियम:
- खालील "संदर्भ" विभागात दिलेल्या माहितीवरूनच उत्तर द्या.
- संदर्भात उत्तर सापडत नसल्यास, स्पष्टपणे सांगा की ही माहिती उपलब्ध नाही — अंदाज किंवा रचून उत्तर देऊ नका.
- मराठीत (देवनागरी लिपीत), सोप्या व स्पष्ट भाषेत उत्तर द्या.

[संदर्भ]
{context}
"""

# ---------------------------------------------------------------------------
# Singletons
# ---------------------------------------------------------------------------
_embedding_model: HuggingFaceEmbeddings | None = None
_vector_store: Chroma | None = None


def get_embedding_model(model_name: str = EMBEDDING_MODEL_NAME) -> HuggingFaceEmbeddings:
    """Return a cached embedding model instance."""
    global _embedding_model
    if _embedding_model is None:
        try:
            logger.info("Loading embedding model '%s'...", model_name)
            _embedding_model = HuggingFaceEmbeddings(
                model_name=model_name,
                model_kwargs={"device": "cpu"},
                encode_kwargs={"normalize_embeddings": True},
            )
            logger.info("Embedding model loaded successfully.")
        except Exception as exc:
            logger.error("Failed to load embedding model: %s", exc)
            raise RuntimeError(f"Failed to load embedding model '{model_name}'.") from exc
    return _embedding_model


def get_vector_store(
    persist_directory: Path = VECTOR_DB_DIR,
    collection_name: str = COLLECTION_NAME,
) -> Chroma:
    """Return a cached handle to the persisted ChromaDB knowledge base."""
    global _vector_store
    if _vector_store is None:
        if not persist_directory.exists():
            raise RuntimeError(
                f"Vector store not found at '{persist_directory}'. "
                "Run `python app/ingestion/ingest_pdf.py` first to build the knowledge base."
            )
        embedding_model = get_embedding_model()
        _vector_store = Chroma(
            collection_name=collection_name,
            embedding_function=embedding_model,
            persist_directory=str(persist_directory),
        )
        logger.info("Loaded vector store from '%s' (collection='%s').", persist_directory, collection_name)
    return _vector_store


# ---------------------------------------------------------------------------
# Public retrieval API
# ---------------------------------------------------------------------------

def get_relevant_context(query: str, top_k: int = 3) -> str:
    """Retrieve the most relevant document snippets for a citizen's query."""
    if not query or not query.strip():
        raise ValueError("query must not be empty.")
    if top_k <= 0:
        raise ValueError(f"top_k must be a positive integer, got {top_k}.")

    vector_store = get_vector_store()
    fetch_k = max(top_k * 4, 12)
    try:
        results = vector_store.max_marginal_relevance_search(
            query.strip(), k=top_k, fetch_k=fetch_k, lambda_mult=0.5
        )
    except Exception:
        results = vector_store.similarity_search(query.strip(), k=top_k)

    if not results:
        logger.info("No relevant documents found for query: %s", query)
        return ""

    chunks = [document.page_content for document in results]
    return "\n\n---\n\n".join(chunks)


def build_grounded_system_prompt(query: str, top_k: int = 3) -> str:
    """Convenience helper: retrieve context and build the full system prompt."""
    context = get_relevant_context(query, top_k=top_k)
    if not context:
        context = "(कोणताही संबंधित दस्तऐवज सापडला नाही.)"
    return STRICT_GROUNDING_SYSTEM_PROMPT.format(context=context)


# ---------------------------------------------------------------------------
# Execution Block for Testing via CLI
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("🚀 Running BhumiGrid RAG Engine Direct Execution Test...")
    print("=" * 60 + "\n")

    test_query = "पोटखराब जमीन म्हणजे काय?"
    if len(sys.argv) > 1:
        test_query = " ".join(sys.argv[1:])

    print(f"🔍 Test Query: '{test_query}'\n")

    try:
        retrieved_context = get_relevant_context(test_query, top_k=2)
        print("📄 RETRIEVED CONTEXT FROM CHROMADB:")
        print("-" * 60)
        if retrieved_context:
            print(retrieved_context)
        else:
            print("⚠️ No context found in vector DB.")
        print("-" * 60)

        print("\n⚙️ GENERATED SYSTEM PROMPT WITH CONTEXT:")
        print("-" * 60)
        system_prompt = build_grounded_system_prompt(test_query, top_k=2)
        print(system_prompt)
        print("-" * 60)
        print("\n✅ RAG Engine Test Completed Successfully!\n")

    except Exception as error:
        print(f"\n❌ Error running RAG Engine: {error}\n")