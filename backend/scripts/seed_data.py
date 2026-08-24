import asyncio

from app.database.connection import close_db, connect_db, get_db
from app.seed_data import build_learning_content, build_problems, build_quizzes, build_topics


async def seed_data() -> None:
    await connect_db()
    database = get_db()
    try:
        for collection, documents, key in (
            (database.topics, build_topics(), "slug"),
            (database.learning_content, build_learning_content(), "topic_id"),
            (database.problems, build_problems(), "slug"),
            (database.quizzes, build_quizzes(), "topic_id"),
        ):
            for document in documents:
                await collection.update_one({key: document[key]}, {"$set": document}, upsert=True)
        print(f"Seeded {len(build_topics())} topics, {len(build_learning_content())} learning-content documents, {len(build_problems())} problems, and {len(build_quizzes())} quizzes.")
    finally:
        await close_db()


if __name__ == "__main__":
    asyncio.run(seed_data())
