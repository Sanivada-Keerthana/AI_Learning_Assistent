from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class TeachBackAttempt(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: str
    topic_id: str
    explanation: str
    score: int
    understanding_level: str
    concept_understanding: str
    algorithm_understanding: str
    correct_points: List[str] = []
    missing_concepts: List[str] = []
    incorrect_concepts: List[str] = []
    strengths: str
    weaknesses: str
    clarity: str
    feedback: str
    recommendation: str
