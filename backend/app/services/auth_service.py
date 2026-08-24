from datetime import datetime, timedelta, timezone
from typing import Any

from jose import jwt

from app.config.settings import get_settings

from app.core.security import (
    hash_password as hash_password_impl,
    verify_password as verify_password_impl
)

from app.database.connection import get_db
from bson import ObjectId


settings = get_settings()


class AuthService:

    @property
    def db(self):
        return get_db()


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
            timedelta(days=settings.refresh_token_expire_days)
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


        email = str(user_data["email"]).lower()
        existing_user = await self.db.users.find_one({"email": email})


        if existing_user:
            raise Exception(
                "Email already registered"
            )


        user_data = user_data.copy()
        user_data["email"] = email
        user_data["hashed_password"] = self.hash_password(user_data.pop("password"))


        user_data["created_at"] = (
            datetime.now(timezone.utc).isoformat()
        )


        user_data["updated_at"] = (
            datetime.now(timezone.utc).isoformat()
        )


        result = await self.db.users.insert_one(user_data)
        user_data["_id"] = result.inserted_id
        return user_data



    async def authenticate_user(
        self,
        email: str,
        password: str
    ):


        user = await self.db.users.find_one({"email": email.lower()})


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

        if ObjectId.is_valid(user_id):
            user = await self.db.users.find_one({"_id": ObjectId(user_id)})
            if user:
                return user
        return await self.db.users.find_one({"email": user_id.lower()})


    def issue_tokens(self, user: dict[str, Any]) -> dict[str, str]:
        user_id = user.get("_id")
        subject = str(user_id) if isinstance(user_id, ObjectId) else user["email"]
        return {
            "access_token": self.create_access_token(subject),
            "refresh_token": self.create_refresh_token(subject),
            "token_type": "bearer",
        }


    async def refresh_tokens(self, refresh_token: str) -> dict[str, str]:
        try:
            payload = self.decode_token(refresh_token)
        except Exception as error:
            raise ValueError("Invalid or expired refresh token") from error
        if payload.get("type") != "refresh" or await self.is_token_revoked(refresh_token):
            raise ValueError("Invalid or expired refresh token")
        user = await self.get_user(str(payload.get("sub", "")))
        if not user:
            raise ValueError("User not found")
        return self.issue_tokens(user)


    async def revoke_token(self, token: str) -> None:
        if not await self.db.token_blacklist.find_one({"token": token}):
            await self.db.token_blacklist.insert_one(
                {"token": token, "revoked_at": datetime.now(timezone.utc).isoformat()}
            )


    async def is_token_revoked(self, token: str) -> bool:
        return bool(await self.db.token_blacklist.find_one({"token": token}))
