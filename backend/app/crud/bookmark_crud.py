from datetime import datetime

from bson import ObjectId

from app.database.connection import get_db


def _collection():
    return get_db().bookmarks


async def add_bookmark(
    user_id: str,
    item_type: str,
    item_id: str
):
    collection = _collection()
    existing = await collection.find_one({
        "user_id": user_id,
        "item_type": item_type,
        "item_id": item_id
    })

    # Don't create duplicate bookmarks
    if existing:
        existing["_id"] = str(existing["_id"])
        return existing

    bookmark = {
        "user_id": user_id,
        "item_type": item_type,
        "item_id": item_id,
        "created_at": datetime.utcnow()
    }

    result = await collection.insert_one(bookmark)

    bookmark["_id"] = str(result.inserted_id)

    return bookmark


async def remove_bookmark(
    bookmark_id: str,
    user_id: str
):
    result = await _collection().delete_one({
        "_id": ObjectId(bookmark_id),
        "user_id": user_id
    })

    return result.deleted_count > 0


async def get_bookmarks(user_id: str):
    bookmarks = await _collection().find({
        "user_id": user_id
    }).sort("created_at", -1).to_list(length=100)

    result = []

    for bookmark in bookmarks:
        bookmark["_id"] = str(bookmark["_id"])
        result.append(bookmark)

    return result
