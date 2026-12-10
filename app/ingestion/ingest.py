"""JSON ingestion pipeline for BhumiGrid AI.

Reads revenue_knowledge.json from app/data/, creates document chunks,
embeds them, and persists into ChromaDB.
"""

from __future__ import annotations

import json
import logging
import sys
from pathlib import Path

from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

# Configuration
APP_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = APP_DIR / "data"
JSON_FILE_PATH = DATA_DIR / "revenue_knowledge.json"
VECTOR_DB_DIR = APP_DIR / "vector_db" / "chroma_db_store"

EMBEDDING_MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
CHUNK_SIZE = 500
CHUNK_OVERLAP = 50
COLLECTION_NAME = "bhumigrid_revenue_docs"

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s")
logger = logging.getLogger("bhumigrid.ingest")


def load_json_data(file_path: Path = JSON_FILE_PATH) -> list[Document]:
    """Load documents from revenue_knowledge.json file."""
    if not file_path.exists():
        raise FileNotFoundError(f"JSON data file not found at: '{file_path}'")

    logger.info("Loading JSON knowledge base from '%s'...", file_path)
    
    with open(file_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    documents = []
    # If json is a list of items/dicts
    if isinstance(data, list):
        for idx, item in enumerate(data):
            content = item.get("text") or item.get("content") or str(item)
            documents.append(Document(page_content=content, metadata={"source": str(file_path), "id": idx}))
    # If json is a dictionary
    elif isinstance(data, dict):
        for key, value in data.items():
            content = f"{key}: {value}" if isinstance(value, str) else str(value)
            documents.append(Document(page_content=content, metadata={"source": str(file_path), "key": key}))

    logger.info("Successfully loaded %d record(s) from JSON.", len(documents))
    return documents


def run_ingestion_pipeline():
    logger.info("=" * 70)
    logger.info("BhumiGrid AI — JSON Ingestion Pipeline")
    logger.info("=" * 70)

    documents = load_json_data()
    
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", "। ", ".", " ", ""],
    )
    chunks = splitter.split_documents(documents)
    logger.info("Created %d chunk(s) from JSON data.", len(chunks))

    logger.info("Loading embedding model '%s'...", EMBEDDING_MODEL_NAME)
    embedding_model = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL_NAME,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )

    VECTOR_DB_DIR.mkdir(parents=True, exist_ok=True)
    logger.info("Storing embeddings into ChromaDB at '%s'...", VECTOR_DB_DIR)

    Chroma.from_documents(
        documents=chunks,
        embedding=embedding_model,
        collection_name=COLLECTION_NAME,
        persist_directory=str(VECTOR_DB_DIR),
    )

    logger.info("✅ Ingestion complete! Knowledge base successfully created.")


if __name__ == "__main__":
    try:
        run_ingestion_pipeline()
    except Exception as err:
        logger.error("Ingestion failed: %s", err)
        sys.exit(1)