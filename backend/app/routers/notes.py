from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_user
from app.schemas.notes import (
    NoteCreateRequest,
    NoteResponse,
    NoteUpdateRequest,
)
from app.services.notes_service import NotesService

router = APIRouter(prefix="/notes", tags=["notes"])
notes_service = NotesService()


@router.get("", response_model=list[NoteResponse])
async def list_notes(
    user: dict = Depends(get_current_user),
):
    notes = await notes_service.list_notes(
        str(user["email"])
    )
    return [NoteResponse(**note) for note in notes]


@router.post("", response_model=NoteResponse)
async def create_note(
    payload: NoteCreateRequest,
    user: dict = Depends(get_current_user),
):
    note = await notes_service.create_note(
        str(user["email"]),
        payload.model_dump(),
    )
    return NoteResponse(**note)


@router.put("/{note_id}", response_model=NoteResponse)
async def update_note(
    note_id: str,
    payload: NoteUpdateRequest,
    user: dict = Depends(get_current_user),
):
    updated = await notes_service.update_note(
        str(user["email"]),
        note_id,
        payload.model_dump(exclude_none=True),
    )

    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )

    return NoteResponse(**updated)


@router.delete("/{note_id}")
async def delete_note(
    note_id: str,
    user: dict = Depends(get_current_user),
):
    deleted = await notes_service.delete_note(
        str(user["email"]),
        note_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )

    return {
        "success": True,
        "message": "Note deleted successfully",
    }


@router.get("/{note_id}/download", response_model=NoteResponse)
async def download_note(
    note_id: str,
    user: dict = Depends(get_current_user),
):
    note = await notes_service.download_note(
        str(user["email"]),
        note_id,
    )

    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )

    return NoteResponse(**note)