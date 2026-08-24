from datetime import datetime

from pydantic import BaseModel


class AchievementResponse(BaseModel):
    id: str
    achievement_id: str
    title: str
    description: str
    earned: bool
    earned_at: datetime | None = None