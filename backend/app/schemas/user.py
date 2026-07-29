from pydantic import BaseModel, EmailStr
from typing import Optional


# Register Request Schema
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str


# Login Request Schema
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# User Response Schema
# Password is intentionally excluded
class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    is_verified: bool


# Token Response Schema
class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"