import re

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from core import AppException, success_response
from core.dependencies import get_current_active_user
from models.jd import JobDescription
from models.user import User
from services.nlp.preprocessor import clean_text, remove_stopwords, tokenize
from services.nlp.skill_matcher import extract_skills_from_text

router = APIRouter(prefix="/jds", tags=["Job Descriptions"])


class JDCreateRequest(BaseModel):
    label: str = Field(min_length=2, max_length=120)
    company: str | None = None
    role: str | None = None
    raw_text: str = Field(min_length=30)
    is_favourite: bool = False


class JDUpdateRequest(BaseModel):
    label: str | None = None
    is_favourite: bool | None = None


def _extract_keywords(text: str) -> list[str]:
    tokens = remove_stopwords(tokenize(text))
    return sorted(set(token for token in tokens if len(token) > 2))[:40]


def _split_skill_buckets(text: str) -> tuple[list[str], list[str]]:
    preferred_text = ""
    required_text = text

    preferred_match = re.search(
        r"(preferred skills?|nice to have)\s*:?\s*(.*)",
        text,
        re.IGNORECASE | re.DOTALL,
    )
    if preferred_match:
        preferred_text = preferred_match.group(2)
        required_text = text[: preferred_match.start()]

    required = extract_skills_from_text(required_text)
    preferred = [skill for skill in extract_skills_from_text(preferred_text) if skill not in required]
    return required, preferred


async def _get_jd_for_user(jd_id: str, user: User) -> JobDescription:
    jd = await JobDescription.get(PydanticObjectId(jd_id), fetch_links=True)
    if jd is None or str(jd.user_id.id) != str(user.id):
        raise AppException("Job description not found", "JD_NOT_FOUND", 404)
    return jd


@router.post("")
async def create_jd(payload: JDCreateRequest, current_user: User = Depends(get_current_active_user)):
    required_skills, preferred_skills = _split_skill_buckets(payload.raw_text)
    jd = JobDescription(
        user_id=current_user,
        label=payload.label,
        company=payload.company,
        role=payload.role,
        raw_text=payload.raw_text,
        extracted_keywords=_extract_keywords(payload.raw_text),
        required_skills=required_skills,
        preferred_skills=preferred_skills,
        is_favourite=payload.is_favourite,
    )
    await jd.insert()
    return success_response(jd.public_dict())


@router.get("")
async def list_jds(current_user: User = Depends(get_current_active_user)):
    jds = await JobDescription.find(JobDescription.user_id.id == current_user.id).sort(-JobDescription.created_at).to_list()
    return success_response({"items": [jd.public_dict() for jd in jds]})


@router.patch("/{jd_id}")
async def update_jd(jd_id: str, payload: JDUpdateRequest, current_user: User = Depends(get_current_active_user)):
    jd = await _get_jd_for_user(jd_id, current_user)
    if payload.label is not None:
        jd.label = payload.label
    if payload.is_favourite is not None:
        jd.is_favourite = payload.is_favourite
    await jd.save()
    return success_response(jd.public_dict())


@router.delete("/{jd_id}")
async def delete_jd(jd_id: str, current_user: User = Depends(get_current_active_user)):
    jd = await _get_jd_for_user(jd_id, current_user)
    await jd.delete()
    return success_response({"message": "Job description deleted successfully"})
