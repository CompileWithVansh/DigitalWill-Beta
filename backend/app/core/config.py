from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Database — Neon Postgres or SQLite fallback
    DATABASE_URL: str = "sqlite:///./digitalwill.db"

    # JWT Authentication
    SECRET_KEY: str = "change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080  # 7 days

    # AES-256 Encryption (64 hex chars = 32 bytes)
    AES_ENCRYPTION_KEY: str = "0" * 64

    # SendGrid (Email Notifications)
    SENDGRID_API_KEY: str = ""
    SENDGRID_FROM_EMAIL: str = "noreply@digitalwill.app"

    # Twilio (SMS Notifications)
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_PHONE_NUMBER: str = ""

    # OpenAI (AI Letter Writer)
    OPENAI_API_KEY: str = ""

    # Application
    FRONTEND_URL: str = "http://localhost:3000"
    APP_ENV: str = "development"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
