from app.services.content_repository import ContentRepository


class TopicService:
    def __init__(self) -> None:
        self.repository = ContentRepository()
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

    async def list_topics(self):
        return await self.repository.list_topics()

    async def get_topic(self, topic_id: str):
        return await self.repository.find_topic(topic_id)

    async def search_topics(self, query: str):
        return await self.repository.search_topics(query)

    async def get_topics_by_category(self, category: str):
        return await self.repository.list_topics_by_category(category)

    async def get_recommended_topics(self):
        return (await self.repository.list_topics())[:2]
