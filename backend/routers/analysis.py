import re
import asyncio
from collections import Counter

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from core import AppException, success_response
from core.dependencies import get_current_active_user
from models.analysis import Analysis, ScoreSet
from models.jd import JobDescription
from models.resume import Resume
from models.user import User
from services.gemini_service import generate_suggestions
from services.nlp.scorer import (
    calculate_keyword_score,
    calculate_overall_score,
    calculate_section_score,
    calculate_skills_score,
    calculate_verb_score,
)
from services.nlp.semantic import calculate_semantic_similarity
from services.nlp.skill_matcher import extract_skills_from_text, match_skills

router = APIRouter(prefix="/analyses", tags=["Analyses"])


class AnalysisRequest(BaseModel):
    resume_id: str
    jd_text: str | None = None
    jd_id: str | None = None


class CompareRequest(BaseModel):
    resume_id: str
    jd_ids: list[str] = Field(min_length=1, max_length=3)


async def _get_resume_for_user(resume_id: str, user: User) -> Resume:
    resume = await Resume.get(PydanticObjectId(resume_id), fetch_links=True)
    if resume is None or str(resume.user_id.id) != str(user.id) or resume.is_deleted:
        raise AppException("Resume not found", "RESUME_NOT_FOUND", 404)
    return resume


async def _get_jd_for_user(jd_id: str, user: User) -> JobDescription:
    jd = await JobDescription.get(PydanticObjectId(jd_id), fetch_links=True)
    if jd is None or str(jd.user_id.id) != str(user.id):
        raise AppException("Job description not found", "JD_NOT_FOUND", 404)
    return jd


def _keyword_overlap(resume_text: str, jd_text: str) -> list[str]:
    resume_tokens = Counter(token for token in re.findall(r"[a-zA-Z][a-zA-Z0-9+#.-]{2,}", resume_text.lower()))
    jd_tokens = Counter(token for token in re.findall(r"[a-zA-Z][a-zA-Z0-9+#.-]{2,}", jd_text.lower()))
    overlap = sorted(set(resume_tokens).intersection(jd_tokens))
    return overlap[:25]


def _calculate_skills_presence(resume: Resume) -> float:
    skill_count = len({skill.strip().lower() for skill in resume.parsed.skills if skill and skill.strip()})
    return round(min(skill_count / 16, 1) * 100, 2)


def _calculate_keyword_density(resume_text: str) -> float:
    tokens = re.findall(r"[a-zA-Z][a-zA-Z0-9+#.-]{2,}", resume_text.lower())
    if not tokens:
        return 0.0
    density = len(set(tokens)) / len(tokens)
    target_density = 0.48
    score = max(0.0, 100 - abs(density - target_density) * 220)
    return round(score, 2)


def _calculate_formatting_score(resume: Resume) -> float:
    score = 0
    if resume.parsed.name:
        score += 25
    if resume.parsed.email:
        score += 25
    if resume.parsed.phone:
        score += 15
    if resume.parsed.linkedin or resume.parsed.github:
        score += 15
    if len(resume.parsed.sections_found) >= 3:
        score += 20
    return float(min(score, 100))


async def _build_analysis_payload(resume: Resume, jd_text: str, jd: JobDescription | None = None) -> dict:
    jd_skills = jd.required_skills if jd and jd.required_skills else extract_skills_from_text(jd_text)
    skill_result = match_skills(resume.parsed.skills, jd_skills)
    scores = {
        "skills_match": calculate_skills_score(skill_result["matched"], len(jd_skills)),
        "keyword_match": calculate_keyword_score(resume.extracted_text, jd_text),
        "semantic_similarity": calculate_semantic_similarity(resume.extracted_text, jd_text),
        "section_completeness": calculate_section_score(resume.parsed.sections_found),
        "action_verbs": calculate_verb_score(resume.extracted_text),
    }
    scores["overall"] = calculate_overall_score(scores)
    suggestions = await generate_suggestions(
        resume_text=resume.extracted_text,
        jd_text=jd_text,
        missing_skills=skill_result["missing"],
        scores=scores,
    )
    section_scores = {
        "skills": 100.0 if "skills" in resume.parsed.sections_found else 0.0,
        "education": 100.0 if "education" in resume.parsed.sections_found else 0.0,
        "experience": 100.0 if "experience" in resume.parsed.sections_found else 0.0,
        "projects": 100.0 if "projects" in resume.parsed.sections_found else 0.0,
        "certifications": 100.0 if "certifications" in resume.parsed.sections_found else 0.0,
    }
    return {
        "jd_text_snapshot": jd_text,
        "scores": scores,
        "matched_skills": skill_result["matched"],
        "missing_skills": skill_result["missing"],
        "keyword_overlap": _keyword_overlap(resume.extracted_text, jd_text),
        "suggestions": suggestions,
        "section_scores": section_scores,
        "jd_id": jd,
        "analysis_type": "jd_match",
        "resume_only_scores": None,
    }


@router.post("")
async def create_analysis(payload: AnalysisRequest, current_user: User = Depends(get_current_active_user)):
    resume = await _get_resume_for_user(payload.resume_id, current_user)
    jd = await _get_jd_for_user(payload.jd_id, current_user) if payload.jd_id else None
    jd_text = payload.jd_text.strip() if isinstance(payload.jd_text, str) and payload.jd_text.strip() else None

    if jd is None and jd_text is None:
        section_score = calculate_section_score(resume.parsed.sections_found)
        action_score = calculate_verb_score(resume.extracted_text)
        skills_presence = _calculate_skills_presence(resume)
        keyword_density = _calculate_keyword_density(resume.extracted_text)
        formatting_score = _calculate_formatting_score(resume)
        overall_score = round(
            section_score * 0.25
            + action_score * 0.20
            + keyword_density * 0.15
            + formatting_score * 0.15
            + skills_presence * 0.25,
            2,
        )
        suggestions = await generate_suggestions(
            resume_text=resume.extracted_text,
            jd_text="General resume analysis",
            missing_skills=[],
            scores={
                "overall": overall_score,
                "section_completeness": section_score,
                "action_verbs": action_score,
                "skills_presence": skills_presence,
                "keyword_density": keyword_density,
                "formatting_score": formatting_score,
            },
        )
        analysis_payload = {
            "jd_text_snapshot": "",
            "scores": {
                "overall": overall_score,
                "skills_match": skills_presence,
                "keyword_match": 0.0,
                "semantic_similarity": 0.0,
                "section_completeness": section_score,
                "action_verbs": action_score,
            },
            "matched_skills": [],
            "missing_skills": [],
            "keyword_overlap": [],
            "suggestions": suggestions,
            "section_scores": {
                "skills": 100.0 if "skills" in resume.parsed.sections_found else 0.0,
                "education": 100.0 if "education" in resume.parsed.sections_found else 0.0,
                "experience": 100.0 if "experience" in resume.parsed.sections_found else 0.0,
                "projects": 100.0 if "projects" in resume.parsed.sections_found else 0.0,
                "certifications": 100.0 if "certifications" in resume.parsed.sections_found else 0.0,
            },
            "jd_id": None,
            "analysis_type": "resume_only",
            "resume_only_scores": {
                "section_completeness": section_score,
                "action_verbs": action_score,
                "keyword_density": keyword_density,
                "formatting_score": formatting_score,
                "skills_presence": skills_presence,
            },
        }
    else:
        jd_text = jd_text or (jd.raw_text if jd else None)
        if not jd_text:
            raise AppException("Job description text is required", "JD_TEXT_REQUIRED", 422)
        analysis_payload = await _build_analysis_payload(resume, jd_text, jd)

    analysis = Analysis(
        user_id=current_user,
        resume_id=resume,
        jd_id=jd,
        jd_text_snapshot=analysis_payload["jd_text_snapshot"],
        scores=ScoreSet(**analysis_payload["scores"]),
        matched_skills=analysis_payload["matched_skills"],
        missing_skills=analysis_payload["missing_skills"],
        keyword_overlap=analysis_payload["keyword_overlap"],
        suggestions=analysis_payload["suggestions"],
        section_scores=analysis_payload["section_scores"],
    )
    await analysis.insert()

    response = analysis.public_dict()
    response["analysis_type"] = analysis_payload["analysis_type"]
    response["resume_only_scores"] = analysis_payload["resume_only_scores"]
    response["resume"] = resume.public_dict()
    response["job_description"] = jd.public_dict() if jd else None
    return success_response(response)


@router.get("")
async def list_analyses(current_user: User = Depends(get_current_active_user)):
    analyses = await Analysis.find(Analysis.user_id.id == current_user.id).sort(-Analysis.created_at).to_list()
    items = []
    for analysis in analyses:
        await analysis.fetch_link(Analysis.resume_id)
        resume = analysis.resume_id
        items.append(
            {
                "id": str(analysis.id),
                "resume_label": getattr(resume, "label", None) or getattr(resume, "filename", "Resume"),
                "overall_score": analysis.scores.overall,
                "created_at": analysis.created_at,
                "jd_snippet": analysis.jd_text_snapshot[:120],
            }
        )
    return success_response({"items": items})


@router.post("/compare")
async def compare_analyses(payload: CompareRequest, current_user: User = Depends(get_current_active_user)):
    resume = await _get_resume_for_user(payload.resume_id, current_user)
    jds = await asyncio.gather(*[_get_jd_for_user(jd_id, current_user) for jd_id in payload.jd_ids])
    comparison_payloads = await asyncio.gather(*[_build_analysis_payload(resume, jd.raw_text, jd) for jd in jds])
    ranked = sorted(
        [
            {
                "jd_id": str(jd.id),
                "label": jd.label,
                "company": jd.company,
                "role": jd.role,
                "overall_score": payload_item["scores"]["overall"],
                "matched_skills": payload_item["matched_skills"],
                "missing_skills": payload_item["missing_skills"],
            }
            for jd, payload_item in zip(jds, comparison_payloads)
        ],
        key=lambda item: item["overall_score"],
        reverse=True,
    )
    return success_response(
        {
            "resume_id": str(resume.id),
            "ranked_results": ranked,
            "best_fit_recommendation": ranked[0] if ranked else None,
        }
    )


@router.get("/{analysis_id}")
async def get_analysis(analysis_id: str, current_user: User = Depends(get_current_active_user)):
    analysis = await Analysis.get(PydanticObjectId(analysis_id), fetch_links=True)
    if analysis is None or str(analysis.user_id.id) != str(current_user.id):
        raise AppException("Analysis not found", "ANALYSIS_NOT_FOUND", 404)
    response = analysis.public_dict()
    analysis_type = "jd_match" if analysis.jd_text_snapshot else "resume_only"
    response["analysis_type"] = analysis_type
    response["resume_only_scores"] = (
        {
            "section_completeness": analysis.scores.section_completeness,
            "action_verbs": analysis.scores.action_verbs,
            "keyword_density": _calculate_keyword_density(analysis.resume_id.extracted_text),
            "formatting_score": _calculate_formatting_score(analysis.resume_id),
            "skills_presence": analysis.scores.skills_match,
        }
        if analysis_type == "resume_only"
        else None
    )
    response["resume"] = analysis.resume_id.public_dict()
    response["job_description"] = analysis.jd_id.public_dict() if analysis.jd_id else None
    return success_response(response)
