from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql://postgres:1234@localhost:5432/oodo_db"
    
    # Security
    SECRET_KEY: str = "dev-secret-key-change-in-production-8f3a4b9c6d2e1a7f"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # API
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "ERP Subscription System"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
