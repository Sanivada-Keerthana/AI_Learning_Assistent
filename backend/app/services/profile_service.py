from datetime import datetime, timezone
from typing import Any

from app.database.connection import get_db


class ProfileService:
    @property
    def db(self):
        return get_db()

    async def get_profile(self, email: str) -> dict[str, Any] | None:
        return await self.db.users.find_one({"email": email})

    async def update_profile(self, email: str, updates: dict[str, Any]) -> dict[str, Any] | None:
        cleaned_updates = {key: value for key, value in updates.items() if value is not None}
        if not cleaned_updates:
            return await self.get_profile(email)

        await self.db.users.update_one({"email": email}, {"$set": cleaned_updates})
        return await self.get_profile(email)

    async def update_preferences(self, email: str, updates: dict[str, Any]) -> dict[str, Any] | None:
        return await self.update_profile(email, updates)

    async def update_learning_style(self, email: str, learning_style: str) -> dict[str, Any] | None:
        return await self.update_profile(email, {"learning_style": learning_style})

    async def update_programming_language(self, email: str, preferred_programming_language: str) -> dict[str, Any] | None:
        return await self.update_profile(email, {"preferred_programming_language": preferred_programming_language})

    async def update_interests(self, email: str, interests: list[str]) -> dict[str, Any] | None:
        return await self.update_profile(email, {"interests": interests})

    async def upload_avatar(self, email: str) -> str:
        avatar_url = f"https://example.com/avatars/{email}.png"
        await self.db.users.update_one({"email": email}, {"$set": {"avatar_url": avatar_url}})
        return avatar_url
