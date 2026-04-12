import io
import re
from collections import defaultdict

import pdfplumber
from docx import Document as DocxDocument

from models.resume import EducationEntry, ExperienceEntry, ParsedResume, ProjectEntry
from services.nlp.skill_matcher import extract_skills_from_text

SECTION_PATTERNS = {
    "skills": r"(skills|technical skills|core competencies)",
    "education": r"(education|academic background|qualifications)",
    "experience": r"(experience|work experience|employment history|internships)",
    "projects": r"(projects|personal projects|academic projects)",
    "certifications": r"(certifications|licenses|awards)",
}


def extract_text_from_pdf(file_bytes: bytes) -> str:
    pages = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            pages.append(page.extract_text() or "")
    return "\n".join(pages).strip()


def extract_text_from_docx(file_bytes: bytes) -> str:
    document = DocxDocument(io.BytesIO(file_bytes))
    return "\n".join(paragraph.text for paragraph in document.paragraphs if paragraph.text.strip()).strip()


def extract_contact_info(text: str) -> dict:
    linkedin_match = re.search(r"(https?://)?(www\.)?linkedin\.com/in/[A-Za-z0-9\-_/]+", text, re.IGNORECASE)
    github_match = re.search(r"(https?://)?(www\.)?github\.com/[A-Za-z0-9\-_/]+", text, re.IGNORECASE)
    cgpa_match = re.search(r"\b(CGPA|GPA)\s*[:\-]?\s*([0-9]+(\.[0-9]+)?(/[0-9]+(\.[0-9]+)?)?)", text, re.IGNORECASE)
    return {
        "email": (re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text) or [None])[0],
        "phone": (re.search(r"(\+?\d[\d\s\-()]{8,}\d)", text) or [None])[0],
        "linkedin": linkedin_match.group(0) if linkedin_match else None,
        "github": github_match.group(0) if github_match else None,
        "cgpa": cgpa_match.group(2) if cgpa_match else None,
    }


def extract_sections(text: str) -> dict:
    lines = [line.strip() for line in text.splitlines()]
    sections = defaultdict(list)
    current_section = "summary"
    for line in lines:
        if not line:
            continue
        normalized = re.sub(r"[:\s]+$", "", line.lower())
        matched_section = None
        for key, pattern in SECTION_PATTERNS.items():
            if re.fullmatch(pattern, normalized):
                matched_section = key
                break
        if matched_section:
            current_section = matched_section
            continue
        sections[current_section].append(line)
    return {key: "\n".join(value).strip() for key, value in sections.items() if value}


def _guess_name(text: str) -> str | None:
    first_lines = [line.strip() for line in text.splitlines() if line.strip()]
    if not first_lines:
        return None
    candidate = first_lines[0]
    if len(candidate.split()) <= 5 and "@" not in candidate and not any(char.isdigit() for char in candidate):
        return candidate.title()
    return None


def _parse_education(section_text: str) -> list[EducationEntry]:
    entries = []
    blocks = [block.strip() for block in re.split(r"\n{2,}", section_text) if block.strip()]
    for block in blocks:
        lines = [line.strip(" -•") for line in block.splitlines() if line.strip()]
        joined = " | ".join(lines)
        year_match = re.search(r"(19|20)\d{2}", joined)
        score_match = re.search(r"((CGPA|GPA|Score|Percentage)\s*[:\-]?\s*[0-9.]+%?)", joined, re.IGNORECASE)
        entries.append(
            EducationEntry(
                institution=lines[0] if lines else None,
                degree=lines[1] if len(lines) > 1 else None,
                year=year_match.group(0) if year_match else None,
                score=score_match.group(0) if score_match else None,
            )
        )
    return entries


def _parse_experience(section_text: str) -> list[ExperienceEntry]:
    entries = []
    blocks = [block.strip() for block in re.split(r"\n{2,}", section_text) if block.strip()]
    for block in blocks:
        lines = [line.strip(" -•") for line in block.splitlines() if line.strip()]
        duration_match = re.search(
            r"((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\s*[-–]\s*(Present|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}))",
            block,
            re.IGNORECASE,
        )
        entries.append(
            ExperienceEntry(
                company=lines[0] if lines else None,
                role=lines[1] if len(lines) > 1 else None,
                duration=duration_match.group(0) if duration_match else (lines[2] if len(lines) > 2 else None),
                description=" ".join(lines[2:]) if len(lines) > 2 else (" ".join(lines[1:]) if len(lines) > 1 else None),
            )
        )
    return entries


def _parse_projects(section_text: str) -> list[ProjectEntry]:
    entries = []
    blocks = [block.strip() for block in re.split(r"\n{2,}", section_text) if block.strip()]
    for block in blocks:
        lines = [line.strip(" -•") for line in block.splitlines() if line.strip()]
        description = " ".join(lines[1:]) if len(lines) > 1 else ""
        entries.append(
            ProjectEntry(
                title=lines[0] if lines else None,
                description=description or None,
                tech_stack=extract_skills_from_text(block),
            )
        )
    return entries


def _parse_certifications(section_text: str) -> list[str]:
    return [line.strip(" -•") for line in section_text.splitlines() if line.strip()]


def parse_resume_content(text: str) -> ParsedResume:
    sections = extract_sections(text)
    contacts = extract_contact_info(text)
    detected_skills = extract_skills_from_text(f"{sections.get('skills', '')}\n{text}")
    return ParsedResume(
        name=_guess_name(text),
        email=contacts["email"],
        phone=contacts["phone"],
        linkedin=contacts["linkedin"],
        github=contacts["github"],
        cgpa=contacts["cgpa"],
        skills=detected_skills,
        education=_parse_education(sections.get("education", "")),
        experience=_parse_experience(sections.get("experience", "")),
        projects=_parse_projects(sections.get("projects", "")),
        certifications=_parse_certifications(sections.get("certifications", "")),
        sections_found=[section for section in ["skills", "education", "experience", "projects", "certifications"] if sections.get(section)],
    )
