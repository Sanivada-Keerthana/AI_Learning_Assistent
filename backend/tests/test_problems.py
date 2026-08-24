from fastapi.testclient import TestClient

from app.main import app


def test_problem_endpoints():
    client = TestClient(app)

    problems_response = client.get("/problems")
    assert problems_response.status_code == 200
    assert problems_response.json()[0]["title"]

    problem_response = client.get("/problems/two-sum")
    assert problem_response.status_code == 200
    assert problem_response.json()["id"] == "two-sum"

    search_response = client.get("/problems/search", params={"q": "sum"})
    assert search_response.status_code == 200
    assert search_response.json()

    filter_response = client.get("/problems/filter", params={"difficulty": "easy", "category": "arrays"})
    assert filter_response.status_code == 200
    assert filter_response.json()
