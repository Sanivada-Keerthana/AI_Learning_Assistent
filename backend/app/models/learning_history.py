from datetime import datetime
from pydantic import BaseModel

class LearningHistory(BaseModel):
    user_id: str
    topic_id: str
    action: str = "opened"
    started_at: datetime
    completed_at: datetime | None = None
    time_spent: int = 0
    progress: int = 0