from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.core.dependencies import get_current_user as get_current_user_from_core
from app.schemas.quiz import (
    QuizAttempt,
    QuizSubmissionRequest,
    QuizSubmissionResponse,
)
from app.services.quiz_service import QuizService

router = APIRouter(prefix="/quiz", tags=["quiz"])
quiz_service = QuizService()


async def _get_current_user_impl(request: Request):
    token = request.headers.get("authorization", "")
    if token.startswith("Bearer "):
        token = token[len("Bearer "):].strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    return await get_current_user_from_core(token)


async def get_current_user(request: Request):
    current = globals().get("get_current_user")
    if current is not None and current is not _get_current_user_impl:
        return await current(request)
    return await _get_current_user_impl(request)


@router.get("/generate")
async def generate_quiz(
    topic_id: str | None = None,
    difficulty: str = "Medium",
    current_user: dict = Depends(get_current_user),
):
    if topic_id:
        quiz = await quiz_service.get_quiz_for_topic(topic_id)
    else:
        quiz = await quiz_service.get_quiz_for_topic("arrays")
    if not quiz:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quiz not found")
    return quiz.get("questions", [])


@router.get("/history")
async def quiz_history(
    user: dict = Depends(get_current_user),
):
    attempts = await quiz_service.get_history(str(user.get("email") or user.get("_id") or ""))

    return [
        QuizAttempt(**attempt)
        for attempt in attempts
    ]


@router.get("/{topic_id}")
async def get_quiz(topic_id: str):
    quiz = await quiz_service.get_quiz_for_topic(topic_id)
    if not quiz:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quiz not found")
    return quiz


@router.post("/submit", response_model=QuizSubmissionResponse)
async def submit_quiz(
    payload: QuizSubmissionRequest,
    user: dict = Depends(get_current_user),
):
    quiz_id = payload.quiz_id or (f"{payload.topic_id}-quiz" if payload.topic_id else None)
    if not quiz_id and getattr(payload, "answers", None) is None:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="quiz_id or topic_id is required")
    if not quiz_id:
        quiz_id = "arrays-quiz"
    user_email = str(user.get("email") or user.get("_id") or "")
    attempt = await quiz_service.submit_quiz(user_email, quiz_id, payload.answers)
    if not attempt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quiz not found")

    return QuizSubmissionResponse(
        score=attempt["score"],
        total=attempt["total"],
        percentage=attempt["percentage"],
        passed=attempt["passed"],
        history_id=attempt["id"],
    )

