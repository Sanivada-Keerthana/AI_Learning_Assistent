from datetime import datetime, timezone
from typing import Any

from app.database.connection import get_db
from app.services.content_repository import ContentRepository


class QuizService:
    def __init__(self) -> None:
        self.repository = ContentRepository()
        self._attempts: list[dict[str, Any]] = []

    async def get_quiz_for_topic(self, topic_id: str):
        return await self.repository.get_quiz_by_topic(topic_id)

    async def submit_quiz(self, user_id: str, quiz_id: str, answers: dict[str, str]) -> dict[str, Any] | None:
        quiz = await self.repository.get_quiz(quiz_id)
        if not quiz:
            return None
        score = 0
        questions = quiz.get("questions", [])
        for question in questions:
            correct = question.get("correct_answer")
            provided = answers.get(question.get("id"))
            if provided is not None and str(provided).strip() and str(provided).strip() == str(correct).strip():
                score += 1

        total = len(questions)
        percentage = round((score / total) * 100, 2) if total else 0.0
        passed = percentage >= 70
        attempt = {
            "user_id": user_id,
            "user_email": user_id,
            "quiz_id": quiz_id,
            "topic_id": quiz.get("topic_id"),
            "answers": answers,
            "score": score,
            "total": total,
            "percentage": percentage,
            "passed": passed,
            "started_at": datetime.now(timezone.utc).isoformat(),
            "completed_at": datetime.now(timezone.utc).isoformat(),
        }
        try:
            result = await get_db().quiz_attempts.insert_one(attempt)
            attempt["id"] = str(result.inserted_id)
        except RuntimeError:
            self._attempts.append(attempt)
            attempt["id"] = str(len(self._attempts))
        return attempt

    async def get_history(self, user_id: str) -> list[dict[str, Any]]:
        try:
            attempts = await get_db().quiz_attempts.find({"user_id": user_id}).sort("completed_at", -1).to_list(length=100)
        except RuntimeError:
            attempts = [attempt for attempt in self._attempts if attempt.get("user_id") == user_id]
        for attempt in attempts:
            if "_id" in attempt:
                attempt["id"] = str(attempt.pop("_id"))
            elif "id" not in attempt:
                attempt["id"] = str(len(self._attempts))
        return attempts
