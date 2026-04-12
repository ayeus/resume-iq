import json
import re
from functools import lru_cache
from pathlib import Path

from services.nlp.preprocessor import clean_text, get_ngrams, tokenize

SKILLS_PATH = Path(__file__).resolve().parents[2] / "data" / "skills_db.json"


@lru_cache
def load_skills_db() -> dict[str, list[str]]:
    with SKILLS_PATH.open("r", encoding="utf-8") as file:
        return json.load(file)


@lru_cache
def load_flat_skills() -> list[str]:
    skills_db = load_skills_db()
    flattened = []
    for values in skills_db.values():
        flattened.extend(values)
    return sorted(set(flattened), key=lambda skill: (-len(skill), skill.lower()))


def _has_standalone_occurrence(source_text: str, skill: str) -> bool:
    pattern = rf"(^|[,\n;\|\-\u2022])\s*{re.escape(skill.lower())}\s*($|[,\n;\|])"
    return re.search(pattern, source_text.lower()) is not None


def _prune_overlapping_skills(skills: list[str], source_text: str) -> list[str]:
    kept: list[str] = []
    normalized_kept: list[str] = []

    for skill in sorted(set(skills), key=lambda item: (-len(clean_text(item.lower())), item.lower())):
        normalized_skill = clean_text(skill.lower())
        overlaps_longer_skill = any(
            normalized_skill != existing
            and len(normalized_skill) >= 3
            and f" {normalized_skill}" in f" {existing}"
            for existing in normalized_kept
        )
        if overlaps_longer_skill and not _has_standalone_occurrence(source_text, normalized_skill):
            continue
        kept.append(skill)
        normalized_kept.append(normalized_skill)

    return sorted(kept, key=str.lower)


def extract_skills_from_text(text: str) -> list[str]:
    normalized_text = clean_text(text)
    tokens = set(tokenize(text))
    ngrams = set(get_ngrams(text, 2) + get_ngrams(text, 3))
    detected = []
    for skill in load_flat_skills():
        normalized_skill = clean_text(skill.lower())
        skill_tokens = set(normalized_skill.split())
        if not normalized_skill:
            continue

        if len(normalized_skill) <= 2 and normalized_skill.isalpha():
            if normalized_skill in tokens:
                detected.append(skill)
            continue

        phrase_pattern = rf"(?<![a-z0-9]){re.escape(normalized_skill)}(?![a-z0-9])"
        if re.search(phrase_pattern, normalized_text) or normalized_skill in ngrams:
            detected.append(skill)
            continue

        if len(skill_tokens) > 1 and skill_tokens.issubset(tokens):
            detected.append(skill)
    return _prune_overlapping_skills(detected, text)


def match_skills(resume_skills: list[str], jd_skills: list[str]) -> dict:
    normalized_resume = {skill.lower(): skill for skill in resume_skills}
    matched = []
    missing = []
    for skill in jd_skills:
        if skill.lower() in normalized_resume:
            matched.append(skill)
        else:
            missing.append(skill)
    match_percentage = round((len(matched) / max(len(jd_skills), 1)) * 100, 2)
    return {
        "matched": matched,
        "missing": missing,
        "match_percentage": match_percentage,
    }
