from app.seed_data import build_learning_content, build_problems, build_quizzes, build_topics


def test_dsa_seed_catalog_has_required_foundation_data():
    topics = build_topics()
    problems = build_problems()

    assert len(topics) == 1
    assert topics[0]["slug"] == "arrays"
    assert topics[0]["title"] == "Arrays"

    assert len(build_learning_content()) == len(topics)
    assert len(problems) == 3
    assert {problem["topic_id"] for problem in problems} == {"arrays"}
    assert len({problem["slug"] for problem in problems}) == len(problems)

    assert len(build_quizzes()) == len(topics)


def test_arrays_problems_have_real_solutions():
    problems = build_problems()

    two_sum = next(p for p in problems if p["slug"] == "two-sum")
    max_sub = next(p for p in problems if p["slug"] == "maximum-subarray")
    rain_water = next(p for p in problems if p["slug"] == "trapping-rain-water")

    for problem in (two_sum, max_sub, rain_water):
        assert len(problem["solutions"]) == 4
        for sol in problem["solutions"]:
            assert sol["language"] in ("Python", "Java", "C++", "JavaScript")
            assert "TODO" not in sol["code"]
            assert "pass" not in sol["code"].lower().replace("pass)", "")
            assert "// TODO" not in sol["code"]


def test_two_sum_solution_uses_hash_map():
    problems = build_problems()
    two_sum = next(p for p in problems if p["slug"] == "two-sum")
    python_sol = next(s for s in two_sum["solutions"] if s["language"] == "Python")
    assert "hash" in python_sol["code"].lower() or "seen" in python_sol["code"].lower() or "map" in python_sol["code"].lower()
    assert "complement" in python_sol["code"].lower()


def test_maximum_subarray_solution_uses_kadane():
    problems = build_problems()
    max_sub = next(p for p in problems if p["slug"] == "maximum-subarray")
    python_sol = next(s for s in max_sub["solutions"] if s["language"] == "Python")
    assert "current" in python_sol["code"].lower()
    assert "max" in python_sol["code"].lower()


def test_trapping_rain_water_uses_two_pointers():
    problems = build_problems()
    rain_water = next(p for p in problems if p["slug"] == "trapping-rain-water")
    python_sol = next(s for s in rain_water["solutions"] if s["language"] == "Python")
    assert "left" in python_sol["code"].lower()
    assert "right" in python_sol["code"].lower()