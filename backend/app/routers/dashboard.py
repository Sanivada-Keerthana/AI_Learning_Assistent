from fastapi import APIRouter, Depends

from app.schemas.dashboard import DashboardResponse
from app.services.dashboard_service import DashboardService
from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/dashboard",
    tags=["dashboard"]
)


dashboard_service = DashboardService()


@router.get(
    "",
    response_model=DashboardResponse
)
async def get_dashboard(
    user: dict = Depends(get_current_user)
) -> DashboardResponse:

    dashboard = await dashboard_service.build_dashboard(
        str(user["email"])
    )

    return DashboardResponse(**dashboard)