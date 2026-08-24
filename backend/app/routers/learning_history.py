from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas.learning_history import (
    LearningHistoryCreate,
    LearningHistoryUpdate
)

from app.services.learning_history_service import (
    start_learning,
    update_learning,
    finish_learning,
    get_learning_history
)

from app.core.dependencies import get_current_user

router = APIRouter(prefix="/learning-history", tags=["learning-history"])


@router.post("")
async def create_learning_history(
    request: LearningHistoryCreate,
    current_user: dict = Depends(get_current_user),
):

    return await start_learning(str(current_user["_id"]), request.topic_id)


@router.get("")
async def fetch_learning_history(current_user: dict = Depends(get_current_user)):
    return await get_learning_history(str(current_user["_id"]))


@router.put("/{history_id}")
async def update_learning_history(
    history_id: str,
    request: LearningHistoryUpdate,
    current_user: dict = Depends(get_current_user),
):

    if request.progress >= 100:

        updated = await finish_learning(str(current_user["_id"]), history_id)
    else:
        updated = await update_learning(str(current_user["_id"]), history_id, request.progress, request.time_spent)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Learning history not found")
    return updated
