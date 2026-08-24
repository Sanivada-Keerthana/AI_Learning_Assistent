from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class BookmarkCreate(BaseModel):
    item_type: Literal["topic", "problem", "note"]
    item_id: str


class BookmarkResponse(BaseModel):
    id: str
    user_id: str
    item_type: str
    item_id: str
    created_at: datetime