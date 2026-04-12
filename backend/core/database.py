from contextlib import asynccontextmanager

from beanie import init_beanie
from fastapi import FastAPI
from motor.motor_asyncio import AsyncIOMotorClient

from config import get_settings
from models.analysis import Analysis
from models.jd import JobDescription
from models.resume import Resume
from models.user import User
from services.nlp.preprocessor import load_nlp_resources
from services.nlp.semantic import load_sentence_model


async def connect_to_mongo(app: FastAPI) -> None:
    settings = get_settings()
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    await init_beanie(
        database=client[settings.DB_NAME],
        document_models=[User, Resume, JobDescription, Analysis],
    )
    app.state.mongo_client = client
    app.state.mongo_db = client[settings.DB_NAME]
    app.state.mongo_ready = True
    await load_nlp_resources()
    await load_sentence_model()


async def disconnect_from_mongo(app: FastAPI) -> None:
    client = getattr(app.state, "mongo_client", None)
    if client is not None:
        client.close()
    app.state.mongo_ready = False


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo(app)
    try:
        yield
    finally:
        await disconnect_from_mongo(app)
