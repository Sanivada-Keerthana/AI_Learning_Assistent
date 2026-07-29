from typing import Optional
from pydantic import BaseModel, Field


class UserModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")

    name: str
    email: str
    password: str

    is_verified: bool = False

    created_at: Optional[str] = None
    updated_at: Optional[str] = None

    class Config:
        populate_by_name = True