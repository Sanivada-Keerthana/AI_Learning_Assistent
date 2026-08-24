from datetime import datetime, timezone
from typing import Any

from app.database.connection import get_db


class AdaptiveLearningService:
    async def evaluate(self, user_id: str, topic_id: str | None = None) -> dict[str, Any] | None:
        db = get_db()
        quiz_accuracy = 0.0
        teachback_score = 0.0
        problem_success_rate = 0.0
        recent_quiz_count = 0
        recent_teachback_count = 0
        recent_problem_count = 0

        try:
            quiz_attempts = await db.quiz_attempts.find({"user_id": user_id}).sort("completed_at", -1).limit(5).to_list(length=5)
            if quiz_attempts:
                quiz_accuracy = sum(attempt.get("percentage", 0) for attempt in quiz_attempts) / len(quiz_attempts)
                recent_quiz_count = len(quiz_attempts)
        except Exception:
            quiz_attempts = []

        try:
            teachback_attempts = await db.teachback_attempts.find({"user_id": user_id}).sort("created_at", -1).limit(5).to_list(length=5)
            if teachback_attempts:
                teachback_score = sum(attempt.get("score", 0) for attempt in teachback_attempts) / len(teachback_attempts)
                recent_teachback_count = len(teachback_attempts)
        except Exception:
            teachback_attempts = []

        try:
            problem_attempts = await db.problem_attempts.find({"user_id": user_id}).limit(20).to_list(length=20)
            if problem_attempts:
                problem_success_rate = sum(1 for attempt in problem_attempts if attempt.get("status") == "solved") / len(problem_attempts)
                recent_problem_count = len(problem_attempts)
        except Exception:
            problem_attempts = []
            problem_success_rate = 0.0

        if topic_id:
            topic_quizzes = [attempt for attempt in quiz_attempts if attempt.get("topic_id") == topic_id]
            if topic_quizzes:
                quiz_accuracy = sum(attempt.get("percentage", 0) for attempt in topic_quizzes) / len(topic_quizzes)
                recent_quiz_count = len(topic_quizzes)

            topic_teachbacks = [attempt for attempt in teachback_attempts if attempt.get("topic_id") == topic_id]
            if topic_teachbacks:
                teachback_score = sum(attempt.get("score", 0) for attempt in topic_teachbacks) / len(topic_teachbacks)
                recent_teachback_count = len(topic_teachbacks)

        if not recent_quiz_count and not recent_teachback_count:
            return None

        has_problem_data = recent_problem_count > 0
        struggling = False
        needs_practice = False

        if quiz_accuracy < 60 or teachback_score < 60:
            struggling = True
        elif has_problem_data and problem_success_rate < 0.3:
            struggling = True
        elif quiz_accuracy <= 80 or teachback_score <= 80 or (has_problem_data and problem_success_rate <= 0.7):
            needs_practice = True

        if struggling:
            state = "STRUGGLING"
            next_action = "REEXPLAIN"
            reason = (
                f"Quiz accuracy is {quiz_accuracy:.0f}%, teach-back score is {teachback_score:.0f}%."
                + (f" Problem success rate is {problem_success_rate:.0%}." if has_problem_data else "")
            )
            recommended_difficulty = "Easy"
        elif needs_practice:
            state = "NEEDS_PRACTICE"
            next_action = "PRACTICE"
            reason = (
                f"Quiz accuracy is {quiz_accuracy:.0f}%, teach-back score is {teachback_score:.0f}%."
                + (f" Problem success rate is {problem_success_rate:.0%}." if has_problem_data else "")
            )
            recommended_difficulty = "Medium"
        else:
            state = "READY_TO_ADVANCE"
            next_action = "ADVANCE"
            reason = (
                f"Quiz accuracy is {quiz_accuracy:.0f}%, teach-back score is {teachback_score:.0f}%."
                + (f" Problem success rate is {problem_success_rate:.0%}." if has_problem_data else "")
            )
            recommended_difficulty = "Hard"

        recommended_problems = []
        if topic_id:
            try:
                problems = await get_db().problems.find({"topic_id": topic_id, "difficulty": recommended_difficulty}).limit(3).to_list(length=3)
                recommended_problems = [problem.get("id") for problem in problems if problem.get("id")]
            except Exception:
                recommended_problems = []

        return {
            "state": state,
            "reason": reason,
            "next_action": next_action,
            "recommended_topic": topic_id,
            "recommended_problems": recommended_problems,
            "recommended_difficulty": recommended_difficulty,
        }
