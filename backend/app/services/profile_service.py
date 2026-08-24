from datetime import datetime, timezone
from typing import Any

from app.database.connection import get_db


class ProfileService:
    @property
    def db(self):
        return get_db()

    async def _get_user(self, email: str) -> dict[str, Any] | None:
        return await self.db.users.find_one({"email": email})

    async def _sync_profile(self, email: str, updates: dict[str, Any]) -> None:
        profile_collection = getattr(self.db, "profiles", None)
        if profile_collection is not None:
            await profile_collection.update_one(
                {"user_id": email},
                {"$set": {**updates, "email": email, "updated_at": datetime.now(timezone.utc).isoformat()}},
                upsert=True,
            )

    async def get_profile(self, email: str) -> dict[str, Any] | None:
        profile = await self._get_user(email)
        if profile:
            profile.setdefault("programming_language", profile.get("preferred_programming_language") or profile.get("programming_language"))
            profile.setdefault("avatar", profile.get("avatar_url") or profile.get("avatar"))
            return profile
        profile_collection = getattr(self.db, "profiles", None)
        if profile_collection is not None:
            profile = await profile_collection.find_one({"email": email})
            if profile:
                profile.setdefault("programming_language", profile.get("preferred_programming_language") or profile.get("programming_language"))
                profile.setdefault("avatar", profile.get("avatar_url") or profile.get("avatar"))
                return profile
        return None

    async def update_profile(self, email: str, updates: dict[str, Any]) -> dict[str, Any] | None:
        cleaned_updates = {key: value for key, value in updates.items() if value is not None}
        if not cleaned_updates:
            return await self.get_profile(email)
        if "preferred_programming_language" in cleaned_updates and "programming_language" not in cleaned_updates:
            cleaned_updates["programming_language"] = cleaned_updates["preferred_programming_language"]
        if "programming_language" in cleaned_updates and "preferred_programming_language" not in cleaned_updates:
            cleaned_updates["preferred_programming_language"] = cleaned_updates["programming_language"]
        if "avatar" in cleaned_updates and "avatar_url" not in cleaned_updates:
            cleaned_updates["avatar_url"] = cleaned_updates["avatar"]
        existing = await self._get_user(email)
        if existing:
            await self.db.users.update_one({"email": email}, {"$set": cleaned_updates})
        else:
            await self.db.users.insert_one({"email": email, **cleaned_updates})
        await self._sync_profile(email, cleaned_updates)
        return await self.get_profile(email)

    async def update_preferences(self, email: str, updates: dict[str, Any]) -> dict[str, Any] | None:
        return await self.update_profile(email, updates)

    async def update_learning_style(self, email: str, learning_style: str) -> dict[str, Any] | None:
        return await self.update_profile(email, {"learning_style": learning_style})

    async def update_programming_language(self, email: str, preferred_programming_language: str) -> dict[str, Any] | None:
        return await self.update_profile(email, {"preferred_programming_language": preferred_programming_language, "programming_language": preferred_programming_language})

    async def update_interests(self, email: str, interests: list[str]) -> dict[str, Any] | None:
        return await self.update_profile(email, {"interests": interests})

    async def upload_avatar(self, email: str) -> str:
        avatar_url = f"https://example.com/avatars/{email}.png"
        await self.db.users.update_one({"email": email}, {"$set": {"avatar_url": avatar_url, "avatar": avatar_url}})
        await self._sync_profile(email, {"avatar_url": avatar_url, "avatar": avatar_url})
        return avatar_url
