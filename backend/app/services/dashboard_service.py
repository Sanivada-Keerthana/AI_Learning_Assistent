from app.database.connection import get_db


class DashboardService:
    @property
    def db(self):
        return get_db()

    async def _get_progress(self, user_email: str) -> dict:
        progress = await self.db.progress.find_one({"user_email": user_email})
        if not progress:
            return {
                "user_email": user_email,
                "topics_completed": [],
                "quiz_scores": [],
                "weak_topics": [],
                "strong_topics": [],
                "learning_time_minutes": 0,
                "daily_streak": 0,
                "achievements": [],
                "daily_goal": 30,
            }
        progress = dict(progress)
        progress.pop("_id", None)
        return progress

    async def build_dashboard(self, user_email: str) -> dict:
        progress = await self._get_progress(user_email)
        history_collection = getattr(self.db, "learning_history", None)
        quiz_attempts_collection = getattr(self.db, "quiz_attempts", None)
        achievements_collection = getattr(self.db, "achievements", None)
        topics_collection = getattr(self.db, "topics", None)

        history = []
        if history_collection is not None:
            history = await history_collection.find({"user_id": user_email}).sort("started_at", -1).to_list(length=10)
        quiz_attempts = []
        if quiz_attempts_collection is not None:
            quiz_attempts = await quiz_attempts_collection.find({"user_id": user_email}).sort("completed_at", -1).to_list(length=20)
        achievements = []
        if achievements_collection is not None:
            achievements = await achievements_collection.find({"user_id": user_email}).sort("earned_at", -1).to_list(length=20)

        recent_activity = []
        for recorded in history:
            recent_activity.append({
                "type": recorded.get("action", "opened"),
                "topic_id": recorded.get("topic_id"),
                "progress": recorded.get("progress", 0),
                "started_at": recorded.get("started_at"),
            })

        if not recent_activity and progress.get("topics_completed"):
            recent_activity.append({"type": "topic_progress", "topic_id": progress["topics_completed"][-1]})

        weak_topics = []
        topic_scores = {}
        for attempt in quiz_attempts:
            topic_id = attempt.get("topic_id")
            if not topic_id:
                continue
            topic_scores.setdefault(topic_id, []).append(attempt.get("percentage", 0))
        for topic_id, scores in topic_scores.items():
            avg = sum(scores) / len(scores) if scores else 0
            if avg < 60:
                weak_topics.append({"topic_id": topic_id, "accuracy": round(avg, 2)})

        continue_learning = []
        learning_history_collection = getattr(self.db, "learning_history", None)
        if learning_history_collection is not None:
            active = await learning_history_collection.find_one({"user_id": user_email, "completed_at": None})
            if active:
                continue_learning.append({
                    "title": active.get("topic_id", "Continue learning"),
                    "summary": f"{active.get('progress', 0)}% completed",
                    "topic_id": active.get("topic_id"),
                    "progress": active.get("progress", 0),
                })

        recommended_topics = []
        if topics_collection is not None:
            for topic in await topics_collection.find({}).sort("order", 1).to_list(length=3):
                recommended_topics.append({
                    "topic_id": str(topic.get("_id")),
                    "title": topic.get("title"),
                    "description": topic.get("description"),
                    "difficulty": topic.get("difficulty"),
                })

        return {
            "continue_learning": continue_learning,
            "recommended_topics": recommended_topics,
            "recent_activity": recent_activity,
            "progress": progress,
            "weak_topics": weak_topics,
            "achievements": [achievement.get("title") for achievement in achievements if achievement.get("title")],
            "learning_streak": progress.get("daily_streak", 0),
            "daily_goal": {
                "target": progress.get("daily_goal", 30),
                "completed": progress.get("learning_time_minutes", 0),
                "percentage": min(100, round((progress.get("learning_time_minutes", 0) / max(progress.get("daily_goal", 30), 1)) * 100)) if progress.get("daily_goal", 30) else 0,
            },
        }
