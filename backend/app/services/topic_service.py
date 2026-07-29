from typing import Any


class TopicService:
    def __init__(self) -> None:
        self._topics = [
            {
                "id": "1",
                "title": "Python Basics",
                "difficulty": "Beginner",
                "estimated_time": "20 min",
                "description": "Learn core Python syntax and basic programming concepts.",
                "icon": "🐍",
                "category": "Programming",
                "tags": ["python", "syntax", "basics"],
            },
            {
                "id": "2",
                "title": "JavaScript Fundamentals",
                "difficulty": "Beginner",
                "estimated_time": "25 min",
                "description": "Get started with variables, functions, and DOM interactions.",
                "icon": "🟨",
                "category": "Programming",
                "tags": ["javascript", "web", "basics"],
            },
            {
                "id": "3",
                "title": "Data Structures",
                "difficulty": "Intermediate",
                "estimated_time": "40 min",
                "description": "Understand arrays, stacks, queues, and linked lists.",
                "icon": "🧠",
                "category": "Computer Science",
                "tags": ["data-structures", "algorithms", "study"],
            },
        ]

    def list_topics(self) -> list[dict[str, Any]]:
        return self._topics

    def get_topic(self, topic_id: str) -> dict[str, Any] | None:
        return next((topic for topic in self._topics if topic["id"] == topic_id), None)

    def search_topics(self, query: str) -> list[dict[str, Any]]:
        query = query.lower()
        return [topic for topic in self._topics if query in topic["title"].lower() or query in topic["description"].lower() or any(query in tag.lower() for tag in topic["tags"])]

    def get_topics_by_category(self, category: str) -> list[dict[str, Any]]:
        return [topic for topic in self._topics if topic["category"].lower() == category.lower()]

    def get_recommended_topics(self) -> list[dict[str, Any]]:
        return self._topics[:2]
