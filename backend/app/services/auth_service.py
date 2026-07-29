from datetime import datetime, timedelta, timezone
from typing import Any

from jose import jwt

from app.config.settings import get_settings

from app.core.security import (
    hash_password as hash_password_impl,
    verify_password as verify_password_impl
)

from app.crud.user_crud import (
    create_user,
    get_user_by_email,
    get_user_by_id
)


settings = get_settings()


class AuthService:


    def hash_password(self, password: str) -> str:
        return hash_password_impl(password)



    def verify_password(
        self,
        plain_password: str,
        hashed_password: str
    ) -> bool:

        return verify_password_impl(
            plain_password,
            hashed_password
        )



    def create_access_token(
        self,
        subject: str,
        expires_delta: int | None = None
    ) -> str:

        if expires_delta is None:
            expires_delta = settings.jwt_expire_minutes


        expire = (
            datetime.now(timezone.utc)
            +
            timedelta(minutes=expires_delta)
        )


        payload = {
            "sub": subject,
            "exp": expire,
            "type": "access"
        }


        return jwt.encode(
            payload,
            settings.jwt_secret,
            algorithm=settings.jwt_algorithm
        )



    def create_refresh_token(
        self,
        subject: str
    ) -> str:


        expire = (
            datetime.now(timezone.utc)
            +
            timedelta(days=7)
        )


        payload = {
            "sub": subject,
            "exp": expire,
            "type": "refresh"
        }


        return jwt.encode(
            payload,
            settings.jwt_secret,
            algorithm=settings.jwt_algorithm
        )



    def decode_token(
        self,
        token: str
    ) -> dict[str, Any]:

        return jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[
                settings.jwt_algorithm
            ]
        )



    async def register_user(
        self,
        user_data: dict
    ):


        existing_user = await get_user_by_email(
            user_data["email"]
        )


        if existing_user:
            raise Exception(
                "Email already registered"
            )


        user_data["hashed_password"] = (
            self.hash_password(
                user_data.pop("password")
            )
        )


        user_data["created_at"] = (
            datetime.now(timezone.utc).isoformat()
        )


        user_data["updated_at"] = (
            datetime.now(timezone.utc).isoformat()
        )


        return await create_user(
            user_data
        )



    async def authenticate_user(
        self,
        email: str,
        password: str
    ):


        user = await get_user_by_email(
            email
        )


        if not user:
            return None


        if not self.verify_password(
            password,
            user["hashed_password"]
        ):
            return None


        return user



    async def get_user(
        self,
        user_id: str
    ):

        return await get_user_by_id(
            user_id
        )