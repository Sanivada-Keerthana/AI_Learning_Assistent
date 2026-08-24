from motor.motor_asyncio import AsyncIOMotorClient

from app.config.settings import get_settings

settings = get_settings()

client = None
db = None


async def connect_db():
    global client, db

    client = AsyncIOMotorClient(settings.mongo_uri)

    db = client[settings.mongo_db]

    await _create_indexes(db)

    print("MongoDB connected")


async def close_db():
    global client

    if client:
        client.close()

    print("MongoDB disconnected")


def get_db():
    if db is None:
        raise RuntimeError("Database is not initialized. Start the application before accessing MongoDB.")
    return db


async def _create_indexes(database):
    """Create the small, query-driven index set used by the application."""
    await database.topics.create_index("slug", unique=True)
    await database.topics.create_index("category")
    await database.learning_content.create_index("topic_id", unique=True)
    await database.problems.create_index("slug", unique=True)
    await database.problems.create_index("topic_id")
    await database.problems.create_index("difficulty")
    await database.quizzes.create_index("topic_id", unique=True)
    await database.quiz_attempts.create_index([("user_id", 1), ("completed_at", -1)])
    await database.quiz_attempts.create_index("topic_id")
    await database.learning_history.create_index([("user_id", 1), ("started_at", -1)])
    await database.bookmarks.create_index("user_id")
    await database.progress.create_index("user_id", unique=True)
    await database.profiles.create_index("user_id", unique=True)
    await database.recommendations.create_index("user_id")
    await database.notes.create_index("user_id")
    await database.achievements.create_index("user_id")
    await database.teachback_attempts.create_index([("user_id", 1), ("created_at", -1)])
    await database.personalized_learning_content.create_index("user_id")
    await database.personalized_learning_content.create_index("content_type")
    await database.personalized_learning_content.create_index("profile_signature")
    await database.personalized_learning_content.create_index(
        [("user_id", 1), ("content_type", 1), ("profile_signature", 1)],
        unique=True,
    )
