from typing import List

from pydantic import BaseModel, ConfigDict


class QuizOption(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    text: str


class QuizQuestion(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    question: str
    options: List[QuizOption]
    correct_answer: str
    explanation: str
    difficulty: str


class QuizSubmissionRequest(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    quiz_id: str | None = None
    topic_id: str | None = None
    answers: dict[str, str]


class QuizSubmissionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    score: int
    total: int
    percentage: float
    passed: bool
    history_id: str


class QuizAttempt(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str | None = None
    user_email: str | None = None
    quiz_id: str | None = None
    topic_id: str | None = None
    score: int
    total: int
    percentage: float
    passed: bool
    started_at: str
    completed_at: str
