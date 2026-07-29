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
    difficulty: str
    category: str
    statement: str
    examples: List[Dict[str, str]]
    constraints: List[str]
    approach: str
    brute_force: str
    optimal_solution: str
    algorithm: str
    complexity: str
    visualization_placeholder: str
    dry_run_placeholder: str
    solutions: List[ProblemSolution]
