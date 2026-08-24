from typing import Dict, List

from pydantic import BaseModel, ConfigDict


class ProblemSolution(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    language: str
    code: str


class Problem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    slug: str
    topic_id: str
    difficulty: str
    category: str
    problem_statement: str
    examples: List[Dict[str, str]]
    constraints: List[str]
    hints: List[str]
    thinking_process: str
    brute_force: str
    optimal_approach: str
    algorithm: str
    time_complexity: str
    space_complexity: str
    dry_run: List[str]
    common_mistakes: List[str]
    interview_tips: List[str]
    related_problem_ids: List[str]
    visualization_data: dict | None = None
    solutions: List[ProblemSolution]

