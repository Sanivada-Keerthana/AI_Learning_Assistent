from typing import List

from pydantic import BaseModel, ConfigDict


class LearningContent(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    topic_id: str
    definition: str
    why_it_matters: str
    intuition: str
    real_world_example: str
    explanation: str
    examples: List[str]
    algorithm: str
    pseudocode: str
    time_complexity: str
    space_complexity: str
    common_mistakes: List[str]
    interview_tips: List[str]
    related_problem_ids: List[str]
    visualization_type: str | None = None
