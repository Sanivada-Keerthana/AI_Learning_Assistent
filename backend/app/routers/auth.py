from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm

from app.core.dependencies import get_current_user

from app.schemas.auth import (
    LoginRequest,
    LogoutRequest,
    RefreshTokenRequest,
    RegisterRequest,
    TokenResponse,
    UserProfileResponse,
)

from app.services.auth_service import AuthService


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


auth_service = AuthService()


# ==================================================
# REGISTER
# ==================================================

@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED
)
async def register(
    user: RegisterRequest
):
    try:

        registered_user = await auth_service.register_user(
            user.model_dump()
        )

        return {
            "success": True,
            "message": "User registered successfully",
            "user": _to_profile(
                registered_user
            ).model_dump(),
        }

    except ValueError as e:

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e)
        )


# ==================================================
# LOGIN
# ==================================================
# Used by your React frontend.
#
# Request:
# {
#     "email": "user@example.com",
#     "password": "password"
# }
# ==================================================

@router.post(
    "/login",
    response_model=TokenResponse
)
async def login(
    payload: LoginRequest
):

    existing_user = await auth_service.authenticate_user(
        str(payload.email),
        payload.password
    )

    if not existing_user:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    return TokenResponse(
        **auth_service.issue_tokens(existing_user)
    )


# ==================================================
# OAUTH2 TOKEN
# ==================================================
# Used by Swagger's "Authorize" button.
#
# Swagger sends:
#
# username=<email>
# password=<password>
#
# as application/x-www-form-urlencoded
# ==================================================

@router.post(
    "/token",
    response_model=TokenResponse
)
async def token(
    form_data: OAuth2PasswordRequestForm = Depends()
):

    existing_user = await auth_service.authenticate_user(
        form_data.username,
        form_data.password
    )

    if not existing_user:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    return TokenResponse(
        **auth_service.issue_tokens(existing_user)
    )


# ==================================================
# REFRESH TOKEN
# ==================================================

@router.post(
    "/refresh",
    response_model=TokenResponse
)
async def refresh(
    payload: RefreshTokenRequest
):

    try:

        refreshed_tokens = await auth_service.refresh_tokens(
            payload.refresh_token
        )

        return TokenResponse(
            **refreshed_tokens
        )

    except ValueError as e:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        ) from e


# ==================================================
# LOGOUT
# ==================================================

@router.post("/logout")
async def logout(
    payload: LogoutRequest,
    user: dict = Depends(get_current_user)
):

    await auth_service.revoke_token(
        payload.refresh_token
    )

    return {
        "success": True,
        "message": "Logged out successfully"
    }


# ==================================================
# CURRENT USER
# ==================================================

@router.get(
    "/me",
    response_model=UserProfileResponse
)
async def me(
    user: dict = Depends(get_current_user)
) -> UserProfileResponse:

    return _to_profile(user)


# ==================================================
# USER PROFILE CONVERTER
# ==================================================

def _to_profile(
    user: dict
) -> UserProfileResponse:

    return UserProfileResponse(
        id=str(user.get("_id", "")),
        name=user["name"],
        email=user["email"],
        preferred_language=user.get(
            "preferred_language"
        ),
        preferred_programming_language=user.get(
            "preferred_programming_language"
        ),
        learning_style=user.get(
            "learning_style"
        ),
        difficulty=user.get(
            "difficulty"
        ),
        interests=user.get(
            "interests",
            []
        ),
        created_at=user.get(
            "created_at"
        ),
    )