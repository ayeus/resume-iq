import asyncio
import re
from typing import Iterable

import nltk
import spacy
from nltk.corpus import stopwords

NLP = None
STOPWORDS: set[str] = set()


async def load_nlp_resources() -> None:
    global NLP, STOPWORDS

    if NLP is None:
        def load_model():
            try:
                return spacy.load("en_core_web_sm")
            except OSError:
                from spacy.cli import download

                download("en_core_web_sm")
                return spacy.load("en_core_web_sm")

        NLP = await asyncio.to_thread(load_model)

    if not STOPWORDS:
        try:
            STOPWORDS = set(stopwords.words("english"))
        except LookupError:
            await asyncio.to_thread(nltk.download, "stopwords")
            await asyncio.to_thread(nltk.download, "punkt")
            STOPWORDS = set(stopwords.words("english"))


def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s.+#/-]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def tokenize(text: str) -> list[str]:
    if NLP is None:
        raise RuntimeError("spaCy model not loaded")
    doc = NLP(clean_text(text))
    return [token.text for token in doc if token.text.strip()]


def remove_stopwords(tokens: Iterable[str]) -> list[str]:
    return [token for token in tokens if token.lower() not in STOPWORDS]


def lemmatize(tokens: Iterable[str]) -> list[str]:
    if NLP is None:
        raise RuntimeError("spaCy model not loaded")
    doc = NLP(" ".join(tokens))
    return [token.lemma_ for token in doc if token.lemma_.strip()]


def get_ngrams(text: str, n: int = 2) -> list[str]:
    tokens = remove_stopwords(tokenize(text))
    if len(tokens) < n:
        return tokens
    return [" ".join(tokens[index : index + n]) for index in range(len(tokens) - n + 1)]
