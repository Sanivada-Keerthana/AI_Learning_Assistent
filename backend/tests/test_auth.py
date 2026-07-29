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

    async def find_one_and_update(self, query, update, upsert=False):
        for item in self.items:
            if item.get("email") == query.get("email"):
                item.update(update.get("$set", {}))
                return item
        if upsert:
            new_document = {"email": query.get("email")}
            new_document.update(update.get("$set", {}))
            self.items.append(new_document)
            return new_document
        return None


class FakeDatabase:
    def __init__(self):
        self.users = FakeCollection()
        self.token_blacklist = FakeCollection()


def _build_client(monkeypatch):
    fake_db = FakeDatabase()

    async def _noop():
        return None

    monkeypatch.setattr("app.services.user_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.services.auth_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.main.connect_db", _noop)
    monkeypatch.setattr("app.main.close_db", _noop)
    return TestClient(app), fake_db


def test_register_login_refresh_and_me(monkeypatch):
    client, _ = _build_client(monkeypatch)

    register_payload = {
        "name": "Ada",
        "email": "ada@example.com",
        "password": "StrongPass123",
        "preferred_language": "English",
        "preferred_programming_language": "Python",
        "learning_style": "visual",
        "difficulty": "intermediate",
        "interests": ["math", "ai"],
    }

    register_response = client.post("/auth/register", json=register_payload)
    assert register_response.status_code == 201
    assert register_response.json()["success"] is True

    login_response = client.post(
        "/auth/login",
        json={"email": register_payload["email"], "password": register_payload["password"]},
    )
    assert login_response.status_code == 200
    body = login_response.json()
    assert body["access_token"]
    assert body["refresh_token"]

    refresh_response = client.post(
        "/auth/refresh",
        json={"refresh_token": body["refresh_token"]},
    )
    assert refresh_response.status_code == 200
    refreshed_body = refresh_response.json()
    assert refreshed_body["access_token"]
    assert refreshed_body["refresh_token"]

    me_response = client.get(
        "/auth/me",
        headers={"Authorization": f"Bearer {refreshed_body['access_token']}"},
    )
    assert me_response.status_code == 200
    assert me_response.json()["email"] == register_payload["email"]

    logout_response = client.post(
        "/auth/logout",
        headers={"Authorization": f"Bearer {refreshed_body['access_token']}"},
        json={"refresh_token": body["refresh_token"]},
    )
    assert logout_response.status_code == 200
