from app.crud.bookmark_crud import (
    add_bookmark,
    remove_bookmark,
    get_bookmarks
)


async def create_bookmark(
    user_id: str,
    item_type: str,
    item_id: str
):
    return await add_bookmark(
        user_id=user_id,
        item_type=item_type,
        item_id=item_id
    )


async def delete_bookmark(
    user_id: str,
    bookmark_id: str
):
    return await remove_bookmark(
        bookmark_id=bookmark_id,
        user_id=user_id
    )


async def fetch_bookmarks(user_id: str):
    return await get_bookmarks(user_id)
