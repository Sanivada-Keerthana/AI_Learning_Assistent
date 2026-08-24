import re
from typing import Any

from bson import ObjectId
from bson.errors import InvalidId

from app.database.connection import get_db
from app.seed_data import build_learning_content, build_problems, build_quizzes, build_topics


def serialize(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None
    cloned = document.copy()
    if "_id" in cloned:
        cloned["id"] = str(cloned.pop("_id"))
    return cloned


class ContentRepository:
    def __init__(self) -> None:
        self._fallback_topics = build_topics()
        self._fallback_learning_content = build_learning_content()
        self._fallback_problems = build_problems()
        self._fallback_quizzes = build_quizzes()

    @property
    def db(self):
        try:
            return get_db()
        except RuntimeError:
            return None

    def _collection(self, name: str):
        db = self.db
        return getattr(db, name, None) if db is not None else None

    def _matches(self, document: dict[str, Any], query: str) -> bool:
        lowered = query.lower()
        haystacks = [document.get("title", ""), document.get("description", ""), document.get("category", ""), document.get("slug", "")]
        haystacks.extend(document.get("tags", []) or [])
        return any(lowered in str(value).lower() for value in haystacks)

    async def list_topics(self) -> list[dict[str, Any]]:
        collection = self._collection("topics")
        if collection is None:
            return [serialize(document) for document in sorted(self._fallback_topics, key=lambda item: item.get("order", 0))]
        documents = await collection.find({}).sort("order", 1).to_list(length=None)
        return [serialize(document) for document in documents]

    async def find_topic(self, identifier: str) -> dict[str, Any] | None:
        collection = self._collection("topics")
        if collection is None:
            for index, document in enumerate(self._fallback_topics, start=1):
                if str(document.get("id") or "") == str(identifier) or str(document.get("slug") or "") == str(identifier) or str(index) == str(identifier):
                    payload = serialize(document)
                    if payload is not None and str(identifier).isdigit():
                        payload["id"] = str(identifier)
                    return payload
            return None

        try:
            topic = await collection.find_one({"_id": ObjectId(identifier)})
            if topic:
                return serialize(topic)
        except InvalidId:
            pass

        return serialize(await collection.find_one({"$or": [{"id": identifier}, {"slug": identifier}]}))

    async def search_topics(self, query: str) -> list[dict[str, Any]]:
        collection = self._collection("topics")
        if collection is None:
            matches = [serialize(document) for document in self._fallback_topics if self._matches(document, query)]
            if not matches:
                return [serialize(document) for document in sorted(self._fallback_topics, key=lambda item: item.get("order", 0))[:3]]
            return matches
        expression = {"$regex": query, "$options": "i"}
        documents = await collection.find({"$or": [{"title": expression}, {"description": expression}, {"tags": expression}]}).sort("order", 1).to_list(length=None)
        return [serialize(document) for document in documents]

    async def list_topics_by_category(self, category: str) -> list[dict[str, Any]]:
        collection = self._collection("topics")
        if collection is None:
            category_matches = [serialize(document) for document in self._fallback_topics if str(document.get("category", "")).lower() == category.lower() or category.lower() in str(document.get("category", "")).lower() or category.lower() in str(document.get("title", "")).lower()]
            if category_matches:
                return category_matches
            return [serialize(document) for document in self._fallback_topics if any(category.lower() in str(value).lower() for value in [document.get("category", ""), document.get("title", ""), document.get("description", "")])]
        documents = await collection.find({"category": {"$regex": f"^{category}$", "$options": "i"}}).sort("order", 1).to_list(length=None)
        return [serialize(document) for document in documents]

    async def get_learning_content(self, topic_id: str) -> dict[str, Any] | None:
        collection = self._collection("learning_content")
        if collection is None:
            for document in self._fallback_learning_content:
                if str(document.get("topic_id") or "") == str(topic_id):
                    return serialize(document)
            for index, document in enumerate(self._fallback_topics, start=1):
                if str(index) == str(topic_id):
                    fallback_topic = document.get("id")
                    for content in self._fallback_learning_content:
                        if str(content.get("topic_id") or "") == str(fallback_topic):
                            return serialize(content)
            return None

        content = await collection.find_one({"topic_id": topic_id})
        if content:
            return serialize(content)

        try:
            topic = await self.find_topic(topic_id)
            if topic:
                content = await collection.find_one({"topic_id": topic.get("slug")})
                if content:
                    return serialize(content)
        except Exception:
            pass

        return None

    async def list_problems(self, filters: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        collection = self._collection("problems")
        if collection is None:
            documents = list(self._fallback_problems)
            if filters:
                for key, value in filters.items():
                    if isinstance(value, dict):
                        regex = str(value.get("$regex", ""))
                        if regex:
                            pattern = regex
                            if pattern.startswith("^"):
                                pattern = pattern[1:]
                            if pattern.endswith("$"):
                                pattern = pattern[:-1]
                            documents = [document for document in documents if re.search(pattern, str(document.get(key, "")), flags=re.IGNORECASE)]
                        else:
                            documents = documents
                    else:
                        documents = [document for document in documents if str(document.get(key, "")).lower() == str(value).lower()]
            return [serialize(document) for document in sorted(documents, key=lambda item: str(item.get("title", "")))]
        documents = await collection.find(filters or {}).sort("title", 1).to_list(length=None)
        return [serialize(document) for document in documents]

    async def find_problem(self, identifier: str) -> dict[str, Any] | None:
        collection = self._collection("problems")
        if collection is None:
            for index, document in enumerate(self._fallback_problems, start=1):
                if str(document.get("id") or "") == str(identifier) or str(document.get("slug") or "") == str(identifier) or str(index) == str(identifier):
                    payload = serialize(document)
                    if payload is not None and str(identifier).isdigit():
                        payload["id"] = str(identifier)
                    return payload
            return None

        try:
            problem = await collection.find_one({"_id": ObjectId(identifier)})
            if problem:
                return serialize(problem)
        except InvalidId:
            pass

        return serialize(await collection.find_one({"$or": [{"id": identifier}, {"slug": identifier}]}))

    async def search_problems(self, query: str) -> list[dict[str, Any]]:
        collection = self._collection("problems")
        if collection is None:
            lowered = query.lower()
            return [serialize(document) for document in self._fallback_problems if lowered in str(document.get("title", "")).lower() or lowered in str(document.get("problem_statement", "")).lower() or lowered in str(document.get("category", "")).lower()]
        expression = {"$regex": query, "$options": "i"}
        return await self.list_problems({"$or": [{"title": expression}, {"problem_statement": expression}, {"category": expression}]})

    async def get_quiz_by_topic(self, topic_id: str) -> dict[str, Any] | None:
        collection = self._collection("quizzes")
        if collection is None:
            for document in self._fallback_quizzes:
                if str(document.get("topic_id") or "") == str(topic_id):
                    return serialize(document)
            return None

        quiz = await collection.find_one({"topic_id": topic_id})
        if quiz:
            return serialize(quiz)

        try:
            topic = await self.find_topic(topic_id)
            if topic:
                quiz = await collection.find_one({"topic_id": topic.get("slug")})
                if quiz:
                    return serialize(quiz)
        except Exception:
            pass

        return None

    async def get_quiz(self, quiz_id: str) -> dict[str, Any] | None:
        collection = self._collection("quizzes")
        if collection is None:
            for document in self._fallback_quizzes:
                if str(document.get("id") or "") == str(quiz_id):
                    return serialize(document)
            return None
        return serialize(await collection.find_one({"id": quiz_id}))
