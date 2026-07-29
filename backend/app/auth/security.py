import hashlib
from datetime import datetime, timedelta, timezone
from typing import Any

from jose import jwt

from app.config.settings import get_settings

settings = get_settings()


def create_access_token(subject: str, expires_delta: int | None = None) -> str:
    if expires_delta is None:
        expires_delta = settings.jwt_expire_minutes
    expire = datetime.now(timezone.utc) + timedelta(minutes=expires_delta)
    to_encode = {"sub": subject, "exp": expire, "type": "access"}
    return jwt.encode(to_encode, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def verify_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return hash_password(plain_password) == hashed_password


def hash_password(password: str) -> str:
    normalized_password = password[:72]
    return hashlib.sha256(normalized_password.encode("utf-8")).hexdigest()
