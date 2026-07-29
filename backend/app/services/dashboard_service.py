from typing import Any

from app.database.connection import get_db


class DashboardService:

    @property
    def db(self):
        return get_db()


    async def build_dashboard(
        self,
        user_email: str
    ) -> dict[str, Any]:

        # Get progress
        progress = await self.db.progress.find_one(
            {
                "user_email": user_email
            }
        ) or {}


        # Get notes correctly
        notes = await self.db.notes.find(
            {
                "user_email": user_email
            }
        ).to_list(length=None)


        # Remove MongoDB ObjectId
        for note in notes:
            note.pop("_id", None)



        return {

            "continue_learning": [
                {
                    "title": "Python Basics",
                    "progress": 62
                },
                {
                    "title": "Data Structures",
                    "progress": 48
                },
            ],


            "recommended_topics": [
                {
                    "title": "JavaScript Fundamentals",
                    "category": "Programming"
                },
                {
                    "title": "Algorithms",
                    "category": "Computer Science"
                },
            ],


            "recent_activity": [
                {
                    "type": "quiz",
                    "title": "Quiz completed",
                    "detail": "Scored 80%"
                },
                {
                    "type": "note",
                    "title": "Note updated",
                    "detail": (
                        notes[0]["title"]
                        if notes
                        else "No notes yet"
                    )
                },
            ],


            "progress": {
                "topics_completed": progress.get(
                    "topics_completed",
                    []
                ),

                "quiz_scores": progress.get(
                    "quiz_scores",
                    []
                ),

                "weak_topics": progress.get(
                    "weak_topics",
                    []
                ),

                "strong_topics": progress.get(
                    "strong_topics",
                    []
                ),

                "learning_time_minutes": progress.get(
                    "learning_time_minutes",
                    0
                ),

                "daily_streak": progress.get(
                    "daily_streak",
                    0
                ),

                " achievements": progress.get(
                    "achievements",
                    []
                ),
            },


            "weak_topics": progress.get(
                "weak_topics",
                []
            ),


            "achievements": progress.get(
                "achievements",
                []
            ),


            "learning_streak": progress.get(
                "daily_streak",
                0
            ),
        }