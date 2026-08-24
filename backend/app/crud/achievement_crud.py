from datetime import datetime

from app.database.connection import get_db


def _collection():
    return get_db().achievements


async def get_user_achievement(user_id: str, achievement_id: str):
    return await _collection().find_one({"user_id": user_id, "achievement_id": achievement_id})


async def create_achievement(user_id: str, achievement_id: str, title: str, description: str):
    existing = await get_user_achievement(user_id, achievement_id)
    if existing:
        existing["id"] = str(existing.pop("_id")) if "_id" in existing else existing.get("id")
        return existing

    achievement = {
        "user_id": user_id,
        "achievement_id": achievement_id,
        "title": title,
        "description": description,
        "earned": True,
        "earned_at": datetime.utcnow(),
    }

    result = await _collection().insert_one(achievement)
    achievement["id"] = str(result.inserted_id)
    return achievement


async def get_user_achievements(user_id: str):
    achievements = await _collection().find({"user_id": user_id}).sort("earned_at", -1).to_list(length=100)
    result = []
    for achievement in achievements:
        achievement["id"] = str(achievement.pop("_id")) if "_id" in achievement else achievement.get("id")
        result.append(achievement)
    return result
