from fastapi import APIRouter

from app.schemas.base import ApiResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=ApiResponse)
async def health_check() -> ApiResponse:
    return ApiResponse(message="Service is healthy")
