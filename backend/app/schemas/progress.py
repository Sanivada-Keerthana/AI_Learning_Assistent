from typing import List

from pydantic import BaseModel, ConfigDict


class ProgressUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    topics_completed: List[str] | None = None
    quiz_scores: List[dict[str, float]] | None = None
    weak_topics: List[str] | None = None
    strong_topics: List[str] | None = None
    learning_time_minutes: int | None = None
    daily_streak: int | None = None
    achievements: List[str] | None = None


class ProgressResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_email: str
    topics_completed: List[str] = []
    quiz_scores: List[dict[str, float]] = []
    weak_topics: List[str] = []
    strong_topics: List[str] = []
    learning_time_minutes: int = 0
    daily_streak: int = 0
    achievements: List[str] = []
