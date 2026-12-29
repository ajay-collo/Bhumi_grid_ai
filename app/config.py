import os


DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
FARMER_ID_PREFIX = "MH"
CORS_ALLOWED_ORIGINS = tuple(
    origin.strip()
    for origin in os.getenv(
        "CORS_ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
)
