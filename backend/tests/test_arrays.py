from unittest.mock import AsyncMock, patch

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

    def get(self, name):
        return FakeSubCollection()


class FakeSubCollection:
    def __init__(self):
        self.items = []

    async def find_one(self, query):
        return None

    async def insert_one(self, document):
        self.items.append(document)
        return type("Result", (), {"inserted_id": len(self.items)})()

    def find(self, query=None, **kwargs):
        return self

    async def to_list(self, length=None):
        return self.items

    async def sort(self, *args, **kwargs):
        return self


class FakeDatabase:
    def __init__(self):
        self.users = FakeCollection()
        self.token_blacklist = FakeCollection()
        self.quiz_attempts = FakeSubCollection()
        self.teachback_attempts = FakeSubCollection()
        self.problem_attempts = FakeSubCollection()
        self.problems = FakeCollection()
        self.topics = FakeCollection()
        self.learning_content = FakeCollection()
        self.quizzes = FakeCollection()


def _build_client(monkeypatch):
    fake_db = FakeDatabase()
    fake_db.users.items.append({"email": "ada@example.com", "name": "Ada", "_id": "user1", "preferred_language": "English", "learning_style": "Visual", "interests": ["Cricket"]})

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


def test_arrays_topic_retrieval(monkeypatch):
    client = _build_client(monkeypatch)

    response = client.get("/topics")
    assert response.status_code == 200
    topics = response.json()
    arrays_topic = next(t for t in topics if t["slug"] == "arrays")
    assert arrays_topic["title"] == "Arrays"


def test_arrays_content_is_personalized(monkeypatch):
    client = _build_client(monkeypatch)

    with patch(
        "app.services.personalized_content_service.PersonalizedContentService.get_or_generate_array_content",
        new_callable=AsyncMock,
        return_value={
            "topic_title": "Arrays",
            "simple_explanation": "An array is like a row of lockers.",
            "real_world_analogy": "Like a row of lockers — each with a unique number.",
            "key_points": ["Indexed access", "Contiguous memory"],
            "common_mistakes": ["Out of bounds"],
        },
    ):
        response = client.get("/arrays/content")
        assert response.status_code == 200
        data = response.json()
        assert "simple_explanation" in data
        assert "array" in data["simple_explanation"].lower()


def test_arrays_quiz_generation(monkeypatch):
    client = _build_client(monkeypatch)

    with patch(
        "app.services.personalized_content_service.PersonalizedContentService.get_or_generate_array_quiz",
        new_callable=AsyncMock,
        return_value={
            "id": "arrays-quiz",
            "topic_id": "arrays",
            "questions": [
                {
                    "id": "q1",
                    "question": "What is O(1) access?",
                    "options": [{"id": "a", "text": "Constant"}, {"id": "b", "text": "Linear"}],
                    "correct_answer": "a",
                    "explanation": "Arrays provide constant-time access.",
                    "difficulty": "Easy",
                },
            ],
        },
    ):
        response = client.get("/arrays/quiz")
        assert response.status_code == 200
        data = response.json()
        assert "questions" in data
        assert len(data["questions"]) >= 1


def test_arrays_quiz_submit(monkeypatch):
    client = _build_client(monkeypatch)

    fake_quiz = {
        "id": "arrays-quiz",
        "topic_id": "arrays",
        "questions": [
            {
                "id": "q1",
                "question": "O(1) access?",
                "options": [{"id": "a", "text": "Constant"}, {"id": "b", "text": "Linear"}],
                "correct_answer": "a",
                "explanation": "Arrays provide constant-time access.",
                "difficulty": "Easy",
            },
            {
                "id": "q2",
                "question": "Insert at beginning?",
                "options": [{"id": "a", "text": "O(1)"}, {"id": "b", "text": "O(n)"}],
                "correct_answer": "b",
                "explanation": "Shifting required.",
                "difficulty": "Easy",
            },
        ],
    }

    with patch(
        "app.services.personalized_content_service.PersonalizedContentService.get_or_generate_array_quiz",
        new_callable=AsyncMock,
        return_value=fake_quiz,
    ):
        response = client.post("/arrays/quiz/submit", json={"answers": {"q1": "a", "q2": "b"}})
        assert response.status_code == 200
        data = response.json()
        assert data["score"] == 2
        assert data["total"] == 2
        assert data["percentage"] == 100.0
        assert data["passed"] is True
        assert data["history_id"]


def test_arrays_quiz_submit_wrong_answers(monkeypatch):
    client = _build_client(monkeypatch)

    fake_quiz = {
        "id": "arrays-quiz",
        "topic_id": "arrays",
        "questions": [
            {
                "id": "q1",
                "question": "O(1) access?",
                "options": [{"id": "a", "text": "Constant"}, {"id": "b", "text": "Linear"}],
                "correct_answer": "a",
                "explanation": "Arrays provide constant-time access.",
                "difficulty": "Easy",
            },
        ],
    }

    with patch(
        "app.services.personalized_content_service.PersonalizedContentService.get_or_generate_array_quiz",
        new_callable=AsyncMock,
        return_value=fake_quiz,
    ):
        response = client.post("/arrays/quiz/submit", json={"answers": {"q1": "b"}})
        assert response.status_code == 200
        data = response.json()
        assert data["score"] == 0
        assert data["percentage"] == 0.0
        assert data["passed"] is False


def test_ai_chat_returns_contextual_response(monkeypatch):
    client = _build_client(monkeypatch)

    with patch(
        "app.services.personalized_content_service.PersonalizedContentService.chat_with_tutor",
        new_callable=AsyncMock,
        return_value={"reply": "Arrays provide O(1) access because...", "state": "explaining", "suggestions": []},
    ):
        response = client.post(
            "/ai/chat?topic_id=arrays",
            json={"message": "Why is array access O(1)?", "topic_id": "arrays"},
        )
        assert response.status_code == 200
        data = response.json()
        assert "reply" in data
        assert "O(1)" in data["reply"]


def test_ai_chat_different_questions_get_different_responses(monkeypatch):
    client = _build_client(monkeypatch)

    responses = {
        "O(1)": {"reply": "Arrays provide O(1) access because...", "state": "explaining", "suggestions": []},
        "cricket": {"reply": "Think of it like cricket stumps...", "state": "analogy", "suggestions": []},
    }

    async def fake_chat(user, message, topic_id=None, problem_id=None, conversation_history=None):
        for key, val in responses.items():
            if key in message:
                return val
        return {"reply": "Default response", "state": "default", "suggestions": []}

    with patch(
        "app.services.personalized_content_service.PersonalizedContentService.chat_with_tutor",
        new_callable=AsyncMock,
        side_effect=fake_chat,
    ):
        r1 = client.post("/ai/chat?topic_id=arrays", json={"message": "Why is array access O(1)?", "topic_id": "arrays"})
        assert r1.status_code == 200
        assert "O(1)" in r1.json()["reply"]

        r2 = client.post("/ai/chat?topic_id=arrays", json={"message": "Explain arrays using cricket.", "topic_id": "arrays"})
        assert r2.status_code == 200
        assert "cricket" in r2.json()["reply"].lower()


def test_arrays_adaptive_decision_no_data(monkeypatch):
    client = _build_client(monkeypatch)

    fake_db = FakeDatabase()
    with patch(
        "app.services.adaptive_learning_service.get_db",
        return_value=fake_db,
    ):
        response = client.post("/arrays/adaptive/decision", json={})
        assert response.status_code == 200
        data = response.json()
        assert data["state"] == "NO_DATA"


def test_arrays_problem_visualization_custom_input(monkeypatch):
    client = _build_client(monkeypatch)

    with patch(
        "app.routers.arrays.build_two_sum_steps",
        return_value={
            "type": "two_sum",
            "steps": [
                {"step": 1, "action": "init", "message": "Initialize empty hash map", "state": {"values": [3, 2, 4], "target": 6, "index": 0, "seen": {}}},
                {"step": 2, "action": "process", "message": "Processing value 3", "state": {"values": [3, 2, 4], "target": 6, "index": 1, "seen": {"3": 0}}},
                {"step": 3, "action": "found", "message": "Found complement at indices [0, 1]", "state": {"values": [3, 2, 4], "target": 6, "index": 1, "seen": {"3": 0}, "result": [0, 2]}},
            ],
        },
    ):
        response = client.post("/arrays/problem/two-sum/visualize", json={"values": [3, 2, 4], "target": 6})
        assert response.status_code == 200
        data = response.json()
        assert "steps" in data
        assert len(data["steps"]) == 3


def test_seed_data_has_real_solutions():
    from app.seed_data import build_problems

    problems = build_problems()

    for problem in problems:
        for sol in problem["solutions"]:
            assert "TODO" not in sol["code"]
            assert "pass" not in sol["code"]
            assert "// TODO" not in sol["code"]


def test_two_sum_solution_not_placeholder():
    from app.seed_data import build_problems

    problems = build_problems()
    two_sum = next(p for p in problems if p["slug"] == "two-sum")
    python_code = next(s for s in two_sum["solutions"] if s["language"] == "Python")["code"]
    assert "def two_sum" in python_code
    assert "complement" in python_code
