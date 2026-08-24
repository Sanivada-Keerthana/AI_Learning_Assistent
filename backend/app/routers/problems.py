from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.problem import Problem
from app.services.problem_service import ProblemService

router = APIRouter(prefix="/problems", tags=["problems"])
problem_service = ProblemService()


@router.get("", response_model=list[Problem])
async def list_problems(
    search: str | None = None,
    topic: str | None = None,
    difficulty: str | None = None,
) -> list[Problem]:
    if search:
        problems = await problem_service.search_problems(search)
    elif topic:
        problems = await problem_service.get_problems_by_topic(topic)
    else:
        problems = await problem_service.list_problems()
    if difficulty:
        problems = [problem for problem in problems if str(problem.get("difficulty", "")).lower() == difficulty.lower()]
    return [Problem(**problem) for problem in problems]


@router.get("/search", response_model=list[Problem])
async def search_problems(q: str = Query(..., min_length=1)) -> list[Problem]:
    return [Problem(**problem) for problem in await problem_service.search_problems(q)]


@router.get("/filter", response_model=list[Problem])
async def filter_problems(difficulty: str | None = None, category: str | None = None) -> list[Problem]:
    return [Problem(**problem) for problem in await problem_service.filter_problems(difficulty=difficulty, category=category)]


@router.get("/topic/{topic_id}", response_model=list[Problem])
async def get_problems_by_topic(topic_id: str) -> list[Problem]:
    return [Problem(**problem) for problem in await problem_service.get_problems_by_topic(topic_id)]


@router.get("/{problem_id}", response_model=Problem)
async def get_problem(problem_id: str) -> Problem:
    problem = await problem_service.get_problem(problem_id)
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")
    return Problem(**problem)
