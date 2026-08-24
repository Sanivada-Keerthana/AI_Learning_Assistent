import inspect
from datetime import datetime, timezone
from typing import Any

from app.database.connection import get_db


class NotesService:
    @property
    def db(self):
        return get_db()

    async def list_notes(
        self,
        user_email: str,
    ) -> list[dict[str, Any]]:

        cursor = self.db.notes.find({"user_email": user_email})
        if inspect.isawaitable(cursor):
            cursor = await cursor
        if hasattr(cursor, "to_list"):
            notes = await cursor.to_list(length=None)
        else:
            notes = cursor
            if hasattr(notes, "__aiter__"):
                notes = [item async for item in notes]
            else:
                notes = list(notes)

        for note in notes:
            note.pop("_id", None)

        return notes

    async def create_note(
        self,
        user_email: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:

        note = {
            "id": f"note-{datetime.now(timezone.utc).timestamp()}",
            "user_email": user_email,
            "title": payload.get("title", "Untitled"),
            "content": payload.get("content", ""),
            "topic_id": payload.get("topic_id"),
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }

        await self.db.notes.insert_one(note)

        return note

    async def update_note(
        self,
        user_email: str,
        note_id: str,
        payload: dict[str, Any],
    ) -> dict[str, Any] | None:

        print("=" * 60)
        print("UPDATE NOTE")
        print("USER EMAIL:", user_email)
        print("NOTE ID:", note_id)

        existing = await self.db.notes.find_one(
            {
                "id": note_id,
                "user_email": user_email,
            }
        )

        print("FOUND NOTE:", existing)

        if not existing:
            print("Searching all notes for this user...")

            cursor = self.db.notes.find({"user_email": user_email})
            if inspect.isawaitable(cursor):
                cursor = await cursor
            if hasattr(cursor, "to_list"):
                notes = await cursor.to_list(length=None)
            else:
                notes = cursor
                if hasattr(notes, "__aiter__"):
                    notes = [item async for item in notes]
                else:
                    notes = list(notes)

            print(notes)

            return None

        payload["updated_at"] = datetime.now(
            timezone.utc
        ).isoformat()

        await self.db.notes.update_one(
            {
                "id": note_id,
                "user_email": user_email,
            },
            {
                "$set": payload,
            },
        )

        updated = await self.db.notes.find_one(
            {
                "id": note_id,
                "user_email": user_email,
            }
        )

        updated.pop("_id", None)

        print("UPDATED NOTE:", updated)

        return updated

    async def delete_note(
        self,
        user_email: str,
        note_id: str,
    ) -> bool:

        result = await self.db.notes.delete_one(
            {
                "id": note_id,
                "user_email": user_email,
            }
        )

        return result.deleted_count > 0

    async def download_note(
        self,
        user_email: str,
        note_id: str,
    ) -> dict[str, Any] | None:

        note = await self.db.notes.find_one(
            {
                "id": note_id,
                "user_email": user_email,
            }
        )

        if note:
            note.pop("_id", None)

        return note