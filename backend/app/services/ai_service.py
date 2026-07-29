import os
from typing import Any

from dotenv import load_dotenv

load_dotenv()


class AIService:
    def __init__(self) -> None:
        self.api_key = os.getenv("GEMINI_API_KEY", "")

    def _build_payload(self, prompt: str) -> dict[str, Any]:
        return {"prompt": prompt, "api_key_configured": bool(self.api_key)}

    def generate_explanation(self, topic: str) -> dict[str, Any]:
        return {"status": "mock", **self._build_payload(f"Explain {topic}")}

    def generate_algorithm(self, topic: str) -> dict[str, Any]:
        return {"status": "mock", **self._build_payload(f"Generate an algorithm for {topic}")}

    def generate_notes(self, topic: str) -> dict[str, Any]:
        return {"status": "mock", **self._build_payload(f"Generate notes for {topic}")}

    def generate_quiz(self, topic: str) -> dict[str, Any]:
        return {"status": "mock", **self._build_payload(f"Generate a quiz for {topic}")}

    def generate_related_problems(self, topic: str) -> dict[str, Any]:
        return {"status": "mock", **self._build_payload(f"Generate related problems for {topic}")}

    def evaluate_student_answer(self, question: str, answer: str) -> dict[str, Any]:
        return {"status": "mock", "feedback": "Needs review", **self._build_payload(f"Evaluate answer to {question}")}

    def recommend_next_topic(self, user_email: str) -> dict[str, Any]:
        return {"status": "mock", "topic": "Python Basics", **self._build_payload(f"Recommend next topic for {user_email}")}
