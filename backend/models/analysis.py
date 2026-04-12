from datetime import datetime
from typing import Optional

from beanie import Document, Link
from pydantic import BaseModel, Field

from models.jd import JobDescription
from models.resume import Resume
from models.user import User


class ScoreSet(BaseModel):
    overall: float
    skills_match: float
    keyword_match: float
    semantic_similarity: float
    section_completeness: float
    action_verbs: float


class Analysis(Document):
    user_id: Link[User]
    resume_id: Link[Resume]
    jd_id: Optional[Link[JobDescription]] = None
    jd_text_snapshot: str
    scores: ScoreSet
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    keyword_overlap: list[str] = Field(default_factory=list)
    suggestions: list[str] = Field(default_factory=list)
    section_scores: dict = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "analyses"

    def public_dict(self) -> dict:
        def link_id(value):
            if value is None:
                return None
            if hasattr(value, "id"):
                return str(value.id)
            ref = getattr(value, "ref", None)
            if ref is not None and getattr(ref, "id", None) is not None:
                return str(ref.id)
            return str(value)

        return {
            "id": str(self.id),
            "resume_id": link_id(self.resume_id),
            "jd_id": link_id(self.jd_id),
            "jd_text_snapshot": self.jd_text_snapshot,
            "scores": self.scores.model_dump(),
            "matched_skills": self.matched_skills,
            "missing_skills": self.missing_skills,
            "keyword_overlap": self.keyword_overlap,
            "suggestions": self.suggestions,
            "section_scores": self.section_scores,
            "created_at": self.created_at,
        }
