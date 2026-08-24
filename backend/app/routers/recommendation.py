from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.services.recommendation_service import generate_recommendation

router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"]
)


@router.get("")
async def recommendations(current_user: dict = Depends(get_current_user)):
    return await generate_recommendation(str(current_user.get("_id") or current_user.get("email", "")))


@router.get("/")
async def recommendations_with_slash(current_user: dict = Depends(get_current_user)):
    return await recommendations(current_user)
