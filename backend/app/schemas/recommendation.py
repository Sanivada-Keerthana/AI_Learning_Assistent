from pydantic import BaseModel

class RecommendationResponse(BaseModel):
    type: str
    title: str
    description: str
    action: str