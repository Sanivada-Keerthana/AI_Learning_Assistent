from typing import List

from pydantic import BaseModel, ConfigDict, Field


class ProfileUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = None
    email: str | None = None
    preferred_language: str | None = None
    preferred_programming_language: str | None = None
    learning_style: str | None = None
    difficulty: str | None = None
    interests: List[str] | None = None


class PreferencesUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    preferred_language: str | None = None
    preferred_programming_language: str | None = None


class LearningStyleUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    learning_style: str | None = None


class ProgrammingLanguageUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    preferred_programming_language: str | None = None


class InterestsUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    interests: List[str] = Field(default_factory=list)


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str | None = None
    name: str
    email: str
    preferred_language: str | None = None
    preferred_programming_language: str | None = None
    learning_style: str | None = None
    difficulty: str | None = None
    interests: List[str] = Field(default_factory=list)
    created_at: str | None = None
    avatar_url: str | None = None


class AvatarUploadResponse(BaseModel):
    avatar_url: str
