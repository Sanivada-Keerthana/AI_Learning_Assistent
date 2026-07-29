from typing import List

from pydantic import BaseModel, ConfigDict


class NoteCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str
    content: str
    topic_id: str | None = None


class NoteUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = None
    content: str | None = None
    topic_id: str | None = None


class NoteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_email: str
    title: str
    content: str
    topic_id: str | None = None
    created_at: str
    updated_at: str
