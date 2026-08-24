from datetime import datetime, timedelta, timezone

from app.database.connection import get_db
from app.crud.achievement_crud import create_achievement, get_user_achievement, get_user_achievements


ACHIEVEMENTS = {
    "first_topic": {"title": "First Topic", "description": "Complete your first topic."},
    "first_quiz": {"title": "First Quiz", "description": "Complete your first quiz."},
    "seven_day_streak": {"title": "7-Day Streak", "description": "Maintain a 7-day learning streak."},
    "hundred_problems": {"title": "100 Problems", "description": "Solve 100 problems."},
    "perfect_score": {"title": "Perfect Score", "description": "Score 100% on a quiz."},
}


def _db():
    return get_db()


async def unlock_achievement(user_id: str, achievement_id: str):
    achievement = ACHIEVEMENTS.get(achievement_id)
    if not achievement:
        return None
    existing = await get_user_achievement(user_id, achievement_id)
    if existing:
        return existing
    return await create_achievement(user_id=user_id, achievement_id=achievement_id, title=achievement["title"], description=achievement["description"])


async def check_first_topic(user_id: str):
    completed_topics = await _db().learning_history.count_documents({"user_id": user_id, "completed_at": {"$ne": None}})
    if completed_topics >= 1:
        return await unlock_achievement(user_id, "first_topic")
    return None


async def check_first_quiz(user_id: str):
    attempts = await _db().quiz_attempts.count_documents({"user_id": user_id})
    if attempts >= 1:
        return await unlock_achievement(user_id, "first_quiz")
    return None


async def check_perfect_score(user_id: str, score: float):
    if score >= 100:
        return await unlock_achievement(user_id, "perfect_score")
    return None


async def check_hundred_problems(user_id: str):
    solved = await _db().problem_attempts.count_documents({"user_id": user_id, "status": "solved"}) if hasattr(_db(), "problem_attempts") else 0
    if solved >= 100:
        return await unlock_achievement(user_id, "hundred_problems")
    return None


def calculate_streak(user_id: str):
    records = _db().learning_history.find({"user_id": user_id}, {"started_at": 1})
    dates = set()
    for record in records:
        started_at = record.get("started_at")
        if not started_at:
            continue
        if isinstance(started_at, datetime):
            dates.add(started_at.date())
        elif isinstance(started_at, str):
            try:
                dates.add(datetime.fromisoformat(started_at.replace("Z", "+00:00")).date())
            except ValueError:
                continue
    if not dates:
        return 0
    today = datetime.now(timezone.utc).date()
    streak = 0
    current_day = today
    while current_day in dates:
        streak += 1
        current_day -= timedelta(days=1)
    return streak


async def check_seven_day_streak(user_id: str):
    streak = calculate_streak(user_id)
    if streak >= 7:
        return await unlock_achievement(user_id, "seven_day_streak")
    return None


async def check_all_achievements(user_id: str):
    unlocked = []
    for checker in (check_first_topic, check_first_quiz, check_seven_day_streak, check_hundred_problems):
        achievement = await checker(user_id)
        if achievement:
            unlocked.append(achievement)
    return unlocked


async def check_quiz_achievements(user_id: str, score: float):
    unlocked = []
    for checker in (check_first_quiz, lambda uid: check_perfect_score(uid, score), check_seven_day_streak):
        achievement = await checker(user_id)
        if achievement:
            unlocked.append(achievement)
    return unlocked


async def get_achievements(user_id: str):
    return await get_user_achievements(user_id)
