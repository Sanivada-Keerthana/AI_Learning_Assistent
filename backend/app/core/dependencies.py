from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.core.security import decode_token
from app.services.auth_service import AuthService


# ==================================================
# OAuth2
# ==================================================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/token"
)


auth_service = AuthService()


# ==================================================
# GET CURRENT USER
# ==================================================

async def get_current_user(
    token: str = Depends(oauth2_scheme)
):
    # ------------------------------------------
    # Decode / verify JWT
    # ------------------------------------------

    payload = decode_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    # ------------------------------------------
    # Check token type
    # ------------------------------------------

    if payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    # ------------------------------------------
    # Get token subject
    # ------------------------------------------

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token subject",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    # ------------------------------------------
    # Check revoked token
    # ------------------------------------------

    if await auth_service.is_token_revoked(token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    # ------------------------------------------
    # Find user
    # ------------------------------------------

    user = await auth_service.get_user(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return user