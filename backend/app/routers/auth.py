from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

from app.schemas.user import (
    UserLogin,
    UserRegister,
    TokenResponse
)

from app.services.auth_service import AuthService


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


auth_service = AuthService()


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)


# -----------------------
# REGISTER
# -----------------------

@router.post("/register")
async def register(
    user: UserRegister
):

    try:

        await auth_service.register_user(
            user.model_dump()
        )

        return {
            "message": "User registered successfully"
        }

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# -----------------------
# LOGIN
# -----------------------

@router.post(
    "/login",
    response_model=TokenResponse
)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends()
):

    existing_user = await auth_service.authenticate_user(
    form_data.username,
    form_data.password
)


    if not existing_user:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )


    access_token = auth_service.create_access_token(
        str(existing_user["_id"])
    )


    refresh_token = auth_service.create_refresh_token(
        str(existing_user["_id"])
    )


    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }



# -----------------------
# GET CURRENT USER
# -----------------------

async def get_current_user(
    token: str = Depends(oauth2_scheme)
):

    payload = auth_service.decode_token(
        token
    )


    user_id = payload.get("sub")


    user = await auth_service.get_user(
        user_id
    )


    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )


    return user



@router.get("/me")
async def me(
    user = Depends(get_current_user)
):

    return {

        "id": str(user["_id"]),

        "name": user["name"],

        "email": user["email"]

    }