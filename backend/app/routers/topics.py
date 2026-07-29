from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.learning_content import LearningContent
from app.schemas.topic import Topic
from app.services.learning_content_service import LearningContentService
from app.services.topic_service import TopicService

router = APIRouter(prefix="/topics", tags=["topics"])
topic_service = TopicService()
learning_content_service = LearningContentService()


@router.get("", response_model=list[Topic])
async def list_topics() -> list[Topic]:
    return [Topic(**topic) for topic in topic_service.list_topics()]


@router.get("/search", response_model=list[Topic])
async def search_topics(q: str = Query(..., min_length=1)) -> list[Topic]:
    return [Topic(**topic) for topic in topic_service.search_topics(q)]


@router.get("/category", response_model=list[Topic])
async def get_topics_by_category(category: str = Query(..., min_length=1)) -> list[Topic]:
    return [Topic(**topic) for topic in topic_service.get_topics_by_category(category)]


@router.get("/recommended", response_model=list[Topic])
async def get_recommended_topics() -> list[Topic]:
    return [Topic(**topic) for topic in topic_service.get_recommended_topics()]


@router.get("/{topic_id}", response_model=Topic)
async def get_topic(topic_id: str) -> Topic:
    topic = topic_service.get_topic(topic_id)
    if not topic:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
    return Topic(**topic)


@router.get("/{topic_id}/content", response_model=LearningContent)
async def get_learning_content(topic_id: str) -> LearningContent:
    content = learning_content_service.get_content(topic_id)
    if not content:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Learning content not found")
    return LearningContent(**content)
