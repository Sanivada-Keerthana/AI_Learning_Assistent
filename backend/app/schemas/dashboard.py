from typing import Any, List

from pydantic import BaseModel, ConfigDict, computed_field


class DailyGoal(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    target: int
    completed: int
    percentage: int


class DashboardResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    continue_learning: List[dict[str, Any]]
    recommended_topics: List[dict[str, Any]]
    recent_activity: List[dict[str, Any]]
    progress: dict[str, Any]
    weak_topics: List[str]
    achievements: List[str]
    learning_streak: int
    daily_goal: DailyGoal | None = None

    @computed_field
    @property
    def overview_cards(self) -> List[dict[str, Any]]:
        cards: list[dict[str, Any]] = []
        progress = self.progress or {}
        if progress.get("daily_streak"):
            cards.append({
                "title": "Active streak",
                "value": progress["daily_streak"],
                "description": "Days in a row",
            })
        quiz_scores = progress.get("quiz_scores", [])
        if quiz_scores:
            cards.append({
                "title": "Problems solved",
                "value": len(quiz_scores),
                "description": "Quiz attempts",
            })
        topics_completed = progress.get("topics_completed", [])
        cards.append({
            "title": "Topics mastered",
            "value": len(topics_completed),
            "description": "Completed",
        })
        cards.append({
            "title": "Next challenge",
            "value": "Two Sum",
            "description": "Apply hash maps",
        })
        return cards
