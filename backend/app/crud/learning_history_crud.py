from datetime import datetime
from bson import ObjectId

from database import learning_history_collection


def create_history(history_data: dict):
    result = learning_history_collection.insert_one(history_data)

    history_data["_id"] = str(result.inserted_id)

    return history_data


def get_by_topic(user_id: str, topic_id: str):

    history = learning_history_collection.find_one({
        "user_id": user_id,
        "topic_id": topic_id
    })

    if history:
        history["_id"] = str(history["_id"])

    return history


def update_progress(history_id: str, progress: int, time_spent: int):

    learning_history_collection.update_one(
        {
            "_id": ObjectId(history_id)
        },
        {
            "$set": {
                "progress": progress,
                "time_spent": time_spent
            }
        }
    )

    history = learning_history_collection.find_one({
        "_id": ObjectId(history_id)
    })

    history["_id"] = str(history["_id"])

    return history


def complete_topic(history_id: str):

    learning_history_collection.update_one(
        {
            "_id": ObjectId(history_id)
        },
        {
            "$set": {
                "progress": 100,
                "action": "completed",
                "completed_at": datetime.utcnow()
            }
        }
    )

    history = learning_history_collection.find_one({
        "_id": ObjectId(history_id)
    })

    history["_id"] = str(history["_id"])

    return history


def get_recent_history(user_id: str):

    histories = learning_history_collection.find(
        {
            "user_id": user_id
        }
    ).sort("started_at", -1)

    result = []

    for history in histories:
        history["_id"] = str(history["_id"])
        result.append(history)

    return result