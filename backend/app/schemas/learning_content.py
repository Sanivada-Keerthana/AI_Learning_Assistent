from typing import List

from pydantic import BaseModel, ConfigDict


class LearningContent(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    definition: str
    explanation: str
    visualization_placeholder: str
    examples: List[str]
    algorithm: str
    complexity: str
    flowchart_placeholder: str
    notes: List[str]
    related_problems: List[str]
