import os
from pathlib import Path

from dotenv import load_dotenv


# Load values from a local .env file when one is present.
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")


class Settings:
    """Application configuration loaded from environment variables."""

    MONGO_URI: str = os.getenv("MONGO_URI", "")
    DATABASE_NAME: str = os.getenv("DATABASE_NAME", "flowforge_ai")
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "")
    OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")
    OPENROUTER_MODEL: str = os.getenv("OPENROUTER_MODEL", "openai/gpt-oss-20b:free")
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")


settings = Settings()
