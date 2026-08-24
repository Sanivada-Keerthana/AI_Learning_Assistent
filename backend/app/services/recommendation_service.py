from app.database.connection import get_db


async def _resolve_topic_id(raw_id: str | None) -> str | None:
    if not raw_id:
        return None
    try:
        from bson import ObjectId
        if ObjectId.is_valid(raw_id):
            return raw_id
    except Exception:
        pass
    topic = await get_db().topics.find_one({"$or": [{"id": raw_id}, {"slug": raw_id}]})
    return str(topic.get("_id")) if topic else raw_id


async def generate_recommendation(user_id: str) -> dict:
    latest = await get_db().quiz_attempts.find_one({"user_id": user_id}, sort=[("completed_at", -1)])
    profile = await get_db().profiles.find_one({"user_id": user_id}) if hasattr(get_db(), "profiles") else None
    if not latest:
        first_topic = await get_db().topics.find_one({}, sort=[("order", 1)])
        topic_id = str(first_topic.get("_id")) if first_topic else None
        return {"recommendations": [{"type": "topic", "title": first_topic.get("title", "Arrays") if first_topic else "Arrays", "description": "Start with DSA foundations.", "action": "Start", "topic_id": topic_id}]}
    accuracy = latest.get("percentage", 0)
    topic_id = await _resolve_topic_id(latest.get("topic_id"))
    if accuracy < 60:
        return {"recommendations": [{"type": "revision", "title": "Revision", "description": "Review fundamentals before progressing.", "action": "Revise", "topic_id": topic_id}]}
    if accuracy <= 80:
        return {"recommendations": [{"type": "practice", "title": "Practice Problems", "description": "Strengthen this topic with more practice.", "action": "Practice", "topic_id": topic_id}]}
    next_topic = await get_db().topics.find_one({"order": {"$gt": latest.get("topic_order", 0)}}, sort=[("order", 1)])
    topic_id = str(next_topic.get("_id")) if next_topic else topic_id
    return {"recommendations": [{"type": "topic", "title": next_topic.get("title", "Next DSA Topic") if next_topic else "Next DSA Topic", "description": "You are ready for the next topic.", "action": "Start", "topic_id": topic_id}]}
