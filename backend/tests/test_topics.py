from fastapi.testclient import TestClient

from app.main import app


def test_topic_endpoints():
    client = TestClient(app)

    topics_response = client.get("/topics")
    assert topics_response.status_code == 200
    topics = topics_response.json()
    assert isinstance(topics, list)
    assert topics[0]["title"]

    topic_response = client.get("/topics/arrays")
    assert topic_response.status_code == 200
    assert topic_response.json()["id"] == "arrays"

    content_response = client.get("/topics/arrays/content")
    assert content_response.status_code == 200
    assert content_response.json()["definition"]
    assert content_response.json()["examples"]

    search_response = client.get("/topics/search", params={"q": "python"})
    assert search_response.status_code == 200
    assert search_response.json()

    category_response = client.get("/topics/category", params={"category": "Fundamentals"})
    assert category_response.status_code == 200
    assert category_response.json()

    recommended_response = client.get("/topics/recommended")
    assert recommended_response.status_code == 200
    assert recommended_response.json()
