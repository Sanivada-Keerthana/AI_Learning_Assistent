from datetime import datetime, timezone
from typing import Any

from app.auth.security import hash_password
from app.database.connection import get_db


class UserService:
    @property
    def db(self):
        return get_db()

    async def create_user(self, payload: dict[str, Any]) -> dict[str, Any] | None:
        user_document = {
            "name": payload.get("name"),
            "email": str(payload.get("email")),
            "hashed_password": hash_password(payload.get("password", "")),
            "preferred_language": payload.get("preferred_language"),
            "preferred_programming_language": payload.get("preferred_programming_language"),
            "learning_style": payload.get("learning_style"),
            "difficulty": payload.get("difficulty"),
            "interests": payload.get("interests", []),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        result = await self.db.users.insert_one(user_document)
        return {"id": str(result.inserted_id), **user_document}

    async def get_by_email(self, email: str) -> dict[str, Any] | None:
        return await self.db.users.find_one({"email": email})
