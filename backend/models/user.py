from datetime import datetime
from typing import Optional

from beanie import Document, Indexed
from pydantic import BaseModel, ConfigDict, Field


class UserBase(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    name: str
    email: Indexed(str, unique=True)  # type: ignore[valid-type]
    hashed_password: Optional[str] = None
    google_id: Optional[str] = None
    target_role: Optional[str] = None
    experience_level: str = "fresher"
    current_skills: list[str] = Field(default_factory=list)
    profile_photo_url: Optional[str] = None
    is_verified: bool = False
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class User(Document, UserBase):
    class Settings:
        name = "users"
        indexes = ["email"]

    def public_dict(self) -> dict:
        return {
            "id": str(self.id),
            "name": self.name,
            "email": self.email,
            "target_role": self.target_role,
            "experience_level": self.experience_level,
            "current_skills": self.current_skills,
            "profile_photo_url": self.profile_photo_url,
            "is_verified": self.is_verified,
            "is_active": self.is_active,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }
