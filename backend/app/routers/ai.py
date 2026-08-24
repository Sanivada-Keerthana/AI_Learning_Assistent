from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi import Request
from pydantic import BaseModel, ConfigDict

from app.core.dependencies import get_current_user
from app.schemas.ai import (
    AdaptiveDecisionResponse,
    GeneratedAlgorithmResponse,
    GeneratedCodeResponse,
    GeneratedNotesResponse,
    GeneratedQuizResponse,
    ProblemUnderstandingResponse,
    TeachBackEvaluationResponse,
    TopicExplanationResponse,
    VisualizationStepsResponse,
)
ProblemExplanationResponse = ProblemUnderstandingResponse
from app.services.adaptive_learning_service import AdaptiveLearningService
from app.services.gemini_service import GeminiService
from app.services.topic_service import TopicService
from app.services.problem_service import ProblemService
from app.services.learning_content_service import LearningContentService
from app.services.progress_service import ProgressService
from app.services.learning_history_service import get_learning_history

router = APIRouter(prefix="/ai", tags=["ai"])
gemini_service = GeminiService()
topic_service = TopicService()
problem_service = ProblemService()
learning_content_service = LearningContentService()
adaptive_service = AdaptiveLearningService()
progress_service = ProgressService()


class TeachBackRequest(BaseModel):
    topic_id: str
    student_explanation: str


class ChatRequest(BaseModel):
    message: str
    topic_id: str | None = None
    problem_id: str | None = None
    conversation_history: list[dict[str, Any]] | None = None


class RegenerateLessonRequest(BaseModel):
    previous_content: dict[str, Any] | None = None
    quiz_score: float | None = None
    teach_back_score: float | None = None
    teach_back_feedback: dict[str, Any] | None = None





@router.post("/topic/explain", response_model=TopicExplanationResponse)
async def explain_topic(
    topic_id: str,
    current_user: dict = Depends(get_current_user),
):
    topic = await topic_service.get_topic(topic_id)
    if not topic:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")

    content = await learning_content_service.get_content(topic_id)
    profile = None
    try:
        from app.services.profile_service import ProfileService
        profile_service = ProfileService()
        profile = await profile_service.get_profile(str(current_user.get("_id") or current_user.get("id") or ""))
    except Exception:
        profile = None

    history = []
    try:
        history = await get_learning_history(str(current_user.get("_id") or current_user.get("id") or ""))
    except Exception:
        history = []

    merged_topic = {**(content or {}), **(topic or {})}
    ai_result = await gemini_service.explain_topic(merged_topic, profile, history)

    if ai_result:
        return TopicExplanationResponse(**ai_result)

    raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI explanation is temporarily unavailable")


@router.post("/problem/explain", response_model=ProblemUnderstandingResponse)
async def explain_problem(
    problem_id: str,
    current_user: dict = Depends(get_current_user),
):
    problem = await problem_service.get_problem(problem_id)
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    profile = None
    try:
        from app.services.profile_service import ProfileService
        profile_service = ProfileService()
        profile = await profile_service.get_profile(str(current_user.get("_id") or current_user.get("id") or ""))
    except Exception:
        profile = None

    ai_result = await gemini_service.explain_problem(problem, profile)
    if ai_result:
        return ProblemExplanationResponse(**ai_result)

    raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI mentor is temporarily unavailable")


@router.post("/problem/code", response_model=GeneratedCodeResponse)
async def generate_code(
    problem_id: str,
    language: str = "Python",
    approach: str = "optimal",
    current_user: dict = Depends(get_current_user),
):
    problem = await problem_service.get_problem(problem_id)
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    ai_result = await gemini_service.generate_code(problem, language, approach)
    if ai_result:
        return GeneratedCodeResponse(**ai_result)

    raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI code generation is temporarily unavailable")


@router.post("/problem/algorithm", response_model=GeneratedAlgorithmResponse)
async def generate_algorithm(
    problem_id: str,
    current_user: dict = Depends(get_current_user),
):
    problem = await problem_service.get_problem(problem_id)
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    ai_result = await gemini_service.generate_algorithm(problem)
    if ai_result:
        return GeneratedAlgorithmResponse(**ai_result)

    raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI algorithm generation is temporarily unavailable")


@router.post("/problem/dry-run", response_model=VisualizationStepsResponse)
async def generate_dry_run(
    problem_id: str,
    custom_input: dict | None = None,
    current_user: dict = Depends(get_current_user),
):
    problem = await problem_service.get_problem(problem_id)
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    ai_result = await gemini_service.generate_dry_run(problem, custom_input)
    if ai_result:
        return VisualizationStepsResponse(**ai_result)

    raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI dry-run generation is temporarily unavailable")


@router.post("/problem/visualization", response_model=VisualizationStepsResponse)
async def generate_visualization(
    problem_id: str,
    custom_input: dict | None = None,
    current_user: dict = Depends(get_current_user),
):
    problem = await problem_service.get_problem(problem_id)
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    ai_result = await gemini_service.generate_visualization_steps(problem, custom_input)
    if ai_result:
        return VisualizationStepsResponse(**ai_result)

    raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI visualization generation is temporarily unavailable")


@router.post("/notes/generate", response_model=GeneratedNotesResponse)
async def generate_notes(
    topic_id: str | None = None,
    problem_id: str | None = None,
    current_user: dict = Depends(get_current_user),
):
    topic = None
    problem = None
    profile = None

    if topic_id:
        topic = await topic_service.get_topic(topic_id)
        content = await learning_content_service.get_content(topic_id)
        topic = {**(content or {}), **(topic or {})}
    if problem_id:
        problem = await problem_service.get_problem(problem_id)

    try:
        from app.services.profile_service import ProfileService
        profile_service = ProfileService()
        profile = await profile_service.get_profile(str(current_user.get("_id") or current_user.get("id") or ""))
    except Exception:
        profile = None

    ai_result = await gemini_service.generate_notes(topic, problem, profile)
    if ai_result:
        return GeneratedNotesResponse(**ai_result)

    raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI notes generation is temporarily unavailable")


@router.post("/quiz/generate", response_model=GeneratedQuizResponse)
async def generate_quiz(
    topic_id: str,
    difficulty: str = "Medium",
    number_of_questions: int = 5,
    current_user: dict = Depends(get_current_user),
):
    topic = await topic_service.get_topic(topic_id)
    if not topic:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")

    profile = None
    try:
        from app.services.profile_service import ProfileService
        profile_service = ProfileService()
        profile = await profile_service.get_profile(str(current_user.get("_id") or current_user.get("id") or ""))
    except Exception:
        profile = None

    ai_result = await gemini_service.generate_quiz(topic, difficulty, number_of_questions, profile)
    if ai_result:
        return GeneratedQuizResponse(**ai_result)

    raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI quiz generation is temporarily unavailable")


@router.post("/teach-back", response_model=TeachBackEvaluationResponse)
async def evaluate_teach_back(
    payload: TeachBackRequest,
    current_user: dict = Depends(get_current_user),
):
    topic = await topic_service.get_topic(payload.topic_id)
    if not topic:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")

    content = await learning_content_service.get_content(payload.topic_id)
    merged_topic = {**(content or {}), **(topic or {})}

    profile = None
    try:
        from app.services.profile_service import ProfileService
        profile_service = ProfileService()
        profile = await profile_service.get_profile(str(current_user.get("_id") or current_user.get("id") or ""))
    except Exception:
        profile = None

    ai_result = await gemini_service.evaluate_teach_back(profile, payload.student_explanation)
    if not ai_result:
        ai_result = await gemini_service.evaluate_teach_back_legacy(merged_topic, payload.student_explanation, profile)
    if not ai_result:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="AI evaluation is temporarily unavailable")

    attempt = {
        "user_id": str(current_user.get("_id") or current_user.get("id") or ""),
        "topic_id": payload.topic_id,
        "explanation": payload.student_explanation,
        **ai_result,
    }
    try:
        db = await _get_db()
        await db.teachback_attempts.insert_one(attempt)
    except Exception:
        pass

    return TeachBackEvaluationResponse(**ai_result)


@router.post("/chat")
async def chat_with_tutor(
    payload: ChatRequest,
    current_user: dict = Depends(get_current_user),
):
    from app.services.personalized_content_service import PersonalizedContentService
    personalized_service = PersonalizedContentService()

    result = await personalized_service.chat_with_tutor(
        current_user,
        payload.message,
        payload.topic_id,
        payload.problem_id,
        payload.conversation_history,
    )

    if result:
        return result

    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="AI assistant is temporarily unavailable"
    )


@router.post("/topic/regenerate")
async def regenerate_topic_lesson(
    payload: RegenerateLessonRequest,
    topic_id: str,
    current_user: dict = Depends(get_current_user),
):
    from app.services.personalized_content_service import PersonalizedContentService
    personalized_service = PersonalizedContentService()

    result = await personalized_service.regenerate_array_lesson_for_struggling(
        current_user,
        payload.previous_content,
        payload.quiz_score,
        payload.teach_back_score,
        payload.teach_back_feedback,
    )

    if result:
        return result

    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="AI regeneration is temporarily unavailable"
    )


@router.get("/adaptive/decision", response_model=AdaptiveDecisionResponse)
async def get_adaptive_decision(
    topic_id: str | None = None,
    current_user: dict = Depends(get_current_user),
):
    user_id = str(current_user.get("_id") or current_user.get("id") or "")
    decision = await adaptive_service.evaluate(user_id, topic_id)
    if decision:
        return AdaptiveDecisionResponse(**decision)
    return AdaptiveDecisionResponse(
        state="NO_DATA",
        reason="No quiz or teach-back attempts have been recorded for this topic yet.",
        next_action="NOT_ATTEMPTED",
        recommended_topic=topic_id,
        recommended_problems=[],
        recommended_difficulty="Easy",
    )


async def _get_db():
    from app.database.connection import get_db
    return get_db()
