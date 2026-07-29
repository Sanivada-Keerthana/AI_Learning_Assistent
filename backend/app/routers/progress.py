from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.progress import (
    ProgressResponse,
    ProgressUpdateRequest,
)
from app.services.progress_service import ProgressService

router = APIRouter(prefix="/progress", tags=["progress"])

progress_service = ProgressService()


@router.get("", response_model=ProgressResponse)
async def get_progress(
    user: dict = Depends(get_current_user),
):
    return await progress_service.get_progress(
        str(user["email"])
    )


@router.patch("", response_model=ProgressResponse)
async def update_progress(
    payload: ProgressUpdateRequest,
    user: dict = Depends(get_current_user),
):
    return await progress_service.update_progress(
        str(user["email"]),
        payload.model_dump(exclude_none=True),
    )