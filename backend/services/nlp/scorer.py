from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from services.nlp.preprocessor import clean_text

ACTION_VERBS = {
    "built",
    "developed",
    "designed",
    "led",
    "optimized",
    "implemented",
    "architected",
    "deployed",
    "created",
    "delivered",
    "improved",
    "scaled",
    "automated",
    "launched",
    "owned",
    "managed",
}


def calculate_skills_score(matched: list[str], total_required: int) -> float:
    return round((len(matched) / max(total_required, 1)) * 100, 2)


def calculate_keyword_score(resume_text: str, jd_text: str) -> float:
    corpus = [clean_text(resume_text), clean_text(jd_text)]
    vectorizer = TfidfVectorizer(ngram_range=(1, 2))
    matrix = vectorizer.fit_transform(corpus)
    score = cosine_similarity(matrix[0:1], matrix[1:2])[0][0] * 100
    return round(score, 2)


def calculate_section_score(sections_found: list[str]) -> float:
    expected_sections = {"skills", "education", "experience", "projects", "certifications"}
    found_sections = {section.lower() for section in sections_found}
    return round((len(expected_sections & found_sections) / len(expected_sections)) * 100, 2)


def calculate_verb_score(resume_text: str) -> float:
    text = clean_text(resume_text)
    hits = sum(1 for verb in ACTION_VERBS if verb in text)
    return round(min(hits / 10, 1) * 100, 2)


def calculate_overall_score(all_scores: dict[str, float]) -> float:
    weighted = (
        all_scores["skills_match"] * 0.35
        + all_scores["keyword_match"] * 0.25
        + all_scores["semantic_similarity"] * 0.20
        + all_scores["section_completeness"] * 0.10
        + all_scores["action_verbs"] * 0.10
    )
    return round(weighted, 2)
