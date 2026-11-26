"""
ClaimSense AI - Backend Application
Configuration and Environment Settings
"""
import os
from pathlib import Path
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Search for .env.local in root project directory
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
env_local_path = ROOT_DIR / ".env.local"
if env_local_path.exists():
    load_dotenv(dotenv_path=env_local_path, override=True)
else:
    load_dotenv()


class Settings(BaseSettings):
    PROJECT_NAME: str = "ClaimSense AI - Verification Engine"
    VERSION: str = "2.0.0"
    API_V1_PREFIX: str = "/api"
    HOST: str = "0.0.0.0"
    PORT: int = int(os.getenv("BACKEND_PORT", "8001"))

    # Supabase Configuration
    SUPABASE_URL: str = os.getenv("NEXT_PUBLIC_SUPABASE_URL", "")
    SUPABASE_ANON_KEY: str = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")

    # Storage Bucket Names
    CLAIM_DOCUMENTS_BUCKET: str = "claim-documents"
    POLICY_DOCUMENTS_BUCKET: str = "policy-documents"

    # AI Provider Configuration
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "openai")  # openai, gemini, claude, local
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    EMBEDDING_MODEL: str = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small")
    
    # Gemini Configuration
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", os.getenv("GOOGLE_API_KEY", ""))
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    GEMINI_EMBEDDING_MODEL: str = os.getenv("GEMINI_EMBEDDING_MODEL", "models/text-embedding-004")

    # LLM Operational Controls
    LLM_TIMEOUT_SECONDS: int = int(os.getenv("LLM_TIMEOUT_SECONDS", "30"))
    LLM_MAX_RETRIES: int = int(os.getenv("LLM_MAX_RETRIES", "3"))
    VECTOR_DIMENSION: int = 1536

    # Temp Upload Folder
    TEMP_STORAGE_DIR: Path = ROOT_DIR / "backend" / "temp_storage"

    class Config:
        case_sensitive = True


settings = Settings()
settings.TEMP_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
