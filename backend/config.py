import os
import secrets
from pathlib import Path
from pydantic import BaseModel
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

_RUNTIME_FALLBACK_SECRET = secrets.token_urlsafe(32)


class Settings(BaseModel):
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    # Modes: 'mock' or 'real'
    DETECTION_MODE: str = os.getenv("DETECTION_MODE", "mock").lower()
    SEGMENTATION_MODE: str = os.getenv("SEGMENTATION_MODE", "mock").lower()
    INPAINTING_MODE: str = os.getenv("INPAINTING_MODE", "mock").lower()

    DEVICE: str = os.getenv("DEVICE", "auto").lower()

    # Directories
    BASE_DIR: Path = BASE_DIR
    UPLOAD_DIR: Path = BASE_DIR / os.getenv("STORAGE_DIR", "uploads")
    OUTPUT_DIR: Path = BASE_DIR / os.getenv("OUTPUT_DIR", "outputs")
    DATA_DIR: Path = BASE_DIR / "data"

    # Security & Auth
    CORS_ORIGINS: str = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000"
    )
    REQUIRE_AUTH: bool = os.getenv("REQUIRE_AUTH", "false").lower() in ("true", "1", "yes")
    MAX_UPLOAD_SIZE_MB: int = int(os.getenv("MAX_UPLOAD_SIZE_MB", "25"))
    DOWNLOAD_TOKEN_SECRET: str = os.getenv("DOWNLOAD_TOKEN_SECRET", "") or os.getenv("SUPABASE_SERVICE_ROLE_KEY", "") or _RUNTIME_FALLBACK_SECRET
    DOWNLOAD_TOKEN_TTL_SECONDS: int = int(os.getenv("DOWNLOAD_TOKEN_TTL_SECONDS", "600"))

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.strip().lower() in ("production", "prod")

    @property
    def require_auth(self) -> bool:
        # Production must ALWAYS enforce mandatory authentication regardless of REQUIRE_AUTH env
        return self.is_production or self.REQUIRE_AUTH

    # Database & Supabase
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    DATABASE_NAME: str = os.getenv("DATABASE_NAME", "declutter_ai")
    USE_LOCAL_DB_FALLBACK: bool = os.getenv("USE_LOCAL_DB_FALLBACK", "true").lower() in ("true", "1", "yes")

    # Post-Processing Enhancement Modules
    COLOR_CORRECTION_ENABLED: bool = os.getenv("COLOR_CORRECTION_ENABLED", "true").lower() in ("true", "1", "yes")
    TEXTURE_REFINEMENT_ENABLED: bool = os.getenv("TEXTURE_REFINEMENT_ENABLED", "true").lower() in ("true", "1", "yes")
    COLOR_CORRECTION_STRENGTH: float = float(os.getenv("COLOR_CORRECTION_STRENGTH", "0.3"))
    TEXTURE_REFINEMENT_STRENGTH: float = float(os.getenv("TEXTURE_REFINEMENT_STRENGTH", "0.25"))
    TEXTURE_SURFACE_TYPE: str = os.getenv("TEXTURE_SURFACE_TYPE", "auto")

    # Clutter Prompts
    DEFAULT_BOX_THRESHOLD: float = float(os.getenv("DEFAULT_BOX_THRESHOLD", "0.35"))
    DEFAULT_TEXT_THRESHOLD: float = float(os.getenv("DEFAULT_TEXT_THRESHOLD", "0.25"))
    CLUTTER_PROMPTS: str = os.getenv(
        "CLUTTER_PROMPTS",
        "cardboard box . plastic bag . clothes . shoes . toys . bottle . cables . trash . household objects . clutter"
    )

settings = Settings()

# Ensure directories exist
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
