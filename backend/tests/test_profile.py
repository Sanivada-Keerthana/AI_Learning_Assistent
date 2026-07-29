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

    async def update_one(self, query, update):
        for item in self.items:
            if item.get("email") == query.get("email"):
                item.update(update.get("$set", {}))
                return type("Result", (), {"modified_count": 1})()
        return type("Result", (), {"modified_count": 0})()


class FakeDatabase:
    def __init__(self):
        self.users = FakeCollection()


def _build_client(monkeypatch):
    fake_db = FakeDatabase()
    fake_db.users.items.append(
        {
            "email": "ada@example.com",
            "name": "Ada",
            "preferred_language": "English",
            "preferred_programming_language": "Python",
            "learning_style": "visual",
            "difficulty": "intermediate",
            "interests": ["math"],
            "created_at": "2024-01-01T00:00:00+00:00",
        }
    )

    async def _noop():
        return None

    monkeypatch.setattr("app.services.profile_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.services.user_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.main.connect_db", _noop)
    monkeypatch.setattr("app.main.close_db", _noop)

    async def fake_get_current_user(request):
        return fake_db.users.items[0]

    monkeypatch.setattr("app.routers.profile.get_current_user", fake_get_current_user)
    return TestClient(app)


def test_profile_endpoints(monkeypatch):
    client = _build_client(monkeypatch)

    response = client.get("/profile")
    assert response.status_code == 200
    assert response.json()["email"] == "ada@example.com"

    update_response = client.put(
        "/profile",
        json={"name": "Ada Lovelace", "difficulty": "advanced"},
    )
    assert update_response.status_code == 200
    assert update_response.json()["name"] == "Ada Lovelace"
    assert update_response.json()["difficulty"] == "advanced"

    avatar_response = client.post("/profile/avatar")
    assert avatar_response.status_code == 200
    assert avatar_response.json()["avatar_url"].startswith("http")

    preferences_response = client.patch(
        "/profile/preferences",
        json={"preferred_language": "French", "preferred_programming_language": "JavaScript"},
    )
    assert preferences_response.status_code == 200
    assert preferences_response.json()["preferred_language"] == "French"

    learning_style_response = client.patch(
        "/profile/learning-style",
        json={"learning_style": "kinesthetic"},
    )
    assert learning_style_response.status_code == 200
    assert learning_style_response.json()["learning_style"] == "kinesthetic"

    programming_language_response = client.patch(
        "/profile/programming-language",
        json={"preferred_programming_language": "Go"},
    )
    assert programming_language_response.status_code == 200
    assert programming_language_response.json()["preferred_programming_language"] == "Go"

    interests_response = client.patch(
        "/profile/interests",
        json={"interests": ["math", "design"]},
    )
    assert interests_response.status_code == 200
    assert interests_response.json()["interests"] == ["math", "design"]
