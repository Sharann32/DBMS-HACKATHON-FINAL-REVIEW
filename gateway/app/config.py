import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    BACKEND_URL: str = os.getenv("BACKEND_URL", "http://localhost:8081")
    NODEJS_URL: str = os.getenv("NODEJS_URL", "http://localhost:8082")
    GATEWAY_VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

settings = Settings()
