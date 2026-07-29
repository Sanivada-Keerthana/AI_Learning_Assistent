from motor.motor_asyncio import AsyncIOMotorClient

from app.config.settings import get_settings

settings = get_settings()

client = None
db = None


async def connect_db():
    global client, db

    client = AsyncIOMotorClient(settings.mongo_uri)

    db = client[settings.mongo_db]

    print("MongoDB connected")


async def close_db():
    global client

    if client:
        client.close()

    print("MongoDB disconnected")


def get_db():
    return db