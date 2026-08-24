import hashlib
import json
import logging
from typing import Any

from google import genai

from app.config.settings import get_settings


logger = logging.getLogger(__name__)

settings = get_settings()


# ============================================================
# PROFILE SIGNATURE
# ============================================================

def compute_profile_signature(
    profile: dict[str, Any] | None
) -> str:
    """
    Build a stable hash from the personalization-relevant
    fields of a profile.

    This is used by the personalized content caching layer.
    """

    profile = profile or {}

    interests = profile.get("interests") or []

    if isinstance(interests, list):
        interests = sorted(
            str(item)
            for item in interests
        )

    raw = {
        "preferred_language": profile.get(
            "preferred_language"
        ),
        "preferred_programming_language": profile.get(
            "preferred_programming_language"
        ),
        "learning_style": profile.get(
            "learning_style"
        ),
        "difficulty": profile.get(
            "difficulty"
        ),
        "interests": interests,
    }

    serialized = json.dumps(
        raw,
        sort_keys=True,
        ensure_ascii=False,
        default=str,
    )

    return hashlib.sha256(
        serialized.encode("utf-8")
    ).hexdigest()[:32]


# ============================================================
# GEMINI SERVICE
# ============================================================

class GeminiService:

    def __init__(self) -> None:

        self.api_key = settings.gemini_api_key

        self.model_name = settings.gemini_model

        self._client = None

        logger.info(
            "GeminiService initialized with model: %s",
            self.model_name
        )

    # ========================================================
    # CLIENT
    # ========================================================

    @property
    def client(self):

        if self._client is None:

            if not self.api_key:

                logger.warning(
                    "Gemini API key is not configured."
                )

                return None

            try:

                self._client = genai.Client(
                    api_key=self.api_key
                )

                logger.info(
                    "Gemini client initialized successfully."
                )

            except Exception as exc:

                logger.exception(
                    "Failed to initialize Gemini client: %s",
                    exc
                )

                return None

        return self._client

    # ========================================================
    # CONFIGURATION
    # ========================================================

    def _is_configured(self) -> bool:

        return bool(
            self.api_key
            and self.model_name
        )

    # ========================================================
    # GENERIC GEMINI CALL
    # ========================================================

    async def _call_gemini(
        self,
        prompt: str,
        response_schema: dict[str, Any] | None = None,
        temperature: float = 0.7,
        max_output_tokens: int = 2048,
        retries: int = 1,
    ) -> dict[str, Any] | None:

        # ----------------------------------------------------
        # Check configuration
        # ----------------------------------------------------

        if not self._is_configured():

            logger.info(
                "Gemini API key not configured; "
                "skipping generation."
            )

            return None

        client = self.client

        if client is None:

            logger.warning(
                "Gemini client is unavailable."
            )

            return None

        # ----------------------------------------------------
        # Try Gemini
        # ----------------------------------------------------

        for attempt in range(retries + 1):

            try:

                full_prompt = prompt

                # --------------------------------------------
                # Add JSON schema instruction
                # --------------------------------------------

                if response_schema:

                    schema_hint = json.dumps(
                        response_schema,
                        ensure_ascii=False
                    )

                    full_prompt = (
                        f"{prompt}\n\n"
                        "IMPORTANT:\n"
                        "Return ONLY valid JSON.\n"
                        "Do not use markdown.\n"
                        "Do not use ```json fences.\n"
                        "Do not add explanations outside the JSON.\n"
                        "The JSON should follow this structure:\n"
                        f"{schema_hint}"
                    )

                # --------------------------------------------
                # Current Google GenAI SDK
                # --------------------------------------------

                response = client.models.generate_content(
                    model=self.model_name,
                    contents=full_prompt,
                    config={
                        "temperature": temperature,
                        "max_output_tokens": max_output_tokens,
                    },
                )

                text = getattr(
                    response,
                    "text",
                    None
                )

                if not text:

                    logger.warning(
                        "Gemini returned empty text."
                    )

                    return None

                cleaned = text.strip()

                # --------------------------------------------
                # Remove markdown fences if Gemini returns them
                # --------------------------------------------

                if cleaned.startswith("```json"):

                    cleaned = cleaned[
                        len("```json"):
                    ].strip()

                elif cleaned.startswith("```"):

                    cleaned = cleaned[
                        len("```"):
                    ].strip()

                if cleaned.endswith("```"):

                    cleaned = cleaned[
                        :-3
                    ].strip()

                # --------------------------------------------
                # Parse JSON
                # --------------------------------------------

                try:

                    result = json.loads(
                        cleaned
                    )

                except json.JSONDecodeError:

                    logger.warning(
                        "Gemini returned non-JSON output "
                        "(attempt %d).",
                        attempt + 1
                    )

                    if attempt < retries:
                        continue

                    return None

                # --------------------------------------------
                # Validate response
                # --------------------------------------------

                if self._validate_response(
                    result,
                    response_schema
                ):

                    logger.info(
                        "Gemini call succeeded."
                    )

                    return result

                logger.warning(
                    "Gemini response failed validation "
                    "(attempt %d).",
                    attempt + 1
                )

                if attempt < retries:
                    continue

                return None

            except Exception as exc:

                logger.warning(
                    "Gemini call failed "
                    "(attempt %d): %s",
                    attempt + 1,
                    exc,
                )

                if attempt < retries:
                    continue

                return None

        return None

    # ========================================================
    # RESPONSE VALIDATION
    # ========================================================

    @staticmethod
    def _validate_response(
        result: dict[str, Any],
        schema: dict[str, Any] | None
    ) -> bool:

        if not isinstance(
            result,
            dict
        ):
            return False

        if not schema:
            return True

        for key in _walk_required_keys(
            schema
        ):

            if key not in result:

                return False

        return True

    # ========================================================
    # PROFILE CONTEXT
    # ========================================================

    @staticmethod
    def _profile_context(
        profile: dict[str, Any] | None
    ) -> str:

        profile = profile or {}

        interests = profile.get(
            "interests"
        ) or []

        if isinstance(
            interests,
            list
        ):

            interests_str = (
                ", ".join(
                    str(item)
                    for item in interests
                )
                if interests
                else "None"
            )

        else:

            interests_str = str(
                interests
            )

        return (
            f"Student name: "
            f"{profile.get('name', 'learner')}\n"

            f"Preferred language: "
            f"{profile.get('preferred_language', 'English')}\n"

            f"Preferred programming language: "
            f"{profile.get('preferred_programming_language', 'Python')}\n"

            f"Learning style: "
            f"{profile.get('learning_style', 'Visual')}\n"

            f"Difficulty: "
            f"{profile.get('difficulty', 'Beginner')}\n"

            f"Interests: "
            f"{interests_str}\n"
        )

    # ========================================================
    # LEARNING STYLE GUIDANCE
    # ========================================================

    @staticmethod
    def _style_guidance(
        learning_style: str
    ) -> str:

        style = (
            learning_style or "Visual"
        ).lower()

        if style in (
            "visual",
            "animation",
            "animations",
            "visualization",
        ):

            return (
                "Generate concise explanations with strong "
                "visual descriptions and step-by-step "
                "demonstrations. Favor animation-oriented "
                "teaching messages."
            )

        if style == "text":

            return (
                "Generate structured definitions, clear "
                "examples, and detailed notes. Prioritize "
                "textual clarity."
            )

        if style in (
            "story",
            "story based",
            "story-based",
        ):

            return (
                "Generate narrative-driven explanations "
                "with storytelling analogies. Present "
                "concepts as a journey."
            )

        if style in (
            "hands",
            "hands-on",
            "practical",
        ):

            return (
                "Generate hands-on, practical guidance with "
                "concrete examples and actionable steps."
            )

        return (
            "Generate balanced text and visualization "
            "explanations."
        )

    # ========================================================
    # DIFFICULTY GUIDANCE
    # ========================================================

    @staticmethod
    def _difficulty_guidance(
        difficulty: str
    ) -> str:

        diff = (
            difficulty or "Beginner"
        ).lower()

        if diff in (
            "beginner",
            "easy",
        ):

            return (
                "Use simple language, basic examples, and "
                "fewer technical terms. Explain every "
                "concept from the ground up."
            )

        if diff in (
            "intermediate",
            "medium",
        ):

            return (
                "Use normal technical terminology, include "
                "implementation details, and provide "
                "complexity reasoning."
            )

        if diff in (
            "advanced",
            "hard",
        ):

            return (
                "Cover optimizations, edge cases, tradeoffs, "
                "and deeper reasoning. Assume familiarity "
                "with basic DSA concepts."
            )

        return (
            "Use simple language with basic examples."
        )

    # ========================================================
    # ARRAY LESSON
    # ========================================================

    async def generate_array_lesson(
        self,
        profile: dict[str, Any] | None,
        recent_quiz_score: float | None = None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        style = self._style_guidance(
            profile.get(
                "learning_style",
                "Visual"
            )
        )

        diff_guide = self._difficulty_guidance(
            profile.get(
                "difficulty",
                "Beginner"
            )
        )

        quiz_ctx = ""

        if recent_quiz_score is not None:

            quiz_ctx = (
                f"Recent quiz score: "
                f"{recent_quiz_score}%.\n"
            )

        prompt = f"""
You are a patient DSA tutor.

Teach Arrays to this student according to
their profile.

Student profile:
{self._profile_context(profile)}

Current topic:
Arrays

Teaching guidelines:
{style}

{diff_guide}

{quiz_ctx}

IMPORTANT:
Do NOT compute algorithm results or generate
dry-run numerical values.

Focus on:
- teaching
- explanation
- personalized analogies
- conceptual understanding

Generate structured JSON.

For "sections", cover these 14 topics:

1. What is an array?
2. Why arrays are useful
3. Indexing
4. Memory/storage intuition
5. Access
6. Traversal
7. Searching
8. Updating
9. Insertion concept
10. Deletion concept
11. Common operations
12. Time complexity
13. Common mistakes
14. Real-world use cases

Use the student's interests to create
intuitive analogies where natural.

Do NOT force analogies into every sentence.
"""

        schema = {
            "title": "string",
            "introduction": "string",
            "what_is_array": "string",
            "why_use_arrays": "string",
            "real_world_analogy": "string",
            "key_concepts": ["string"],
            "sections": [
                {
                    "id": "string",
                    "title": "string",
                    "content": "string",
                    "example": "string",
                    "order": 1,
                }
            ],
            "common_mistakes": ["string"],
            "summary": "string",
            "avatar_messages": [
                {
                    "trigger": "string",
                    "message": "string",
                    "state": "string",
                }
            ],
            "estimated_time_minutes": 15,
            "content_version": 1,
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.7,
            max_output_tokens=4096,
        )

    # ========================================================
    # ARRAY EXAMPLES
    # ========================================================

    async def generate_array_examples(
        self,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        style = self._style_guidance(
            profile.get(
                "learning_style",
                "Visual"
            )
        )

        diff_guide = self._difficulty_guidance(
            profile.get(
                "difficulty",
                "Beginner"
            )
        )

        prompt = f"""
You are a DSA tutor.

Generate personalized array examples
for this student.

Student profile:
{self._profile_context(profile)}

Current topic:
Arrays

Teaching guidelines:
{style}

{diff_guide}

IMPORTANT:
Only provide example descriptions
and explanations.

Do NOT compute final numerical results
for the student to verify.

Use the student's interests naturally
where helpful.
"""

        schema = {
            "examples": [
                {
                    "title": "string",
                    "description": "string",
                    "input": "string",
                    "language": "string",
                    "code": "string",
                    "expected_behavior": "string",
                }
            ],
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.6,
            max_output_tokens=3072,
        )

    # ========================================================
    # ARRAY NOTES
    # ========================================================

    async def generate_array_notes(
        self,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        style = self._style_guidance(
            profile.get(
                "learning_style",
                "Visual"
            )
        )

        prompt = f"""
You are a DSA tutor.

Generate concise personalized study
notes for Arrays.

Student profile:
{self._profile_context(profile)}

Teaching guidelines:
{style}

IMPORTANT:
These notes should be concise and accurate.

Do NOT invent algorithm results.
"""

        schema = {
            "title": "string",
            "summary": "string",
            "key_points": ["string"],
            "complexities": ["string"],
            "common_mistakes": ["string"],
            "interview_tips": ["string"],
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.5,
            max_output_tokens=2048,
        )

    # ========================================================
    # ARRAY QUIZ
    # ========================================================

    async def generate_array_quiz(
        self,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        diff_guide = self._difficulty_guidance(
            profile.get(
                "difficulty",
                "Beginner"
            )
        )

        prompt = f"""
You are a DSA tutor.

Generate a 5-question multiple-choice
quiz on Arrays tuned to this student.

Student profile:
{self._profile_context(profile)}

Teaching guidelines:
{diff_guide}

Each question must have exactly
4 options labeled a, b, c, d.

Each question must have one
correct_answer.

The correct_answer must be the
option id.

Provide an explanation for each answer.

Do not show the correct answer
until the student responds.
"""

        schema = {
            "quiz_id": "string",
            "topic_id": "string",
            "title": "string",
            "difficulty": "string",
            "questions": [
                {
                    "id": "string",
                    "question": "string",
                    "options": [
                        {
                            "id": "a",
                            "text": "string"
                        },
                        {
                            "id": "b",
                            "text": "string"
                        },
                        {
                            "id": "c",
                            "text": "string"
                        },
                        {
                            "id": "d",
                            "text": "string"
                        },
                    ],
                    "correct_answer": "a",
                    "explanation": "string",
                    "difficulty": "string",
                }
            ],
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.5,
            max_output_tokens=3072,
        )

    # ========================================================
    # AVATAR MESSAGES
    # ========================================================

    async def generate_avatar_messages(
        self,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        prompt = f"""
You are a friendly AI tutor avatar.

Generate contextual greeting and
encouragement messages for this student.

Student profile:
{self._profile_context(profile)}

Generate messages for these triggers:

- greeting
- introduction
- explaining
- thinking
- pointing
- encouraging
- happy
- celebrating

Each message should be:
- short
- warm
- encouraging

Use the student's name naturally.
"""

        schema = {
            "messages": [
                {
                    "trigger": "string",
                    "message": "string",
                    "state": "string"
                }
            ],
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.6,
            max_output_tokens=2048,
        )

    # ========================================================
    # ARRAY TEACH BACK
    # ========================================================

    async def evaluate_teach_back(
        self,
        profile: dict[str, Any] | None,
        student_explanation: str,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        style = self._style_guidance(
            profile.get(
                "learning_style",
                "Visual"
            )
        )

        prompt = f"""
You are a patient DSA tutor.

Evaluate the student's teach-back
explanation of Arrays using semantic
understanding.

Do NOT rely on simple keyword counting.

Use the core Array concepts as grounding.

Student profile:
{self._profile_context(profile)}

Teaching guidelines:
{style}

Student explanation:
{student_explanation}

Evaluate understanding, not grammar.

Score from 0-100.
"""

        schema = {
            "score": 85,
            "understood": True,
            "strengths": ["string"],
            "missing_concepts": ["string"],
            "misconceptions": ["string"],
            "feedback": "string",
            "next_action": "string",
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.5,
            max_output_tokens=2048,
        )

    # ========================================================
    # PROBLEM TEACHING
    # ========================================================

    async def generate_problem_teaching(
        self,
        problem: dict[str, Any] | None,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        problem = problem or {}
        profile = profile or {}

        style = self._style_guidance(
            profile.get(
                "learning_style",
                "Visual"
            )
        )

        diff_guide = self._difficulty_guidance(
            profile.get(
                "difficulty",
                "Beginner"
            )
        )

        prompt = f"""
You are an adaptive DSA tutor.

Teach the student HOW TO THINK
about this problem.

Do NOT provide final code.

Problem:
{problem.get('title', 'Untitled')}

Statement:
{problem.get('problem_statement', '')}

Constraints:
{' | '.join(problem.get('constraints', []))}

Student profile:
{self._profile_context(profile)}

Teaching guidelines:
{style}

{diff_guide}

IMPORTANT:
Do NOT invent algorithm results
or dry-run values.

The application calculates those
deterministically.
"""

        schema = {
            "problem_understanding": "string",
            "what_is_given": "string",
            "what_is_required": "string",
            "constraints_analysis": "string",
            "thinking_process": "string",
            "pattern_recognition": "string",
            "brute_force": "string",
            "brute_force_complexity": "string",
            "why_brute_force_is_not_ideal": "string",
            "optimal_approach": "string",
            "algorithm": "string",
            "time_complexity": "string",
            "space_complexity": "string",
            "common_mistakes": ["string"],
            "interview_tips": ["string"],
            "real_world_analogy": "string",
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.6,
            max_output_tokens=4096,
        )

    # ========================================================
    # PROBLEM CODE
    # ========================================================

    async def generate_problem_code(
        self,
        problem: dict[str, Any] | None,
        language: str,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        problem = problem or {}
        profile = profile or {}

        diff_guide = self._difficulty_guidance(
            profile.get(
                "difficulty",
                "Beginner"
            )
        )

        prompt = f"""
You are a DSA tutor.

Generate a complete clean solution
in {language}.

Problem:
{problem.get('title', 'Untitled')}

Statement:
{problem.get('problem_statement', '')}

Algorithm:
{problem.get('algorithm', '')}

Student profile:
{self._profile_context(profile)}

Teaching guidelines:
{diff_guide}

Provide:
- code
- brief explanation
- time complexity
- space complexity
"""

        schema = {
            "code": "string",
            "explanation": "string",
            "time_complexity": "string",
            "space_complexity": "string",
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.4,
            max_output_tokens=4096,
        )

    # ========================================================
    # PROBLEM NOTES
    # ========================================================

    async def generate_problem_notes(
        self,
        problem: dict[str, Any] | None,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        problem = problem or {}
        profile = profile or {}

        style = self._style_guidance(
            profile.get(
                "learning_style",
                "Visual"
            )
        )

        prompt = f"""
You are a DSA tutor.

Generate concise personalized study
notes for this problem.

Problem:
{problem.get('title', 'Untitled')}

Algorithm:
{problem.get('algorithm', '')}

Student profile:
{self._profile_context(profile)}

Teaching guidelines:
{style}

IMPORTANT:
These notes must be accurate.

Do NOT invent algorithm results.
"""

        schema = {
            "title": "string",
            "summary": "string",
            "key_points": ["string"],
            "algorithm_steps": ["string"],
            "complexity": "string",
            "common_mistakes": ["string"],
            "quick_recall": "string",
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.5,
            max_output_tokens=2048,
        )

    # ========================================================
    # PROBLEM QUIZ
    # ========================================================

    async def generate_problem_quiz(
        self,
        problem: dict[str, Any] | None,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        problem = problem or {}
        profile = profile or {}

        diff_guide = self._difficulty_guidance(
            profile.get(
                "difficulty",
                "Beginner"
            )
        )

        prompt = f"""
You are a DSA tutor.

Generate a 3-question multiple-choice
quiz about this problem's approach
and complexity.

Problem:
{problem.get('title', 'Untitled')}

Algorithm:
{problem.get('algorithm', '')}

Student profile:
{self._profile_context(profile)}

Teaching guidelines:
{diff_guide}

Each question must have exactly
4 options labeled a, b, c, d.

Each question must have one
correct_answer.
"""

        schema = {
            "quiz_id": "string",
            "topic_id": "string",
            "title": "string",
            "difficulty": "string",
            "questions": [
                {
                    "id": "string",
                    "question": "string",
                    "options": [
                        {
                            "id": "a",
                            "text": "string"
                        },
                        {
                            "id": "b",
                            "text": "string"
                        },
                        {
                            "id": "c",
                            "text": "string"
                        },
                        {
                            "id": "d",
                            "text": "string"
                        },
                    ],
                    "correct_answer": "a",
                    "explanation": "string",
                    "difficulty": "string",
                }
            ],
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.5,
            max_output_tokens=2048,
        )

    # ========================================================
    # PROGRESSIVE HINTS
    # ========================================================

    async def generate_progressive_hints(
        self,
        problem: dict[str, Any] | None,
        profile: dict[str, Any] | None,
        attempt_hint: int = 1,
    ) -> dict[str, Any] | None:

        problem = problem or {}
        profile = profile or {}

        style = self._style_guidance(
            profile.get(
                "learning_style",
                "Visual"
            )
        )

        prompt = f"""
You are a DSA tutor.

Generate a progressive hint
for this problem.

This is hint #{attempt_hint}.

Hint levels:

1 = conceptual
2 = algorithmic
3 = implementation

Do NOT reveal the full solution.

Problem:
{problem.get('title', 'Untitled')}

Algorithm:
{problem.get('algorithm', '')}

Student profile:
{self._profile_context(profile)}

Teaching guidelines:
{style}
"""

        schema = {
            "hint": "string",
            "hint_number": 1,
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.5,
            max_output_tokens=1024,
        )

    # ========================================================
    # PROBLEM TEACH BACK
    # ========================================================

    async def evaluate_problem_teach_back(
        self,
        problem: dict[str, Any] | None,
        profile: dict[str, Any] | None,
        student_explanation: str,
    ) -> dict[str, Any] | None:

        problem = problem or {}
        profile = profile or {}

        prompt = f"""
You are a DSA tutor.

Evaluate the student's explanation
of their problem-solving approach.

Problem:
{problem.get('title', 'Untitled')}

Algorithm:
{problem.get('algorithm', '')}

Student profile:
{self._profile_context(profile)}

Student explanation:
{student_explanation}

Evaluate understanding of:
- algorithm
- complexity
- edge cases

Score 0-100.
"""

        schema = {
            "score": 85,
            "understood": True,
            "strengths": ["string"],
            "missing_concepts": ["string"],
            "misconceptions": ["string"],
            "feedback": "string",
            "next_action": "string",
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.5,
            max_output_tokens=2048,
        )

    # ========================================================
    # RECOMMENDATION
    # ========================================================

    async def refine_recommendation(
        self,
        adaptive_decision: dict[str, Any],
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        prompt = (
            "Refine the following adaptive learning "
            "recommendation into a short, encouraging "
            "message for the student.\n"

            f"Adaptive decision: "
            f"{json.dumps(adaptive_decision)}\n"

            f"Student name: "
            f"{profile.get('name', 'learner')}\n"

            f"Student difficulty level: "
            f"{profile.get('difficulty', 'Beginner')}\n"
        )

        schema = {
            "title": "string",
            "description": "string",
            "action": "string",
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # EXPLAIN TOPIC
    # ========================================================

    async def explain_topic(
        self,
        topic: dict[str, Any],
        profile: dict[str, Any] | None,
        learning_history: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        learning_history = (
            learning_history or []
        )

        recent_accuracy = 0.0

        if learning_history:

            scores = [
                item.get("score", 0)
                for item in learning_history
                if isinstance(item, dict)
            ]

            if scores:

                recent_accuracy = (
                    sum(scores)
                    / len(scores)
                )

        prompt = (
            "You are an adaptive DSA tutor. "
            "Personalize the explanation "
            "for the topic below.\n"

            f"Topic: {topic.get('title')}\n"

            f"Definition: "
            f"{topic.get('definition')}\n"

            f"Why it matters: "
            f"{topic.get('why_it_matters')}\n"

            f"Intuition: "
            f"{topic.get('intuition')}\n"

            f"Real-world example: "
            f"{topic.get('real_world_example')}\n"

            f"Student programming language: "
            f"{profile.get('preferred_programming_language', 'Python')}\n"

            f"Student difficulty level: "
            f"{profile.get('difficulty', 'Beginner')}\n"

            f"Student learning style: "
            f"{profile.get('learning_style', 'balanced')}\n"

            f"Student preferred language: "
            f"{profile.get('preferred_language', 'English')}\n"

            f"Recent quiz accuracy: "
            f"{recent_accuracy:.0%}\n"
        )

        schema = {
            "definition": "string",
            "simple_explanation": "string",
            "intuition": "string",
            "analogy": "string",
            "example": "string",
            "key_points": ["string"],
            "common_mistakes": ["string"],
            "check_understanding_questions": ["string"],
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # EXPLAIN PROBLEM
    # ========================================================

    async def explain_problem(
        self,
        problem: dict[str, Any],
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        prompt = (
            "You are an adaptive DSA tutor. "
            "Teach the student HOW TO THINK "
            "about this problem. "
            "Do not give final code.\n"

            f"Problem: "
            f"{problem.get('title')}\n"

            f"Statement: "
            f"{problem.get('problem_statement')}\n"

            f"Constraints: "
            f"{', '.join(problem.get('constraints', []))}\n"

            f"Student programming language: "
            f"{profile.get('preferred_programming_language', 'Python')}\n"

            f"Student difficulty level: "
            f"{profile.get('difficulty', 'Beginner')}\n"
        )

        schema = {
            "problem_understanding": "string",
            "what_is_given": "string",
            "what_is_required": "string",
            "constraints_analysis": "string",
            "thinking_process": "string",
            "pattern_recognition": "string",
            "brute_force": "string",
            "brute_force_complexity": "string",
            "why_brute_force_is_not_ideal": "string",
            "optimal_approach": "string",
            "algorithm": "string",
            "dry_run": ["string"],
            "time_complexity": "string",
            "space_complexity": "string",
            "common_mistakes": ["string"],
            "interview_tips": ["string"],
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # GENERATE CODE
    # ========================================================

    async def generate_code(
        self,
        problem: dict[str, Any],
        language: str,
        approach: str,
    ) -> dict[str, Any] | None:

        prompt = (
            f"Generate {approach} solution code "
            f"for the following DSA problem "
            f"in {language}. "

            "Return code with explanation "
            "and complexity.\n"

            f"Problem: "
            f"{problem.get('title')}\n"

            f"Statement: "
            f"{problem.get('problem_statement')}\n"

            f"Algorithm: "
            f"{problem.get('algorithm')}\n"
        )

        schema = {
            "code": "string",
            "explanation": "string",
            "time_complexity": "string",
            "space_complexity": "string",
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # GENERATE NOTES
    # ========================================================

    async def generate_notes(
        self,
        topic: dict[str, Any] | None,
        problem: dict[str, Any] | None,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        source = (
            topic
            or problem
            or {}
        )

        prompt = (
            "Generate concise study notes "
            "for the following DSA content, "
            "adapted to the student's "
            "learning style.\n"

            f"Title: "
            f"{source.get('title')}\n"

            f"Content: "
            f"{source.get('problem_statement') }"
            "or source.get('definition') or ''}\n"

            f"Algorithm: "
            f"{source.get('algorithm')}\n"

            f"Student learning style: "
            f"{profile.get('learning_style', 'balanced')}\n"

            f"Student difficulty level: "
            f"{profile.get('difficulty', 'Beginner')}\n"
        )

        schema = {
            "title": "string",
            "summary": "string",
            "key_concepts": ["string"],
            "algorithm": "string",
            "pseudocode": "string",
            "complexity": "string",
            "common_mistakes": ["string"],
            "revision_points": ["string"],
            "quick_recall": "string",
            "revision_checklist": ["string"],
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # GENERATE QUIZ
    # ========================================================

    async def generate_quiz(
        self,
        topic: dict[str, Any],
        difficulty: str,
        count: int = 5,
        profile: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        prompt = (
            f"Generate a {difficulty} quiz "
            f"with {count} questions "
            "for the topic below. "

            "Each question must have "
            "exactly 4 options and "
            "one correct answer.\n"

            f"Topic: "
            f"{topic.get('title')}\n"

            f"Content: "
            f"{topic.get('definition')}\n"

            f"Student programming language: "
            f"{profile.get('preferred_programming_language', 'Python')}\n"
        )

        schema = {
            "quiz_id": "string",
            "topic_id": "string",
            "title": "string",
            "difficulty": "string",
            "questions": [
                {
                    "id": "string",
                    "question": "string",
                    "options": [
                        {
                            "id": "a",
                            "text": "string"
                        },
                        {
                            "id": "b",
                            "text": "string"
                        },
                        {
                            "id": "c",
                            "text": "string"
                        },
                        {
                            "id": "d",
                            "text": "string"
                        },
                    ],
                    "correct_answer": "a",
                    "explanation": "string",
                    "difficulty": "string",
                }
            ],
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # GENERATE ALGORITHM
    # ========================================================

    async def generate_algorithm(
        self,
        problem: dict[str, Any],
    ) -> dict[str, Any] | None:

        prompt = (
            "Generate a clear algorithm "
            "explanation for the following "
            "DSA problem.\n"

            f"Problem: "
            f"{problem.get('title')}\n"

            f"Statement: "
            f"{problem.get('problem_statement')}\n"

            f"Optimal approach: "
            f"{problem.get('optimal_approach')}\n"
        )

        schema = {
            "algorithm_title": "string",
            "steps": ["string"],
            "pseudocode": "string",
            "complexity": "string",
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # GENERATE DRY RUN
    # ========================================================

    async def generate_dry_run(
        self,
        problem: dict[str, Any],
        custom_input: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:

        input_info = (
            json.dumps(custom_input)
            if custom_input
            else "default example"
        )

        prompt = (
            "Generate a step-by-step "
            "dry run for the following "
            "DSA problem using the given input. "

            "Return structured steps with "
            "step number, state, action, "
            "and message.\n"

            f"Problem: "
            f"{problem.get('title')}\n"

            f"Algorithm: "
            f"{problem.get('algorithm')}\n"

            f"Input: "
            f"{input_info}\n"
        )

        schema = {
            "type": "string",
            "steps": [
                {
                    "step": 1,
                    "action": "string",
                    "message": "string",
                }
            ],
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # VISUALIZATION STEPS
    # ========================================================

    async def generate_visualization_steps(
        self,
        problem: dict[str, Any],
        custom_input: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:

        input_info = (
            json.dumps(custom_input)
            if custom_input
            else "default example"
        )

        prompt = (
            "Generate structured "
            "visualization steps for the "
            "following DSA problem using "
            "the given input. "

            "Return only structured state data. "

            "Do NOT return React or HTML code.\n"

            f"Problem: "
            f"{problem.get('title')}\n"

            f"Algorithm: "
            f"{problem.get('algorithm')}\n"

            f"Input: "
            f"{input_info}\n"
        )

        schema = {
            "type": "string",
            "steps": [
                {
                    "step": 1,
                    "action": "string",
                    "message": "string",
                }
            ],
        }

        return await self._call_gemini(
            prompt,
            schema
        )

    # ========================================================
    # AI TUTOR CHAT
    # ========================================================

    async def chat_with_tutor(
        self,
        student_message: str,
        topic_id: str | None,
        problem_id: str | None,
        profile: dict[str, Any] | None,
        conversation_history: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any] | None:

        profile = profile or {}
        conversation_history = conversation_history or []

        history_text = ""
        if conversation_history:
            entries = []
            for entry in conversation_history[-10:]:
                role = entry.get("role", "user")
                text = entry.get("text", "")
                entries.append(f"[{role}] {text}")
            history_text = "Conversation history:\n" + "\n".join(entries) + "\n"

        prompt = f"""
You are a friendly, patient AI DSA tutor avatar named Ava.

Respond to the student's question in a helpful, conversational way.

Use the student's profile to personalize your tone and analogies.

{self._profile_context(profile)}

Current context:
- Topic: {topic_id or "Arrays"}
- Problem: {problem_id or "General"}
- Language: {profile.get('preferred_language', 'English')}
- Learning style: {profile.get('learning_style', 'Visual')}
- Difficulty: {profile.get('difficulty', 'Beginner')}

{history_text}
Student: {student_message}

Respond with structured JSON.
"""

        schema = {
            "reply": "string",
            "state": "string",
            "suggestions": ["string"],
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.7,
            max_output_tokens=2048,
        )

    # ========================================================
    # REGENERATE LESSON (for struggling students)
    # ========================================================

    async def regenerate_array_lesson(
        self,
        profile: dict[str, Any] | None,
        previous_content: dict[str, Any] | None,
        quiz_score: float | None,
        teach_back_score: float | None,
        teach_back_feedback: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}
        previous_content = previous_content or {}
        teach_back_feedback = teach_back_feedback or {}

        weaknesses = teach_back_feedback.get("missing_concepts", [])
        misconceptions = teach_back_feedback.get("misconceptions", [])

        prompt = f"""
You are a patient DSA tutor.

The student struggled with Arrays. Generate a NEW, DIFFERENT explanation
that addresses their specific weaknesses.

Do NOT repeat the previous explanation verbatim.

Use a different analogy and simpler language.

Student profile:
{self._profile_context(profile)}

Previous quiz score: {quiz_score or "N/A"}
Previous teach-back score: {teach_back_score or "N/A"}

Weaknesses identified:
{chr(10).join(weaknesses) if weaknesses else "None identified"}

Misconceptions:
{chr(10).join(misconceptions) if misconceptions else "None identified"}

Previous explanation (for reference, do NOT repeat):
{previous_content.get('summary', previous_content.get('what_is_array', ''))}

IMPORTANT:
- Use a simpler, more concrete analogy
- Break concepts into smaller chunks
- Include more examples
- Focus on the weak areas
- Use step-by-step approach

Generate structured JSON with the same schema as the original lesson.
"""

        style = self._style_guidance(
            profile.get("learning_style", "Visual")
        )

        diff_guide = self._difficulty_guidance(
            profile.get("difficulty", "Beginner")
        )

        prompt += f"""
Teaching guidelines: {style}
Difficulty guidance: {diff_guide}
"""

        schema = {
            "title": "string",
            "introduction": "string",
            "what_is_array": "string",
            "why_use_arrays": "string",
            "real_world_analogy": "string",
            "key_concepts": ["string"],
            "sections": [
                {
                    "id": "string",
                    "title": "string",
                    "content": "string",
                    "example": "string",
                    "order": 1,
                }
            ],
            "common_mistakes": ["string"],
            "summary": "string",
            "estimated_time_minutes": 15,
        }

        return await self._call_gemini(
            prompt,
            schema,
            temperature=0.8,
            max_output_tokens=4096,
        )

    # ========================================================
    # LEARNING HISTORY
    # ========================================================

    async def evaluate_teach_back_legacy(
        self,
        topic: dict[str, Any],
        student_explanation: str,
        profile: dict[str, Any] | None,
    ) -> dict[str, Any] | None:

        profile = profile or {}

        prompt = (
            "You are an adaptive DSA tutor. "
            "Evaluate the student's teach-back "
            "explanation of a topic using semantic "
            "understanding. "

            "Do not rely on simple keyword counting. "
            "Use the topic content as grounding.\n"

            f"Topic: "
            f"{topic.get('title')}\n"

            f"Definition: "
            f"{topic.get('definition')}\n"

            f"Key points: "
            f"{', '.join(topic.get('interview_tips', []) + topic.get('common_mistakes', []))}\n"

            f"Student explanation: "
            f"{student_explanation}\n"

            f"Student programming language: "
            f"{profile.get('preferred_programming_language', 'Python')}\n"
        )

        schema = {
            "score": 85,
            "understanding_level": "GOOD",
            "concept_understanding": "string",
            "algorithm_understanding": "string",
            "correct_points": ["string"],
            "missing_concepts": ["string"],
            "incorrect_concepts": ["string"],
            "strengths": "string",
            "weaknesses": "string",
            "clarity": "string",
            "feedback": "string",
            "recommendation": "string",
        }

        return await self._call_gemini(
            prompt,
            schema
        )


# ============================================================
# SCHEMA HELPER
# ============================================================

def _walk_required_keys(
    schema: dict[str, Any]
) -> list[str]:

    keys: list[str] = []

    for key, value in schema.items():

        if isinstance(
            value,
            str
        ) and value == "string":

            keys.append(key)

        elif isinstance(
            value,
            list
        ):

            keys.append(key)

        elif isinstance(
            value,
            dict
        ):

            keys.append(key)

    return keys


# ============================================================
# SINGLETON
# ============================================================

gemini_service = GeminiService()