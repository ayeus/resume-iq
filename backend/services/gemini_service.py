import asyncio
import json
import re

import google.generativeai as genai

from config import get_settings

DEFAULT_GEMINI_MODEL = "models/gemini-2.0-flash"


def _configure_gemini() -> bool:
    settings = get_settings()
    if not settings.GEMINI_API_KEY:
        return False
    genai.configure(api_key=settings.GEMINI_API_KEY)
    return True


def _fallback_suggestions(missing_skills: list[str], scores: dict) -> list[str]:
    suggestions = []
    if missing_skills:
        suggestions.append(f"Add {', '.join(missing_skills[:3])} to your skills or projects section with concrete evidence.")
    suggestions.append("Quantify your impact with metrics such as percentage improvements, revenue impact, or time saved.")
    suggestions.append("Align your summary and headline with the exact role title and top requirements from the job description.")
    suggestions.append("Strengthen project bullets with action verbs and the specific tools, frameworks, and outcomes you delivered.")
    if scores.get("section_completeness", 0) < 80:
        suggestions.append("Fill in missing resume sections like projects, certifications, or technical skills to improve ATS coverage.")
    else:
        suggestions.append("Reorder your strongest, most role-relevant achievements near the top of the resume for faster recruiter scanning.")
    return suggestions[:5]


def _extract_json_array(raw_text: str) -> list[str]:
    try:
        data = json.loads(raw_text)
        if isinstance(data, list):
            return [str(item).strip() for item in data][:5]
    except json.JSONDecodeError:
        pass

    match = re.search(r"\[(.*)\]", raw_text, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group(0))
            if isinstance(data, list):
                return [str(item).strip() for item in data][:5]
        except json.JSONDecodeError:
            pass

    lines = [re.sub(r"^\d+[\).\s-]*", "", line).strip() for line in raw_text.splitlines() if line.strip()]
    return [line for line in lines if line][:5]


async def generate_suggestions(
    resume_text: str,
    jd_text: str,
    missing_skills: list[str],
    scores: dict,
) -> list[str]:
    if not _configure_gemini():
        return _fallback_suggestions(missing_skills, scores)

    prompt = f"""
You are ResumeIQ, an expert ATS resume coach.
Return exactly 5 numbered suggestions in JSON array format.
Every suggestion must be specific, actionable, and written as a single sentence.

Resume text:
{resume_text[:2000]}

Job description:
{jd_text[:1000]}

Missing skills:
{missing_skills}

Current scores:
{scores}
"""

    def run_prompt():
        model = genai.GenerativeModel(DEFAULT_GEMINI_MODEL)
        return model.generate_content(prompt)

    try:
        response = await asyncio.to_thread(run_prompt)
        suggestions = _extract_json_array(response.text)
        if len(suggestions) == 5:
            return suggestions
    except Exception:
        pass
    return _fallback_suggestions(missing_skills, scores)


async def generate_interview_questions(resume_text: str, jd_text: str) -> dict:
    if not _configure_gemini():
        return {
            "technical": [
                "Which project in your resume best demonstrates the core technical requirements of this role?",
                "How would you explain the architecture decisions behind your strongest project?",
                "What trade-offs did you make when choosing the tools listed on your resume?",
            ],
            "behavioural": [
                "Tell me about a time you handled a difficult deadline.",
                "Describe a collaboration challenge and how you resolved it.",
                "Share an example of learning a new skill quickly for a project.",
            ],
            "hr": [
                "Why are you interested in this company and role?",
                "What are your salary expectations?",
                "Where do you see yourself growing in the next two years?",
            ],
        }

    prompt = f"""
Create interview questions in JSON with keys technical, behavioural, hr.
Each key must contain exactly 3 questions.

Resume:
{resume_text[:1500]}

JD:
{jd_text[:1000]}
"""

    def run_prompt():
        model = genai.GenerativeModel(DEFAULT_GEMINI_MODEL)
        return model.generate_content(prompt)

    try:
        response = await asyncio.to_thread(run_prompt)
        return json.loads(response.text)
    except Exception:
        return {
            "technical": [],
            "behavioural": [],
            "hr": [],
        }


async def generate_cover_letter(resume_text: str, jd_text: str, tone: str) -> str:
    if not _configure_gemini():
        opener = {
            "formal": "Dear Hiring Manager,",
            "friendly": "Hello Hiring Team,",
            "concise": "Hi,",
        }.get(tone, "Dear Hiring Manager,")
        return (
            f"{opener}\n\n"
            "I am excited to apply for this opportunity. My resume demonstrates hands-on experience with relevant technologies, "
            "project delivery, and measurable impact that align well with the position.\n\n"
            "Sincerely,\nCandidate"
        )

    prompt = f"""
Write a {tone} cover letter tailored to this resume and job description.
Keep it professional and specific.

Resume:
{resume_text[:2000]}

JD:
{jd_text[:1200]}
"""

    def run_prompt():
        model = genai.GenerativeModel(DEFAULT_GEMINI_MODEL)
        return model.generate_content(prompt)

    response = await asyncio.to_thread(run_prompt)
    return response.text.strip()
