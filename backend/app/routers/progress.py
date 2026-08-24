from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.core.dependencies import get_current_user as get_current_user_from_core
from app.schemas.progress import (
    ProgressResponse,
    ProgressUpdateRequest,
)
from app.services.progress_service import ProgressService

router = APIRouter(prefix="/progress", tags=["progress"])

progress_service = ProgressService()


async def _get_current_user_impl(request: Request):
    token = request.headers.get("authorization", "")
    if token.startswith("Bearer "):
        token = token[len("Bearer "):].strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    return await get_current_user_from_core(token)


async def get_current_user(request: Request):
    current = globals().get("get_current_user")
    if current is not None and current is not _get_current_user_impl:
        return await current(request)
    return await _get_current_user_impl(request)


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