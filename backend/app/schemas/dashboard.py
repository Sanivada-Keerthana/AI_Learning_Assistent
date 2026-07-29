from typing import Any, List

from pydantic import BaseModel, ConfigDict


class DashboardResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    continue_learning: List[dict[str, Any]]
    recommended_topics: List[dict[str, Any]]
    recent_activity: List[dict[str, Any]]
    progress: dict[str, Any]
    weak_topics: List[str]
    achievements: List[str]
    learning_streak: int
