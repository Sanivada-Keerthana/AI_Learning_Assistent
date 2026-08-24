import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import get_settings
from app.database.connection import close_db, connect_db
from app.middleware.exception_handler import general_exception_handler, validation_exception_handler
from app.middleware.logging import logger
from app.routers import (
    achievements,
    auth,
    bookmarks,
    dashboard,
    health,
    notes,
    profile,
    problems,
    progress,
    quiz,
    topics,
    learning_history,
    recommendation,
    ai,
    arrays,
)

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(title=settings.app_name, version=settings.app_version, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

app.include_router(health.router)
app.include_router(achievements.router)
app.include_router(auth.router)
app.include_router(bookmarks.router)
app.include_router(profile.router)
app.include_router(topics.router)
app.include_router(problems.router)
app.include_router(quiz.router)
app.include_router(progress.router)
app.include_router(notes.router)
app.include_router(dashboard.router)
app.include_router(learning_history.router)
app.include_router(recommendation.router)
app.include_router(ai.router)
app.include_router(arrays.router)

logger.info("Adaptive Learning Assistant API initialized")
