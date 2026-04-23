"""
config.py — App-wide settings loaded from environment / .env file
"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://jobuser:jobpass@localhost:5432/jobscraper"
    REDIS_URL: str = "redis://localhost:6379/0"
    SECRET_KEY: str = "change-me-in-production-32-chars-minimum"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080  # 7 days

    # Email
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    EMAIL_FROM: str = "JobScraper Pro <noreply@jobscraper.pro>"

    # Admin bootstrap
    ADMIN_EMAIL: str = "admin@jobscraper.pro"
    ADMIN_PASSWORD: str = "Admin@123456"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
