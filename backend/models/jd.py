from datetime import datetime
from typing import Optional

from beanie import Document, Link
from pydantic import Field

from models.user import User


class JobDescription(Document):
    user_id: Link[User]
    label: str
    company: Optional[str] = None
    role: Optional[str] = None
    raw_text: str
    extracted_keywords: list[str] = Field(default_factory=list)
    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    is_favourite: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "job_descriptions"

    def public_dict(self) -> dict:
        return {
            "id": str(self.id),
            "label": self.label,
            "company": self.company,
            "role": self.role,
            "raw_text": self.raw_text,
            "extracted_keywords": self.extracted_keywords,
            "required_skills": self.required_skills,
            "preferred_skills": self.preferred_skills,
            "is_favourite": self.is_favourite,
            "created_at": self.created_at,
        }
