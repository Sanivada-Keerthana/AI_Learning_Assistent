from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.core.dependencies import get_current_user as core_get_current_user


class FakeCollection:
    def __init__(self):
        self.items = []

    async def find_one(self, query):
        for item in self.items:
            if item.get("email") == query.get("email"):
                return item
        return None

    async def insert_one(self, document):
        self.items.append(document)
        return type("Result", (), {"inserted_id": len(self.items)})()

    async def find(self, query=None, **kwargs):
        return self.items

    async def count_documents(self, query):
        return len(self.items)

    async def update_one(self, query, update):
        return None

    async def create_index(self, *args, **kwargs):
        return None

    async def list_problems(self, filters=None):
        return self.items

    async def get_quiz_by_topic(self, topic_id):
        return None

    async def get_quiz(self, quiz_id):
        return None


class FakeDatabase:
    def __init__(self):
        self.users = FakeCollection()
        self.token_blacklist = FakeCollection()
        self.quiz_attempts = FakeCollection()
        self.teachback_attempts = FakeCollection()
        self.problem_attempts = FakeCollection()
        self.problems = FakeCollection()
        self.topics = FakeCollection()
        self.learning_content = FakeCollection()


def _build_client(monkeypatch):
    fake_db = FakeDatabase()
    fake_db.users.items.append({"email": "ada@example.com", "name": "Ada", "_id": "user1"})

    async def _noop():
        return None

    monkeypatch.setattr("app.services.user_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.services.auth_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.main.connect_db", _noop)
    monkeypatch.setattr("app.main.close_db", _noop)

    async def fake_get_current_user():
        return fake_db.users.items[0]

    app.dependency_overrides[core_get_current_user] = fake_get_current_user
    return TestClient(app)


def test_ai_topic_explain(monkeypatch):
    client = _build_client(monkeypatch)

    fake_topic = {
        "id": "binary-search",
        "title": "Binary Search",
        "slug": "binary-search",
        "difficulty": "Medium",
        "estimated_time": 45,
        "description": "Search by halving.",
        "icon": "🔍",
        "category": "Searching",
        "prerequisites": ["Arrays"],
        "tags": ["binary-search"],
        "order": 1,
        "definition": "Binary search finds a target in a sorted array.",
        "why_it_matters": "It reduces search time to O(log n).",
        "intuition": "Discard half the search space each step.",
        "real_world_example": "Like looking up a word in a dictionary.",
        "explanation": "Standard explanation.",
        "examples": [],
        "algorithm": "halve search space",
        "pseudocode": "while low <= high",
        "time_complexity": "O(log n)",
        "space_complexity": "O(1)",
        "common_mistakes": [],
        "interview_tips": [],
        "related_problem_ids": [],
        "visualization_type": "binary_search",
    }
    fake_content = {
        "topic_id": "binary-search",
        "definition": "Binary search finds a target in a sorted array.",
        "why_it_matters": "It reduces search time to O(log n).",
        "intuition": "Discard half the search space each step.",
        "real_world_example": "Like looking up a word in a dictionary.",
        "explanation": "Standard explanation.",
        "examples": [],
        "algorithm": "halve search space",
        "pseudocode": "while low <= high",
        "time_complexity": "O(log n)",
        "space_complexity": "O(1)",
        "common_mistakes": [],
        "interview_tips": [],
        "related_problem_ids": [],
        "visualization_type": "binary_search",
    }

    with patch("app.routers.ai.topic_service.get_topic", new_callable=AsyncMock, return_value=fake_topic):
        with patch("app.routers.ai.learning_content_service.get_content", new_callable=AsyncMock, return_value=fake_content):
            with patch("app.routers.ai.get_learning_history", new_callable=AsyncMock, return_value=[]):
                with patch("app.services.gemini_service.GeminiService.explain_topic", new_callable=AsyncMock, return_value={
                    "definition": "AI definition",
                    "simple_explanation": "Simple",
                    "intuition": "Intuition",
                    "analogy": "Analogy",
                    "example": "Example",
                    "key_points": ["point"],
                    "common_mistakes": ["mistake"],
                    "check_understanding_questions": ["question"],
                }):
                    response = client.post("/ai/topic/explain?topic_id=binary-search")
                    assert response.status_code == 200
                    data = response.json()
                    assert data["simple_explanation"] == "Simple"
                    assert data["key_points"] == ["point"]


def test_ai_teach_back(monkeypatch):
    client = _build_client(monkeypatch)

    fake_topic = {
        "id": "binary-search",
        "title": "Binary Search",
        "slug": "binary-search",
        "difficulty": "Medium",
        "estimated_time": 45,
        "description": "Search by halving.",
        "icon": "🔍",
        "category": "Searching",
        "prerequisites": ["Arrays"],
        "tags": ["binary-search"],
        "order": 1,
        "definition": "Binary search finds a target in a sorted array.",
        "why_it_matters": "It reduces search time to O(log n).",
        "intuition": "Discard half the search space each step.",
        "real_world_example": "Like looking up a word in a dictionary.",
        "explanation": "Standard explanation.",
        "examples": [],
        "algorithm": "halve search space",
        "pseudocode": "while low <= high",
        "time_complexity": "O(log n)",
        "space_complexity": "O(1)",
        "common_mistakes": [],
        "interview_tips": [],
        "related_problem_ids": [],
        "visualization_type": "binary_search",
    }
    fake_content = {
        "topic_id": "binary-search",
        "definition": "Binary search finds a target in a sorted array.",
        "why_it_matters": "It reduces search time to O(log n).",
        "intuition": "Discard half the search space each step.",
        "real_world_example": "Like looking up a word in a dictionary.",
        "explanation": "Standard explanation.",
        "examples": [],
        "algorithm": "halve search space",
        "pseudocode": "while low <= high",
        "time_complexity": "O(log n)",
        "space_complexity": "O(1)",
        "common_mistakes": [],
        "interview_tips": [],
        "related_problem_ids": [],
        "visualization_type": "binary_search",
    }

    with patch("app.routers.ai.topic_service.get_topic", new_callable=AsyncMock, return_value=fake_topic):
        with patch("app.routers.ai.learning_content_service.get_content", new_callable=AsyncMock, return_value=fake_content):
            with patch("app.services.gemini_service.GeminiService.evaluate_teach_back", new_callable=AsyncMock, return_value={
                "score": 82,
                "understanding_level": "GOOD",
                "concept_understanding": "Good",
                "algorithm_understanding": "Good",
                "correct_points": ["sorted array"],
                "missing_concepts": ["range update"],
                "incorrect_concepts": [],
                "strengths": "Clear structure",
                "weaknesses": "Missed edge cases",
                "clarity": "Clear",
                "feedback": "Nice explanation.",
                "recommendation": "Review dry run.",
            }):
                response = client.post("/ai/teach-back", json={"topic_id": "binary-search", "student_explanation": "I think it halves the search space."})
                assert response.status_code == 200
                data = response.json()
                assert data["score"] == 82
                assert data["understanding_level"] == "GOOD"


def test_adaptive_engine_no_data(monkeypatch):
    client = _build_client(monkeypatch)

    fake_db = FakeDatabase()

    with patch("app.services.adaptive_learning_service.get_db", return_value=fake_db):
        with patch("app.routers.ai.get_learning_history", new_callable=AsyncMock, return_value=[]):
            response = client.get("/ai/adaptive/decision?topic_id=binary-search")
            assert response.status_code == 200
            data = response.json()
            assert data["state"] == "NO_DATA"
            assert data["next_action"] == "NOT_ATTEMPTED"
