from typing import List

from pydantic import BaseModel, ConfigDict


class Topic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    slug: str
    difficulty: str
    estimated_time: int
    description: str
    icon: str
    category: str
    prerequisites: List[str] = []
    tags: List[str]
    order: int
    visualization_type: str | None = None

