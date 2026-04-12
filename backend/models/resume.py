from datetime import datetime
from typing import Optional

from beanie import Document, Link
from pydantic import BaseModel, ConfigDict, Field

from models.user import User


class EducationEntry(BaseModel):
    institution: Optional[str] = None
    degree: Optional[str] = None
    year: Optional[str] = None
    score: Optional[str] = None


class ExperienceEntry(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    duration: Optional[str] = None
    description: Optional[str] = None


class ProjectEntry(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    tech_stack: list[str] = Field(default_factory=list)


class ParsedResume(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    cgpa: Optional[str] = None
    skills: list[str] = Field(default_factory=list)
    education: list[EducationEntry] = Field(default_factory=list)
    experience: list[ExperienceEntry] = Field(default_factory=list)
    projects: list[ProjectEntry] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    sections_found: list[str] = Field(default_factory=list)


class Resume(Document):
    user_id: Link[User]
    filename: str
    original_file_url: str
    extracted_text: str
    parsed: ParsedResume
    version: int = 1
    label: Optional[str] = None
    is_deleted: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "resumes"

    def public_dict(self) -> dict:
        return {
            "id": str(self.id),
            "filename": self.filename,
            "original_file_url": self.original_file_url,
            "extracted_text": self.extracted_text,
            "parsed": self.parsed.model_dump(),
            "version": self.version,
            "label": self.label,
            "is_deleted": self.is_deleted,
            "created_at": self.created_at,
        }
