from app.database.connection import get_db
from bson import ObjectId


async def create_user(user_data: dict):
    db = get_db()

    result = await db.users.insert_one(user_data)

    return str(result.inserted_id)



async def get_user_by_email(email: str):
    db = get_db()

    user = await db.users.find_one(
        {
            "email": email
        }
    )

    return user



async def get_user_by_id(user_id: str):
    db = get_db()

    user = await db.users.find_one(
        {
            "_id": ObjectId(user_id)
        }
    )

    return user



async def update_user(user_id: str, data: dict):
    db = get_db()

    result = await db.users.update_one(
        {
            "_id": ObjectId(user_id)
        },
        {
            "$set": data
        }
    )

    return result.modified_count



async def delete_user(user_id: str):
    db = get_db()

    result = await db.users.delete_one(
        {
            "_id": ObjectId(user_id)
        }
    )

    return result.deleted_count