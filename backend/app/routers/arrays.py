from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_user
from app.services.algorithm_engine import (
    build_access_steps,
    build_kadane_steps,
    build_linear_search_steps,
    build_max_steps,
    build_min_steps,
    build_reverse_steps,
    build_two_sum_steps,
    build_update_steps,
    build_rain_water_steps,
    build_kadane_dry_run_table,
)
from app.services.personalized_content_service import PersonalizedContentService
from app.services.content_repository import ContentRepository
from app.services.algorithm_engine import build_traversal_steps
from app.services.quiz_service import QuizService
from app.services.adaptive_learning_service import AdaptiveLearningService
from app.services.progress_service import ProgressService

router = APIRouter(prefix="/arrays", tags=["arrays"])

personalized_service = PersonalizedContentService()
content_repo = ContentRepository()


@router.get("/content")
async def get_array_content(
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    content = await personalized_service.get_or_generate_array_content(user)
    return content


@router.post("/generate")
async def generate_array_content(
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    content = await personalized_service.regenerate_array_content(user)
    return content


@router.get("/examples")
async def get_array_examples(
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    return await personalized_service.get_or_generate_array_examples(user)


@router.get("/notes")
async def get_array_notes(
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    return await personalized_service.get_or_generate_array_notes(user)


@router.get("/quiz")
async def get_array_quiz(
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    return await personalized_service.get_or_generate_array_quiz(user)


@router.post("/quiz/submit")
async def submit_array_quiz(
    payload: dict,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    answers = payload.get("answers", {})
    quiz = await personalized_service.get_or_generate_array_quiz(user)
    questions = quiz.get("questions", [])

    user_id = str(user.get("_id") or user.get("id") or "")
    user_email = user.get("email", user_id)
    quiz_service = QuizService()

    score = 0
    for question in questions:
        correct = question.get("correct_answer")
        provided = answers.get(question.get("id"))
        if provided is not None and str(provided).strip() == str(correct).strip():
            score += 1

    total = len(questions)
    percentage = round((score / total) * 100, 2) if total else 0.0
    passed = percentage >= 70

    attempt = {
        "user_id": user_id,
        "user_email": user_email,
        "quiz_id": "arrays-quiz",
        "topic_id": "arrays",
        "answers": answers,
        "score": score,
        "total": total,
        "percentage": percentage,
        "passed": passed,
        "started_at": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(),
        "completed_at": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(),
    }

    try:
        from app.database.connection import get_db
        result = await get_db().quiz_attempts.insert_one(attempt)
        attempt["id"] = str(result.inserted_id)
    except Exception:
        attempt["id"] = str(len(quiz_service._attempts))
        quiz_service._attempts.append(attempt)

    try:
        progress_service = ProgressService()
        existing_progress = await progress_service.get_progress(user_email)
        quiz_scores = existing_progress.get("quiz_scores", [])
        quiz_scores.append({"topic": "arrays", "score": score, "total": total, "percentage": percentage, "passed": passed})
        await progress_service.update_progress(user_email, {**existing_progress, "quiz_scores": quiz_scores})
    except Exception:
        pass

    return {
        "score": score,
        "total": total,
        "percentage": percentage,
        "passed": passed,
        "history_id": attempt.get("id"),
    }


@router.get("/avatar-messages")
async def get_avatar_messages(
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    return await personalized_service.get_or_generate_avatar_messages(user)


@router.post("/teach-back")
async def evaluate_array_teach_back(
    payload: dict,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    result = await personalized_service.evaluate_teach_back(
        user, payload.get("explanation", "")
    )
    return result


@router.post("/adaptive/decision")
async def array_adaptive_decision(
    payload: dict | None = None,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    user_id = str(user.get("_id") or user.get("id") or "")
    adaptive_service = AdaptiveLearningService()
    decision = await adaptive_service.evaluate(user_id, "arrays")
    if decision:
        return decision
    return {"state": "NO_DATA", "reason": "No quiz or teach-back attempts recorded yet.", "next_action": "START", "recommended_problems": [], "recommended_difficulty": "Easy"}


@router.get("/visualization-options")
async def get_visualization_options() -> dict[str, Any]:
    return {
        "operations": [
            {"id": "access", "label": "Access", "description": "Access an element by index."},
            {"id": "traversal", "label": "Traversal", "description": "Visit each element."},
            {"id": "linear_search", "label": "Linear Search", "description": "Search for a target value."},
            {"id": "reverse", "label": "Reverse", "description": "Reverse the array in place."},
            {"id": "max", "label": "Maximum", "description": "Find the maximum element."},
            {"id": "min", "label": "Minimum", "description": "Find the minimum element."},
            {"id": "update", "label": "Update", "description": "Update an element at an index."},
        ],
    }


@router.post("/visualize")
async def visualize_array_operation(
    payload: dict,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    operation = payload.get("operation", "traversal")
    values = payload.get("values", [])
    index = payload.get("index")
    target = payload.get("target")
    new_value = payload.get("new_value")

    if not values:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Values are required")

    steps_map = {
        "access": lambda: build_access_steps(values, index if index is not None else 0),
        "traversal": lambda: build_traversal_steps(values),
        "linear_search": lambda: build_linear_search_steps(values, target if target is not None else values[0]),
        "reverse": lambda: build_reverse_steps(values),
        "max": lambda: build_max_steps(values),
        "min": lambda: build_min_steps(values),
        "update": lambda: build_update_steps(values, index if index is not None else 0, new_value if new_value is not None else 0),
    }

    builder = steps_map.get(operation)
    if not builder:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Unknown operation: {operation}")

    steps = builder()
    return {"operation": operation, "steps": steps}


@router.post("/problem/two-sum/visualize")
async def visualize_two_sum(
    payload: dict,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    values = payload.get("values", [])
    target = payload.get("target")
    if not values or target is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="values and target are required")
    result = build_two_sum_steps(values, target)
    return result


@router.post("/problem/maximum-subarray/visualize")
async def visualize_maximum_subarray(
    payload: dict,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    values = payload.get("values", [])
    if not values:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="values is required")
    result = build_kadane_steps(values)
    result["dry_run_table"] = build_kadane_dry_run_table(values)
    return result


@router.post("/problem/trapping-rain-water/visualize")
async def visualize_trapping_rain_water(
    payload: dict,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    values = payload.get("values", [])
    if not values:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="values is required")
    result = build_rain_water_steps(values)
    return result


@router.get("/problems")
async def get_array_problems(
    user: dict = Depends(get_current_user),
) -> list[dict[str, Any]]:
    problems = await content_repo.list_problems({"topic_id": "arrays"})
    allowed_slugs = ["two-sum", "maximum-subarray", "trapping-rain-water"]
    filtered = [p for p in problems if p.get("slug") in allowed_slugs]
    if not filtered:
        return await _get_seeded_array_problems()
    return filtered


@router.get("/problems/{slug}")
async def get_array_problem(
    slug: str,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    allowed_slugs = ["two-sum", "maximum-subarray", "trapping-rain-water"]
    if slug not in allowed_slugs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    problem = await content_repo.find_problem(slug)
    if not problem:
        seeded = await _get_seeded_array_problems()
        for p in seeded:
            if p.get("slug") == slug:
                return p
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")
    return problem


@router.get("/problems/{slug}/teaching")
async def get_problem_teaching(
    slug: str,
    user: dict = Depends(get_current_user),
    regenerate: bool = False,
) -> dict[str, Any]:
    allowed_slugs = ["two-sum", "maximum-subarray", "trapping-rain-water"]
    if slug not in allowed_slugs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    problem = await content_repo.find_problem(slug)
    if not problem:
        seeded = await _get_seeded_array_problems()
        problem = next((p for p in seeded if p.get("slug") == slug), {})
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    return await personalized_service.get_or_generate_problem_teaching(
        user, slug, problem, force_regenerate=regenerate
    )


@router.get("/problems/{slug}/notes")
async def get_problem_notes(
    slug: str,
    user: dict = Depends(get_current_user),
    regenerate: bool = False,
) -> dict[str, Any]:
    allowed_slugs = ["two-sum", "maximum-subarray", "trapping-rain-water"]
    if slug not in allowed_slugs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    problem = await content_repo.find_problem(slug)
    if not problem:
        seeded = await _get_seeded_array_problems()
        problem = next((p for p in seeded if p.get("slug") == slug), {})
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    return await personalized_service.get_or_generate_problem_notes(
        user, slug, problem, force_regenerate=regenerate
    )


@router.get("/problems/{slug}/quiz")
async def get_problem_quiz(
    slug: str,
    user: dict = Depends(get_current_user),
    regenerate: bool = False,
) -> dict[str, Any]:
    allowed_slugs = ["two-sum", "maximum-subarray", "trapping-rain-water"]
    if slug not in allowed_slugs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    problem = await content_repo.find_problem(slug)
    if not problem:
        seeded = await _get_seeded_array_problems()
        problem = next((p for p in seeded if p.get("slug") == slug), {})
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    return await personalized_service.get_or_generate_problem_quiz(
        user, slug, problem, force_regenerate=regenerate
    )


@router.get("/problems/{slug}/hint")
async def get_problem_hint(
    slug: str,
    hint_number: int = 1,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    allowed_slugs = ["two-sum", "maximum-subarray", "trapping-rain-water"]
    if slug not in allowed_slugs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    problem = await content_repo.find_problem(slug)
    if not problem:
        seeded = await _get_seeded_array_problems()
        problem = next((p for p in seeded if p.get("slug") == slug), {})
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    return await personalized_service.get_progressive_hints(user, slug, problem, max(1, hint_number))


@router.post("/problems/{slug}/teach-back")
async def evaluate_problem_teach_back(
    slug: str,
    payload: dict,
    user: dict = Depends(get_current_user),
) -> dict[str, Any]:
    allowed_slugs = ["two-sum", "maximum-subarray", "trapping-rain-water"]
    if slug not in allowed_slugs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    problem = await content_repo.find_problem(slug)
    if not problem:
        seeded = await _get_seeded_array_problems()
        problem = next((p for p in seeded if p.get("slug") == slug), {})
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    return await personalized_service.evaluate_problem_teach_back(
        user, slug, problem, payload.get("explanation", "")
    )


async def _get_seeded_array_problems() -> list[dict[str, Any]]:
    from app.seed_data import build_problems
    from app.services.content_repository import serialize
    docs = build_problems()
    return [serialize(d) for d in docs if d.get("slug") in ["two-sum", "maximum-subarray", "trapping-rain-water"]]
