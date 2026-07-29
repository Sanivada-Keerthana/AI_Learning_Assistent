from fastapi.testclient import TestClient

from app.main import app


class FakeCollection:
    def __init__(self):
        self.items = []

    async def find_one(self, query):
        for item in self.items:
            if item.get("user_email") == query.get("user_email"):
                return item
        return None

    async def find(self, query=None):
        query = query or {}
        items = [item for item in self.items if item.get("user_email") == query.get("user_email")]
        return items

    async def insert_one(self, document):
        self.items.append(document)
        return type("Result", (), {"inserted_id": len(self.items)})()

    async def update_one(self, query, update):
        for item in self.items:
            if item.get("user_email") == query.get("user_email"):
                item.update(update.get("$set", {}))
                return type("Result", (), {"modified_count": 1})()
        return type("Result", (), {"modified_count": 0})()

    async def delete_one(self, query):
        self.items = [item for item in self.items if item.get("_id") != query.get("_id")]
        return type("Result", (), {"deleted_count": 1})()


class FakeDatabase:
    def __init__(self):
        self.progress = FakeCollection()
        self.notes = FakeCollection()
        self.users = FakeCollection()


def _build_client(monkeypatch):
    fake_db = FakeDatabase()
    fake_db.users.items.append({"email": "ada@example.com", "name": "Ada"})

    async def _noop():
        return None

    monkeypatch.setattr("app.services.progress_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.services.notes_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.services.dashboard_service.get_db", lambda: fake_db)
    monkeypatch.setattr("app.main.connect_db", _noop)
    monkeypatch.setattr("app.main.close_db", _noop)

    async def fake_get_current_user(request):
        return fake_db.users.items[0]

    monkeypatch.setattr("app.routers.progress.get_current_user", fake_get_current_user)
    monkeypatch.setattr("app.routers.notes.get_current_user", fake_get_current_user)
    monkeypatch.setattr("app.routers.dashboard.get_current_user", fake_get_current_user)
    return TestClient(app)


def test_progress_notes_and_dashboard(monkeypatch):
    client = _build_client(monkeypatch)

    progress_response = client.get("/progress")
    assert progress_response.status_code == 200
    assert progress_response.json()["topics_completed"] == []

    progress_update_response = client.patch(
        "/progress",
        json={"topics_completed": ["topic-1"], "learning_time_minutes": 25, "daily_streak": 3},
    )
    assert progress_update_response.status_code == 200

    note_response = client.post(
        "/notes",
        json={"title": "My Notes", "content": "# Hello\n\nMarkdown note", "topic_id": "topic-1"},
    )
    assert note_response.status_code == 200
    note_id = note_response.json()["id"]

    notes_list_response = client.get("/notes")
    assert notes_list_response.status_code == 200
    assert len(notes_list_response.json()) == 1

    update_note_response = client.put(
        f"/notes/{note_id}",
        json={"content": "Updated markdown"},
    )
    assert update_note_response.status_code == 200
    assert update_note_response.json()["content"] == "Updated markdown"

    dashboard_response = client.get("/dashboard")
    assert dashboard_response.status_code == 200
    assert dashboard_response.json()["progress"]["topics_completed"] == ["topic-1"]
    assert dashboard_response.json()["recent_activity"]

    delete_response = client.delete(f"/notes/{note_id}")
    assert delete_response.status_code == 200
