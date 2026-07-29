from typing import List

from pydantic import BaseModel, ConfigDict


class Topic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    difficulty: str
    estimated_time: str
    description: str
    icon: str
    category: str
    tags: List[str]
