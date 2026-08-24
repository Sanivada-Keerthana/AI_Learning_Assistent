from datetime import datetime
from pydantic import BaseModel


class Bookmark(BaseModel):
    user_id: str
    item_type: str
    item_id: str
    created_at: datetime