from typing import List

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegisterRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    preferred_language: str | None = None
    preferred_programming_language: str | None = None
    learning_style: str | None = None
    difficulty: str | None = None
    interests: List[str] = Field(default_factory=list)


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr
    password: str


class RefreshTokenRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    refresh_token: str


class LogoutRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    refresh_token: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserProfileResponse(BaseModel):
    id: str | None = None
    name: str
    email: str
    preferred_language: str | None = None
    preferred_programming_language: str | None = None
    learning_style: str | None = None
    difficulty: str | None = None
    interests: List[str] = Field(default_factory=list)
    created_at: str | None = None
