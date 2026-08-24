from datetime import datetime
from pydantic import BaseModel


class Achievement(BaseModel):
    user_id: str
    achievement_id: str
    title: str
    description: str
    earned: bool
    earned_at: datetime | None = None