from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_user
from app.schemas.bookmark import (
    BookmarkCreate,
    BookmarkResponse
)

from app.services.bookmark_service import (
    create_bookmark,
    delete_bookmark,
    fetch_bookmarks
)


router = APIRouter(
    prefix="/bookmarks",
    tags=["Bookmarks"]
)


@router.post(
    "",
    response_model=dict,
    status_code=status.HTTP_201_CREATED
)
async def create(
    request: BookmarkCreate,
    current_user=Depends(get_current_user)
):
    user_id = str(current_user["_id"])

    bookmark = await create_bookmark(
        user_id=user_id,
        item_type=request.item_type,
        item_id=request.item_id
    )

    return {
        "message": "Bookmark added successfully",
        "bookmark": bookmark
    }


@router.delete("/{bookmark_id}")
async def delete(
    bookmark_id: str,
    current_user=Depends(get_current_user)
):
    user_id = str(current_user["_id"])

    deleted = await delete_bookmark(
        user_id=user_id,
        bookmark_id=bookmark_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Bookmark not found"
        )

    return {
        "message": "Bookmark removed successfully"
    }


@router.get("")
async def get_all(
    current_user=Depends(get_current_user)
):
    user_id = str(current_user["_id"])

    return await fetch_bookmarks(user_id)
