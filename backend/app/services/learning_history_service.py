from datetime import datetime, timezone

from app.database.connection import get_db


async def start_learning(user_id: str, topic_id: str):
    collection = get_db().learning_history
    existing = await collection.find_one({"user_id": user_id, "topic_id": topic_id, "completed_at": None})

    if existing:
        existing["id"] = str(existing.pop("_id"))
        return existing

    history = {
        "user_id": user_id,
        "topic_id": topic_id,
        "action": "opened",
        "started_at": datetime.now(timezone.utc).isoformat(),
        "completed_at": None,
        "time_spent": 0,
        "progress": 0
    }

    result = await collection.insert_one(history)
    history["id"] = str(result.inserted_id)
    return history


async def update_learning(
    user_id: str,
    history_id: str,
    progress: int,
    time_spent: int
):

    from bson import ObjectId
    if not ObjectId.is_valid(history_id):
        return None
    collection = get_db().learning_history
    await collection.update_one({"_id": ObjectId(history_id), "user_id": user_id}, {"$set": {"progress": progress, "time_spent": time_spent}})
    history = await collection.find_one({"_id": ObjectId(history_id), "user_id": user_id})
    if history:
        history["id"] = str(history.pop("_id"))
    return history


async def finish_learning(user_id: str, history_id: str):
    from bson import ObjectId
    if not ObjectId.is_valid(history_id):
        return None
    collection = get_db().learning_history
    await collection.update_one(
        {"_id": ObjectId(history_id), "user_id": user_id},
        {"$set": {"progress": 100, "action": "completed", "completed_at": datetime.now(timezone.utc).isoformat()}},
    )
    history = await collection.find_one({"_id": ObjectId(history_id), "user_id": user_id})
    if history:
        history["id"] = str(history.pop("_id"))
    return history


async def get_learning_history(user_id: str):
    records = await get_db().learning_history.find({"user_id": user_id}).sort("started_at", -1).to_list(length=100)
    for record in records:
        record["id"] = str(record.pop("_id"))
    return records
