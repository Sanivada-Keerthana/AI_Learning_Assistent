from fastapi.testclient import TestClient

from app.main import app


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


class FakeDatabase:
    def __init__(self):
        self.users = FakeCollection()
        self.token_blacklist = FakeCollection()


def _build_client(monkeypatch):
    fake_db = FakeDatabase()
    fake_db.users.items.append({"email": "ada@example.com", "name": "Ada"})

    async def _noop():
        return None

    monkeypatch.setattr("app.services.user_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.services.auth_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.main.connect_db", _noop)
    monkeypatch.setattr("app.main.close_db", _noop)

    async def fake_get_current_user(request):
        return fake_db.users.items[0]

    monkeypatch.setattr("app.routers.quiz.get_current_user", fake_get_current_user)
    return TestClient(app)


def test_quiz_flow(monkeypatch):
    client = _build_client(monkeypatch)

    generate_response = client.get("/quiz/generate")
    assert generate_response.status_code == 200
    assert generate_response.json()[0]["question"]

    submit_response = client.post(
        "/quiz/submit",
        json={"answers": {"arrays-q1": "a", "arrays-q2": "d"}},
    )
    assert submit_response.status_code == 200
    assert submit_response.json()["score"] == 2

    history_response = client.get("/quiz/history")
    assert history_response.status_code == 200
    assert history_response.json()[0]["user_email"] == "ada@example.com"
