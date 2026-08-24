import os
from functools import lru_cache
from typing import Any

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Adaptive Learning Assistant API"
    app_version: str = "0.1.0"

    mongo_uri: str = Field(
        default_factory=lambda: os.getenv(
            "MONGO_URI",
            "mongodb://localhost:27017"
        )
    )

    mongo_db: str = Field(
        default_factory=lambda: os.getenv(
            "MONGO_DB",
            "adaptive_learning_assistant"
        )
    )

    jwt_secret: str = Field(
        default_factory=lambda: os.getenv(
            "JWT_SECRET",
            "change-me"
        )
    )

    jwt_algorithm: str = Field(
        default_factory=lambda: os.getenv(
            "JWT_ALGORITHM",
            "HS256"
        )
    )

    jwt_expire_minutes: int = Field(
        default_factory=lambda: int(
            os.getenv("JWT_EXPIRE_MINUTES", "60")
        )
    )

    refresh_token_expire_days: int = Field(
        default_factory=lambda: int(
            os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7")
        )
    )

    cors_origins: Any = Field(
        default_factory=lambda: [
            "http://localhost:5173"
        ]
    )

    # ---------------------------------------------------------
    # Gemini configuration
    # ---------------------------------------------------------

    gemini_api_key: str = Field(
        default_factory=lambda: os.getenv(
            "GEMINI_API_KEY",
            ""
        )
    )

    gemini_model: str = Field(
        default_factory=lambda: os.getenv(
            "GEMINI_MODEL",
            "gemini-3.6-flash"
        )
    )

    log_level: str = Field(
        default_factory=lambda: os.getenv(
            "LOG_LEVEL",
            "INFO"
        )
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @model_validator(mode="after")
    def normalize_cors_origins(self) -> "Settings":

        if isinstance(self.cors_origins, str):

            self.cors_origins = [
                origin.strip()
                for origin in self.cors_origins.split(",")
                if origin.strip()
            ]

        elif isinstance(self.cors_origins, list):

            self.cors_origins = [
                str(origin).strip()
                for origin in self.cors_origins
                if str(origin).strip()
            ]

        elif self.cors_origins is None:

            self.cors_origins = [
                "http://localhost:5173"
            ]

        else:

            self.cors_origins = [
                str(self.cors_origins).strip()
            ]

        return self


@lru_cache()
def get_settings() -> Settings:
    return Settings()