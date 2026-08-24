from fastapi import APIRouter, Depends

from app.services.achievement_service import (
    get_achievements
)

from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/achievements",
    tags=["Achievements"]
)


@router.get("")
async def get_all_achievements(
    current_user: dict = Depends(get_current_user)
):
    user_id = str(current_user["_id"])

    achievements = await get_achievements(
        user_id
    )

    return achievements