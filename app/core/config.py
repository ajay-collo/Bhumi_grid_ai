"""Application configuration module.

Loads and validates all environment-driven configuration for the
ai-citizen-kiosk-rag system using ``pydantic-settings``. Centralizing
configuration here ensures:

1. Fail-fast startup — malformed or missing critical env vars raise a
   ``ValidationError`` immediately instead of surfacing as a runtime error
   deep inside the RAG pipeline (unacceptable on unattended kiosk hardware).
2. A single, typed source of truth consumed by every other module
   (ingestion, embeddings, vectorstore, llm, api) — no module reads
   ``os.environ`` directly.
3. Safe defaults suitable for local, air-gapped, offline execution.

Usage:
    from app.core.config import get_settings

    settings = get_settings()
    print(settings.ollama_base_url)
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed, validated application settings loaded from environment variables.

    All fields map 1:1 to variables documented in ``.env.example``. Fields
    are grouped by subsystem via comments for readability; Pydantic does not
    require nested classes for this to remain organized and flat (simplest
    for a single-service edge deployment).

    Attributes:
        app_name: Human-readable application name used in logs/API docs.
        app_env: Deployment environment discriminator.
        app_host: Host interface the FastAPI server binds to.
        app_port: Port the FastAPI server listens on.
        log_level: Minimum severity level emitted by the logger.
        ollama_base_url: Base URL of the local Ollama inference server.
        ollama_model: Name of the Ollama model tag to use for generation.
        ollama_request_timeout_seconds: Max time to wait for an LLM response.
        ollama_temperature: Sampling temperature (kept low to reduce
            hallucination on factual, RAG-grounded answers).
        ollama_max_tokens: Maximum tokens generated per LLM response.
        chroma_persist_dir: Filesystem path where ChromaDB persists its
            local, on-disk vector index (no network server required).
        chroma_collection_name: Name of the Chroma collection storing
            embedded document chunks.
        embedding_model_name: HuggingFace model id for SentenceTransformers.
        embedding_device: Compute device used for embedding inference.
        sentence_transformers_home: Local cache directory for embedding
            model weights (must be pre-populated for offline execution).
        similarity_threshold: Minimum cosine similarity score a retrieved
            chunk must meet to be treated as valid grounding context. This
            is the primary anti-hallucination guardrail: queries whose best
            match falls below this threshold trigger a fallback response
            rather than a generated (and potentially fabricated) answer.
        top_k_retrieval: Number of nearest-neighbor chunks fetched per query.
        max_context_chunks: Hard cap on chunks injected into the LLM prompt.
        chunk_size: Target character length per document chunk.
        chunk_overlap: Overlap (in characters) between adjacent chunks.
        ocr_languages: Comma-separated ISO language codes for EasyOCR
            (e.g. ``"hi,en"`` for Devanagari Hindi + English).
        ocr_gpu: Whether EasyOCR should attempt to use a GPU.
        easyocr_model_storage_dir: Local cache directory for EasyOCR weights.
        raw_documents_dir: Directory containing unprocessed source documents.
        processed_documents_dir: Directory for cleaned/chunked text output.
        upload_temp_dir: Scratch directory for in-flight kiosk file uploads.
        max_upload_file_size_mb: Hard limit on a single uploaded file's size.
        allowed_upload_extensions: Comma-separated whitelist of file
            extensions accepted by the upload endpoint.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # -- Application metadata -------------------------------------------------
    app_name: str = Field(default="AI Citizen Kiosk RAG")
    app_env: str = Field(default="development")
    app_host: str = Field(default="0.0.0.0")
    app_port: int = Field(default=8000, ge=1, le=65535)
    log_level: str = Field(default="INFO")

    # -- Ollama / local LLM ----------------------------------------------------
    ollama_base_url: str = Field(default="http://localhost:11434")
    ollama_model: str = Field(default="qwen2.5:7b-instruct")
    ollama_request_timeout_seconds: int = Field(default=60, gt=0)
    ollama_temperature: float = Field(default=0.1, ge=0.0, le=1.0)
    ollama_max_tokens: int = Field(default=512, gt=0)

    # -- ChromaDB (vector store) ------------------------------------------------
    chroma_persist_dir: Path = Field(default=Path("./data/chroma_store"))
    chroma_collection_name: str = Field(default="district_revenue_docs")

    # -- Embeddings --------------------------------------------------------------
    embedding_model_name: str = Field(
        default="sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
    )
    embedding_device: str = Field(default="cpu")
    sentence_transformers_home: Path = Field(
        default=Path("./data/model_cache/sentence_transformers")
    )

    # -- RAG retrieval tuning ------------------------------------------------------
    similarity_threshold: float = Field(default=0.88, ge=0.0, le=1.0)
    top_k_retrieval: int = Field(default=4, gt=0)
    max_context_chunks: int = Field(default=6, gt=0)
    chunk_size: int = Field(default=512, gt=0)
    chunk_overlap: int = Field(default=64, ge=0)

    # -- OCR (Devanagari + English) ------------------------------------------------
    ocr_languages: str = Field(default="hi,en")
    ocr_gpu: bool = Field(default=False)
    easyocr_model_storage_dir: Path = Field(
        default=Path("./data/model_cache/easyocr")
    )

    # -- Filesystem paths ------------------------------------------------------------
    raw_documents_dir: Path = Field(default=Path("./data/raw_documents"))
    processed_documents_dir: Path = Field(default=Path("./data/processed_documents"))
    upload_temp_dir: Path = Field(default=Path("./data/tmp_uploads"))

    # -- Security / operational ---------------------------------------------------------
    max_upload_file_size_mb: int = Field(default=15, gt=0)
    allowed_upload_extensions: str = Field(default=".pdf,.png,.jpg,.jpeg")

    @field_validator("app_env")
    @classmethod
    def validate_app_env(cls, value: str) -> str:
        """Ensure ``app_env`` is one of the recognized deployment stages.

        Args:
            value: Raw value read from the ``APP_ENV`` environment variable.

        Returns:
            The lowercased, validated environment name.

        Raises:
            ValueError: If the value is not a recognized environment.
        """
        allowed = {"development", "staging", "production"}
        normalized = value.strip().lower()
        if normalized not in allowed:
            raise ValueError(f"app_env must be one of {allowed}, got {value!r}")
        return normalized

    @field_validator("log_level")
    @classmethod
    def validate_log_level(cls, value: str) -> str:
        """Ensure ``log_level`` maps to a standard logging severity name.

        Args:
            value: Raw value read from the ``LOG_LEVEL`` environment variable.

        Returns:
            The uppercased, validated log level string.

        Raises:
            ValueError: If the value is not a recognized logging level.
        """
        allowed = {"DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"}
        normalized = value.strip().upper()
        if normalized not in allowed:
            raise ValueError(f"log_level must be one of {allowed}, got {value!r}")
        return normalized

    @field_validator(
        "chroma_persist_dir",
        "sentence_transformers_home",
        "easyocr_model_storage_dir",
        "raw_documents_dir",
        "processed_documents_dir",
        "upload_temp_dir",
    )
    @classmethod
    def resolve_path(cls, value: Path) -> Path:
        """Normalize configured paths to absolute paths.

        Resolving early (at config load time, not at point-of-use) prevents
        subtle bugs where relative paths behave differently depending on the
        working directory the process was launched from (a real risk on
        kiosk hardware started via systemd/cron with an unpredictable cwd).

        Args:
            value: The raw, possibly-relative path from the environment.

        Returns:
            The resolved absolute path. The directory is NOT created here;
            directory creation is the responsibility of application startup
            code (see ``app.core.bootstrap`` in a later milestone).
        """
        return value.expanduser().resolve()

    @property
    def ocr_language_list(self) -> list[str]:
        """Parse ``ocr_languages`` into a list consumable by EasyOCR.

        Returns:
            A list of ISO 639-1 language codes, e.g. ``["hi", "en"]``.
        """
        return [lang.strip() for lang in self.ocr_languages.split(",") if lang.strip()]

    @property
    def allowed_upload_extension_list(self) -> list[str]:
        """Parse ``allowed_upload_extensions`` into a normalized list.

        Returns:
            A list of lowercase file extensions including the leading dot,
            e.g. ``[".pdf", ".png", ".jpg", ".jpeg"]``.
        """
        return [
            ext.strip().lower()
            for ext in self.allowed_upload_extensions.split(",")
            if ext.strip()
        ]

    @property
    def is_production(self) -> bool:
        """Convenience flag for production-only behavior gating.

        Returns:
            ``True`` if ``app_env`` is ``"production"``, else ``False``.
        """
        return self.app_env == "production"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return a cached, process-wide singleton ``Settings`` instance.

    ``lru_cache`` ensures the environment is parsed and validated exactly
    once per process, avoiding repeated filesystem/env reads on every
    request in the hot path (important for kiosk-grade low latency).

    Returns:
        The validated application ``Settings`` instance.
    """
    return Settings()