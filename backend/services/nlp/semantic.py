import asyncio

from sentence_transformers import SentenceTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

MODEL = None


async def load_sentence_model() -> None:
    global MODEL
    if MODEL is not None:
        return

    def loader():
        return SentenceTransformer("all-MiniLM-L6-v2")

    try:
        MODEL = await asyncio.to_thread(loader)
    except Exception:
        MODEL = None


def calculate_semantic_similarity(text1: str, text2: str) -> float:
    if MODEL is not None:
        embeddings = MODEL.encode([text1, text2])
        score = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0] * 100
        return round(float(score), 2)

    fallback_matrix = TfidfVectorizer().fit_transform([text1, text2])
    score = cosine_similarity(fallback_matrix[0:1], fallback_matrix[1:2])[0][0] * 100
    return round(float(score), 2)
