from datetime import datetime
from pydantic import BaseModel

class LearningHistoryCreate(BaseModel):
    topic_id: str

class LearningHistoryUpdate(BaseModel):
    progress: int
    time_spent: int

class LearningHistoryResponse(BaseModel):
    id: str
    user_id: str
    topic_id: str
    progress: int
    time_spent: int
    action: str
    started_at: datetime
    completed_at: datetime | None