from datetime import datetime, timezone
from typing import Any


class QuizService:
    def __init__(self) -> None:
        self._questions = [
            {
                "id": "q1",
                "question": "What is 2 + 2?",
                "options": [
                    {"id": "a", "text": "3"},
                    {"id": "b", "text": "4"},
                    {"id": "c", "text": "5"},
                    {"id": "d", "text": "6"},
                ],
                "correct_answer": "b",
                "explanation": "Addition of two and two equals four.",
                "difficulty": "Easy",
            },
            {
                "id": "q2",
                "question": "Which keyword defines a function in Python?",
                "options": [
                    {"id": "a", "text": "function"},
                    {"id": "b", "text": "def"},
                    {"id": "c", "text": "class"},
                    {"id": "d", "text": "import"},
                ],
                "correct_answer": "b",
                "explanation": "Python uses the def keyword to define functions.",
                "difficulty": "Easy",
            },
        ]
        self._history: list[dict[str, Any]] = []

    def generate_quiz(self) -> list[dict[str, Any]]:
        return self._questions

    def submit_quiz(self, user_email: str, answers: dict[str, str]) -> dict[str, Any]:
        score = 0
        for question in self._questions:
            if answers.get(question["id"]) == question["correct_answer"]:
                score += 1

        total = len(self._questions)
        percentage = round((score / total) * 100, 2) if total else 0.0
        passed = percentage >= 70
        attempt = {
            "id": f"attempt-{len(self._history) + 1}",
            "user_email": user_email,
            "score": score,
            "total": total,
            "percentage": percentage,
            "passed": passed,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        self._history.append(attempt)
        return attempt

    def get_history(self, user_email: str) -> list[dict[str, Any]]:
        return [attempt for attempt in self._history if attempt["user_email"] == user_email]
