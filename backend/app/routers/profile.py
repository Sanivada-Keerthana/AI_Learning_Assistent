from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas.profile import (
    AvatarUploadResponse,
    InterestsUpdateRequest,
    LearningStyleUpdateRequest,
    PreferencesUpdateRequest,
    ProfileResponse,
    ProfileUpdateRequest,
    ProgrammingLanguageUpdateRequest,
)

from app.services.profile_service import ProfileService
from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/profile",
    tags=["profile"]
)

profile_service = ProfileService()


# -----------------------------
# GET PROFILE
# -----------------------------

@router.get(
    "",
    response_model=ProfileResponse
)
async def get_profile(
    user: dict[str, Any] = Depends(get_current_user)
) -> ProfileResponse:

    profile = await profile_service.get_profile(
        str(user["email"])
    )

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )

    return ProfileResponse(
        id=str(profile.get("_id", profile.get("id", ""))),
        name=profile.get("name", ""),
        email=profile.get("email", ""),
        preferred_language=profile.get("preferred_language"),
        preferred_programming_language=profile.get("preferred_programming_language"),
        learning_style=profile.get("learning_style"),
        difficulty=profile.get("difficulty"),
        interests=profile.get("interests", []),
        created_at=profile.get("created_at"),
        avatar_url=profile.get("avatar_url"),
    )


# -----------------------------
# UPDATE PROFILE
# -----------------------------

@router.put(
    "",
    response_model=ProfileResponse
)
async def update_profile(
    payload: ProfileUpdateRequest,
    user: dict[str, Any] = Depends(get_current_user)
) -> ProfileResponse:

    updated_profile = await profile_service.update_profile(
        str(user["email"]),
        payload.model_dump(exclude_none=True)
    )

    if not updated_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )

    return ProfileResponse(
        id=str(updated_profile.get("_id", updated_profile.get("id", ""))),
        name=updated_profile.get("name", ""),
        email=updated_profile.get("email", ""),
        preferred_language=updated_profile.get("preferred_language"),
        preferred_programming_language=updated_profile.get("preferred_programming_language"),
        learning_style=updated_profile.get("learning_style"),
        difficulty=updated_profile.get("difficulty"),
        interests=updated_profile.get("interests", []),
        created_at=updated_profile.get("created_at"),
        avatar_url=updated_profile.get("avatar_url"),
    )


# -----------------------------
# UPLOAD AVATAR
# -----------------------------

@router.post(
    "/avatar",
    response_model=AvatarUploadResponse
)
async def upload_avatar(
    user: dict[str, Any] = Depends(get_current_user)
) -> AvatarUploadResponse:

    avatar_url = await profile_service.upload_avatar(
        str(user["email"])
    )

    return AvatarUploadResponse(
        avatar_url=avatar_url
    )


# -----------------------------
# UPDATE PREFERENCES
# -----------------------------

@router.patch(
    "/preferences",
    response_model=ProfileResponse
)
async def update_preferences(
    payload: PreferencesUpdateRequest,
    user: dict[str, Any] = Depends(get_current_user)
) -> ProfileResponse:

    updated_profile = await profile_service.update_preferences(
        str(user["email"]),
        payload.model_dump(exclude_none=True)
    )

    if not updated_profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return ProfileResponse(**updated_profile)


# -----------------------------
# UPDATE LEARNING STYLE
# -----------------------------

@router.patch(
    "/learning-style",
    response_model=ProfileResponse
)
async def update_learning_style(
    payload: LearningStyleUpdateRequest,
    user: dict[str, Any] = Depends(get_current_user)
) -> ProfileResponse:

    updated_profile = await profile_service.update_learning_style(
        str(user["email"]),
        payload.learning_style or ""
    )

    if not updated_profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return ProfileResponse(**updated_profile)


# -----------------------------
# UPDATE PROGRAMMING LANGUAGE
# -----------------------------

@router.patch(
    "/programming-language",
    response_model=ProfileResponse
)
async def update_programming_language(
    payload: ProgrammingLanguageUpdateRequest,
    user: dict[str, Any] = Depends(get_current_user)
) -> ProfileResponse:

    updated_profile = await profile_service.update_programming_language(
        str(user["email"]),
        payload.preferred_programming_language or ""
    )

    if not updated_profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return ProfileResponse(**updated_profile)


# -----------------------------
# UPDATE INTERESTS
# -----------------------------

@router.patch(
    "/interests",
    response_model=ProfileResponse
)
async def update_interests(
    payload: InterestsUpdateRequest,
    user: dict[str, Any] = Depends(get_current_user)
) -> ProfileResponse:

    updated_profile = await profile_service.update_interests(
        str(user["email"]),
        payload.interests
    )

    if not updated_profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return ProfileResponse(**updated_profile)