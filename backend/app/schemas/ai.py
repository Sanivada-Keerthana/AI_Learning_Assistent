from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class TopicExplanationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    definition: str
    simple_explanation: str
    intuition: str
    analogy: str
    example: str
    key_points: List[str]
    common_mistakes: List[str]
    check_understanding_questions: List[str]


class ProblemUnderstandingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    problem_understanding: str
    what_is_given: str
    what_is_required: str
    constraints_analysis: str
    thinking_process: str
    pattern_recognition: str
    brute_force: str
    brute_force_complexity: str
    why_brute_force_is_not_ideal: str
    optimal_approach: str
    algorithm: str
    dry_run: List[str]
    time_complexity: str
    space_complexity: str
    common_mistakes: List[str]
    interview_tips: List[str]


class GeneratedCodeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    explanation: str
    time_complexity: str
    space_complexity: str


class GeneratedAlgorithmResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    algorithm_title: str
    steps: List[str]
    pseudocode: str
    complexity: str


class VisualizationStep(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    step: int
    action: str
    message: str


class VisualizationStepsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    type: str
    steps: List[VisualizationStep]


class GeneratedNotesResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    title: str
    summary: str
    key_concepts: List[str]
    algorithm: str
    pseudocode: str
    complexity: str
    common_mistakes: List[str]
    revision_points: List[str]
    quick_recall: str
    revision_checklist: List[str]


class GeneratedQuizQuestion(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    question: str
    options: List[dict]
    correct_answer: str
    explanation: str
    difficulty: str


class GeneratedQuizResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    quiz_id: str
    topic_id: str
    title: str
    difficulty: str
    questions: List[GeneratedQuizQuestion]


class TeachBackEvaluationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    score: int
    understanding_level: str
    concept_understanding: str
    algorithm_understanding: str
    correct_points: List[str]
    missing_concepts: List[str]
    incorrect_concepts: List[str]
    strengths: str
    weaknesses: str
    clarity: str
    feedback: str
    recommendation: str


class AdaptiveDecisionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    state: str
    reason: str
    next_action: str
    recommended_topic: str | None = None
    recommended_problems: List[str] = []
    recommended_difficulty: str | None = None
