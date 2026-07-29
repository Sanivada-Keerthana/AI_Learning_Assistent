from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.quiz import (
    QuizAttempt,
    QuizQuestion,
    QuizSubmissionRequest,
    QuizSubmissionResponse,
)
from app.services.quiz_service import QuizService

router = APIRouter(prefix="/quiz", tags=["quiz"])
quiz_service = QuizService()


@router.get("/generate", response_model=list[QuizQuestion])
async def generate_quiz():
    return [
        QuizQuestion(**question)
        for question in quiz_service.generate_quiz()
    ]


@router.post("/submit", response_model=QuizSubmissionResponse)
async def submit_quiz(
    payload: QuizSubmissionRequest,
    user: dict = Depends(get_current_user),
):
    attempt = quiz_service.submit_quiz(
        str(user["email"]),
        payload.answers,
    )

    return QuizSubmissionResponse(
        score=attempt["score"],
        total=attempt["total"],
        percentage=attempt["percentage"],
        passed=attempt["passed"],
        history_id=attempt["id"],
    )


@router.get("/history", response_model=list[QuizAttempt])
async def quiz_history(
    user: dict = Depends(get_current_user),
):
    attempts = quiz_service.get_history(
        str(user["email"])
    )

    return [
        QuizAttempt(**attempt)
        for attempt in attempts
    ]

