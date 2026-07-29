from datetime import datetime, timezone
from typing import Any

from app.database.connection import get_db


class ProgressService:
    @property
    def db(self):
        return get_db()

    async def get_progress(self, user_email: str) -> dict[str, Any]:
        progress = await self.db.progress.find_one(
            {"user_email": user_email}
        )

        if progress:
            progress["id"] = str(progress["_id"])
            progress.pop("_id", None)
            return progress

        # Return default progress if no record exists
        return {
            "id": "",
            "user_email": user_email,
            "topics_completed": [],
            "quiz_scores": [],
            "weak_topics": [],
            "strong_topics": [],
            "learning_time_minutes": 0,
            "daily_streak": 0,
            "achievements": [],
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }

    async def update_progress(
        self,
        user_email: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:

        existing = await self.db.progress.find_one(
            {"user_email": user_email}
        )

        if existing:
            payload["updated_at"] = datetime.now(timezone.utc).isoformat()

            await self.db.progress.update_one(
                {"user_email": user_email},
                {"$set": payload},
            )

            updated = await self.db.progress.find_one(
                {"user_email": user_email}
            )

            updated["id"] = str(updated["_id"])
            updated.pop("_id", None)

            return updated

        new_progress = {
            "user_email": user_email,
            "topics_completed": payload.get("topics_completed", []),
            "quiz_scores": payload.get("quiz_scores", []),
            "weak_topics": payload.get("weak_topics", []),
            "strong_topics": payload.get("strong_topics", []),
            "learning_time_minutes": payload.get("learning_time_minutes", 0),
            "daily_streak": payload.get("daily_streak", 0),
            "achievements": payload.get("achievements", []),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }

        result = await self.db.progress.insert_one(new_progress)

        new_progress["id"] = str(result.inserted_id)

        return new_progress