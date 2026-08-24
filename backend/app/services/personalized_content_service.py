"""Service for storing and retrieving personalized AI-generated learning content.

Flow:
  1. Get user profile from DB.
  2. Compute profile signature (hash of personalizable fields).
  3. If stored content exists AND signature matches → return cached.
  4. Else → call Gemini → validate → store → return.
"""
import logging
from datetime import datetime, timezone
from typing import Any

from app.database.connection import get_db
from app.services.gemini_service import GeminiService, compute_profile_signature
from app.services.profile_service import ProfileService

logger = logging.getLogger(__name__)

CONTENT_VERSION = 1


class PersonalizedContentService:
    def __init__(self) -> None:
        self.gemini = GeminiService()
        self.profile_service = ProfileService()

    @property
    def db(self):
        return get_db()

    # ------------------------------------------------------------------
    # Profile helpers
    # ------------------------------------------------------------------

    async def get_user_profile(self, user: dict[str, Any]) -> dict[str, Any] | None:
        """Retrieve the full profile from the DB, merging user document fields."""
        user_id = str(user.get("_id") or user.get("id") or "")
        email = user.get("email") or ""

        profile = None
        try:
            if email:
                profile = await self.profile_service.get_profile(email)
        except Exception as exc:
            logger.warning("Profile fetch failed for %s: %s", email, exc)
            profile = None

        if not profile:
            profile = dict(user)

        name = profile.get("name") or user.get("name", "")
        profile["name"] = name
        return profile

    # ------------------------------------------------------------------
    # Personalized array lesson content
    # ------------------------------------------------------------------

    async def get_or_generate_array_content(
        self,
        user: dict[str, Any],
        force_regenerate: bool = False,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        signature = compute_profile_signature(profile)
        user_id = str(user.get("_id") or user.get("id") or "")

        # Try cache first
        if not force_regenerate:
            cached = await self._fetch_cached_content(user_id, "array_lesson", signature)
            if cached:
                logger.info("AI content loaded from cache for user %s, topic arrays.", user_id)
                return cached["content"]

        # Generate from Gemini
        logger.info("AI content generation started for user %s, topic arrays.", user_id)
        ai_result = await self.gemini.generate_array_lesson(profile)

        if ai_result:
            logger.info("AI content generation successful for user %s.", user_id)
            content = self._normalize_array_content(ai_result)
            await self._store_content(user_id, "array_lesson", signature, content)
            return content

        logger.warning("AI generation returned None; using fallback content.")
        return self._fallback_array_content(profile)

    async def regenerate_array_content(self, user: dict[str, Any]) -> dict[str, Any]:
        return await self.get_or_generate_array_content(user, force_regenerate=True)

    # ------------------------------------------------------------------
    # AI tutor chat
    # ------------------------------------------------------------------

    async def chat_with_tutor(
        self,
        user: dict[str, Any],
        message: str,
        topic_id: str | None = None,
        problem_id: str | None = None,
        conversation_history: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any] | None:
        profile = await self.get_user_profile(user)
        return await self.gemini.chat_with_tutor(
            message, topic_id, problem_id, profile, conversation_history
        )

    # ------------------------------------------------------------------
    # Regenerate lesson for struggling students
    # ------------------------------------------------------------------

    async def regenerate_array_lesson_for_struggling(
        self,
        user: dict[str, Any],
        previous_content: dict[str, Any] | None,
        quiz_score: float | None,
        teach_back_score: float | None,
        teach_back_feedback: dict[str, Any] | None,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        ai_result = await self.gemini.regenerate_array_lesson(
            profile, previous_content, quiz_score, teach_back_score, teach_back_feedback
        )
        if ai_result:
            content = self._normalize_array_content(ai_result)
            return content
        return self._fallback_array_content(profile)

    # ------------------------------------------------------------------
    # Personalized array examples
    # ------------------------------------------------------------------

    async def get_or_generate_array_examples(
        self,
        user: dict[str, Any],
        force_regenerate: bool = False,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        signature = compute_profile_signature(profile)
        user_id = str(user.get("_id") or user.get("id") or "")

        if not force_regenerate:
            cached = await self._fetch_cached_content(user_id, "array_examples", signature)
            if cached:
                return cached["content"]

        ai_result = await self.gemini.generate_array_examples(profile)
        if ai_result:
            content = self._normalize_array_examples(ai_result)
            await self._store_content(user_id, "array_examples", signature, content)
            return content

        return self._fallback_array_examples(profile)

    # ------------------------------------------------------------------
    # Personalized array notes
    # ------------------------------------------------------------------

    async def get_or_generate_array_notes(
        self,
        user: dict[str, Any],
        force_regenerate: bool = False,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        signature = compute_profile_signature(profile)
        user_id = str(user.get("_id") or user.get("id") or "")

        if not force_regenerate:
            cached = await self._fetch_cached_content(user_id, "array_notes", signature)
            if cached:
                return cached["content"]

        ai_result = await self.gemini.generate_array_notes(profile)
        if ai_result:
            content = self._normalize_array_notes(ai_result)
            await self._store_content(user_id, "array_notes", signature, content)
            return content

        return self._fallback_array_notes(profile)

    # ------------------------------------------------------------------
    # Personalized array quiz
    # ------------------------------------------------------------------

    async def get_or_generate_array_quiz(
        self,
        user: dict[str, Any],
        force_regenerate: bool = False,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        signature = compute_profile_signature(profile)
        user_id = str(user.get("_id") or user.get("id") or "")

        if not force_regenerate:
            cached = await self._fetch_cached_content(user_id, "array_quiz", signature)
            if cached:
                return cached["content"]

        ai_result = await self.gemini.generate_array_quiz(profile)
        if ai_result:
            content = self._normalize_array_quiz(ai_result)
            await self._store_content(user_id, "array_quiz", signature, content)
            return content

        return self._fallback_array_quiz(profile)

    # ------------------------------------------------------------------
    # Avatar messages
    # ------------------------------------------------------------------

    async def get_or_generate_avatar_messages(
        self,
        user: dict[str, Any],
        force_regenerate: bool = False,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        signature = compute_profile_signature(profile)
        user_id = str(user.get("_id") or user.get("id") or "")

        if not force_regenerate:
            cached = await self._fetch_cached_content(user_id, "array_avatar_messages", signature)
            if cached:
                return cached["content"]

        ai_result = await self.gemini.generate_avatar_messages(profile)
        if ai_result:
            content = {"messages": ai_result.get("messages", [])}
            await self._store_content(user_id, "array_avatar_messages", signature, content)
            return content

        return self._fallback_avatar_messages(profile)

    # ------------------------------------------------------------------
    # Teach-back evaluation
    # ------------------------------------------------------------------

    async def evaluate_teach_back(
        self,
        user: dict[str, Any],
        student_explanation: str,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        ai_result = await self.gemini.evaluate_teach_back(profile, student_explanation)
        if not ai_result:
            return self._fallback_teach_back_result()

        user_id = str(user.get("_id") or user.get("id") or "")
        try:
            await self.db.teachback_attempts.insert_one({
                "user_id": user_id,
                "topic_id": "arrays",
                "explanation": student_explanation,
                **ai_result,
                "created_at": datetime.now(timezone.utc).isoformat(),
            })
        except Exception as exc:
            logger.warning("Failed to store teach-back attempt: %s", exc)

        return ai_result

    # ------------------------------------------------------------------
    # Problem teaching
    # ------------------------------------------------------------------

    async def get_or_generate_problem_teaching(
        self,
        user: dict[str, Any],
        problem_id: str,
        problem: dict[str, Any],
        force_regenerate: bool = False,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        signature = compute_profile_signature(profile)
        user_id = str(user.get("_id") or user.get("id") or "")
        content_type = f"problem_teaching_{problem_id}"

        if not force_regenerate:
            cached = await self._fetch_cached_content(user_id, content_type, signature)
            if cached:
                return cached["content"]

        ai_result = await self.gemini.generate_problem_teaching(problem, profile)
        if ai_result:
            content = {"problem_id": problem_id, **ai_result}
            await self._store_content(user_id, content_type, signature, content)
            return content

        return self._fallback_problem_teaching(problem)

    async def get_or_generate_problem_notes(
        self,
        user: dict[str, Any],
        problem_id: str,
        problem: dict[str, Any],
        force_regenerate: bool = False,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        signature = compute_profile_signature(profile)
        user_id = str(user.get("_id") or user.get("id") or "")
        content_type = f"problem_notes_{problem_id}"

        if not force_regenerate:
            cached = await self._fetch_cached_content(user_id, content_type, signature)
            if cached:
                return cached["content"]

        ai_result = await self.gemini.generate_problem_notes(problem, profile)
        if ai_result:
            content = {"problem_id": problem_id, **ai_result}
            await self._store_content(user_id, content_type, signature, content)
            return content

        return self._fallback_problem_notes(problem)

    async def get_or_generate_problem_quiz(
        self,
        user: dict[str, Any],
        problem_id: str,
        problem: dict[str, Any],
        force_regenerate: bool = False,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        signature = compute_profile_signature(profile)
        user_id = str(user.get("_id") or user.get("id") or "")
        content_type = f"problem_quiz_{problem_id}"

        if not force_regenerate:
            cached = await self._fetch_cached_content(user_id, content_type, signature)
            if cached:
                return cached["content"]

        ai_result = await self.gemini.generate_problem_quiz(problem, profile)
        if ai_result:
            content = {"problem_id": problem_id, **ai_result}
            await self._store_content(user_id, content_type, signature, content)
            return content

        return self._fallback_problem_quiz(problem)

    async def get_progressive_hints(
        self,
        user: dict[str, Any],
        problem_id: str,
        problem: dict[str, Any],
        hint_number: int,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        ai_result = await self.gemini.generate_progressive_hints(problem, profile, hint_number)
        if ai_result:
            return ai_result
        return {"hint": problem.get("hints", ["No hint available."])[min(hint_number - 1, 2)], "hint_number": hint_number}

    async def evaluate_problem_teach_back(
        self,
        user: dict[str, Any],
        problem_id: str,
        problem: dict[str, Any],
        student_explanation: str,
    ) -> dict[str, Any]:
        profile = await self.get_user_profile(user)
        ai_result = await self.gemini.evaluate_problem_teach_back(problem, profile, student_explanation)
        if not ai_result:
            return self._fallback_teach_back_result()

        user_id = str(user.get("_id") or user.get("id") or "")
        try:
            await self.db.teachback_attempts.insert_one({
                "user_id": user_id,
                "topic_id": "arrays",
                "problem_id": problem_id,
                "explanation": student_explanation,
                **ai_result,
                "created_at": datetime.now(timezone.utc).isoformat(),
            })
        except Exception as exc:
            logger.warning("Failed to store problem teach-back attempt: %s", exc)

        return ai_result

    # ------------------------------------------------------------------
    # DB operations
    # ------------------------------------------------------------------

    async def _fetch_cached_content(
        self,
        user_id: str,
        content_type: str,
        signature: str,
    ) -> dict[str, Any] | None:
        try:
            collection = self.db.personalized_learning_content
            doc = await collection.find_one({
                "user_id": user_id,
                "content_type": content_type,
                "profile_signature": signature,
            })
            if doc:
                doc["id"] = str(doc.pop("_id"))
                return doc
        except Exception as exc:
            logger.warning("Failed to fetch cached content: %s", exc)
        return None

    async def _store_content(
        self,
        user_id: str,
        content_type: str,
        signature: str,
        content: dict[str, Any],
        profile_snapshot: dict[str, Any] | None = None,
    ) -> None:
        try:
            collection = self.db.personalized_learning_content
            await collection.update_one(
                {
                    "user_id": user_id,
                    "content_type": content_type,
                    "profile_signature": signature,
                },
                {
                    "$set": {
                        "user_id": user_id,
                        "content_type": content_type,
                        "profile_signature": signature,
                        "profile_snapshot": profile_snapshot or {},
                        "content_version": CONTENT_VERSION,
                        "content": content,
                        "generated_by": "gemini",
                        "created_at": datetime.now(timezone.utc).isoformat(),
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    },
                },
                upsert=True,
            )
        except Exception as exc:
            logger.warning("Failed to store personalized content: %s", exc)

    # ------------------------------------------------------------------
    # Normalization helpers
    # ------------------------------------------------------------------

    def _normalize_array_content(self, ai_result: dict[str, Any]) -> dict[str, Any]:
        sections = ai_result.get("sections") or []
        if not sections:
            sections = self._fallback_sections()
        else:
            for idx, section in enumerate(sections):
                if "order" not in section:
                    section["order"] = idx + 1

        return {
            "title": ai_result.get("title", "Arrays"),
            "topic_title": ai_result.get("title", "Arrays"),
            "description": ai_result.get("introduction", ""),
            "introduction": ai_result.get("introduction", ""),
            "what_is_array": ai_result.get("what_is_array", ""),
            "simple_explanation": ai_result.get("what_is_array", ""),
            "why_use_arrays": ai_result.get("why_use_arrays", ""),
            "analogy": ai_result.get("real_world_analogy", ""),
            "real_world_analogy": ai_result.get("real_world_analogy", ""),
            "key_concepts": ai_result.get("key_concepts") or [],
            "key_points": ai_result.get("key_concepts") or [],
            "sections": sections,
            "common_mistakes": ai_result.get("common_mistakes") or [],
            "summary": ai_result.get("summary", ""),
            "avatar_messages": ai_result.get("avatar_messages") or [],
            "estimated_time_minutes": ai_result.get("estimated_time_minutes", 15),
            "content_version": CONTENT_VERSION,
            "visualization_type": "array",
            "visualization_data": {"values": [10, 20, 30, 40, 50]},
            "examples": ai_result.get("examples") or [],
            "notes": ai_result.get("notes", ""),
            "quiz": ai_result.get("quiz") or [],
        }

    def _normalize_array_examples(self, ai_result: dict[str, Any]) -> dict[str, Any]:
        return {"examples": ai_result.get("examples") or []}

    def _normalize_array_notes(self, ai_result: dict[str, Any]) -> dict[str, Any]:
        return {
            "title": ai_result.get("title", "Array Notes"),
            "summary": ai_result.get("summary", ""),
            "key_points": ai_result.get("key_points") or [],
            "complexities": ai_result.get("complexities") or [],
            "common_mistakes": ai_result.get("common_mistakes") or [],
            "interview_tips": ai_result.get("interview_tips") or [],
        }

    def _normalize_array_quiz(self, ai_result: dict[str, Any]) -> dict[str, Any]:
        questions = ai_result.get("questions") or []
        normalized_questions = []
        for q in questions:
            options = q.get("options") or []
            if not all("id" in opt and "text" in opt for opt in options):
                options = [
                    {"id": "a", "text": str(opt.get("text", opt)) if isinstance(opt, dict) else str(opt)}
                    for opt in options
                ]
            normalized_questions.append({
                "id": q.get("id", f"q{len(normalized_questions) + 1}"),
                "question": q.get("question", ""),
                "options": options,
                "correct_answer": q.get("correct_answer", "a"),
                "explanation": q.get("explanation", ""),
                "difficulty": q.get("difficulty", "easy"),
            })
        return {
            "quiz_id": ai_result.get("quiz_id", "array-quiz"),
            "topic_id": "arrays",
            "title": ai_result.get("title", "Array Foundations Quiz"),
            "difficulty": ai_result.get("difficulty", "Beginner"),
            "questions": normalized_questions,
        }

    # ------------------------------------------------------------------
    # Fallback content (used when Gemini is unavailable)
    # ------------------------------------------------------------------

    def _fallback_sections(self) -> list[dict[str, Any]]:
        return [
            {"id": "what-is-array", "title": "What is an Array?", "content": "An array is a collection of elements stored at contiguous memory locations. Each element can be accessed by its index.", "example": "arr = [10, 20, 30, 40, 50]", "order": 1},
            {"id": "why-use-arrays", "title": "Why Use Arrays?", "content": "Arrays provide O(1) random access and cache-friendly memory layout, making them the most fundamental data structure.", "example": "Scores of students, pixels in an image, characters in a string.", "order": 2},
            {"id": "indexing", "title": "Indexing", "content": "Array indices typically start at 0. The first element is at index 0, the second at index 1, and so on.", "example": "arr[0] is the first element, arr[n-1] is the last.", "order": 3},
            {"id": "memory", "title": "Memory and Storage", "content": "Arrays store elements contiguously in memory. Each element occupies the same amount of space, allowing index-based address calculation.", "example": "Address of arr[i] = base_address + i * element_size.", "order": 4},
            {"id": "access", "title": "Access", "content": "Accessing an element by index takes O(1) time since the memory address is computed directly.", "example": "value = arr[3];", "order": 5},
            {"id": "traversal", "title": "Traversal", "content": "Visiting every element in sequence takes O(n) time.", "example": "for i in range(len(arr)): print(arr[i])", "order": 6},
            {"id": "searching", "title": "Searching", "content": "Linear search scans every element until the target is found or the end is reached (O(n)).", "example": "for i in range(len(arr)): if arr[i] == target: return i", "order": 7},
            {"id": "updating", "title": "Updating", "content": "Updating an element at a known index takes O(1) time.", "example": "arr[2] = 99;", "order": 8},
            {"id": "insertion", "title": "Insertion Concept", "content": "Inserting at the end of a dynamic array is O(1) amortized. Inserting at a specific index requires shifting elements (O(n)).", "example": "arr.insert(0, value) shifts all elements.", "order": 9},
            {"id": "deletion", "title": "Deletion Concept", "content": "Deleting at the end is O(1). Deleting from the middle or beginning requires shifting (O(n)).", "example": "del arr[0] shifts all elements left.", "order": 10},
            {"id": "operations", "title": "Common Operations", "content": "Access (O(1)), Traversal (O(n)), Search (O(n)), Append (O(1) amortized), Insert/Delete at index (O(n)).", "example": "Python lists, Java arrays, C++ vectors.", "order": 11},
            {"id": "complexity", "title": "Time Complexity", "content": "Access: O(1). Search: O(n). Insertion at end: O(1) amortized. Insertion/deletion at index: O(n).", "example": "Trade-offs depend on usage pattern.", "order": 12},
            {"id": "mistakes", "title": "Common Mistakes", "content": "Off-by-one errors in loops, accessing out-of-bounds indices, forgetting that the last valid index is n-1.", "example": "for i in range(len(arr)) avoids index errors.", "order": 13},
            {"id": "use-cases", "title": "Real-world Use Cases", "content": "Storing scores, implementing other data structures (stacks, queues), image processing, string manipulation, and lookup tables.", "example": "Hash tables are built on top of arrays.", "order": 14},
        ]

    def _fallback_array_content(self, profile: dict[str, Any]) -> dict[str, Any]:
        name = profile.get("name") or "learner"
        return {
            "title": "Arrays",
            "introduction": f"Hi {name}! Arrays are the foundational building block of data structures — a collection of elements stored at contiguous memory locations, each accessible by its index.",
            "what_is_array": "An array is a fixed-size sequential collection of elements of the same type, stored in contiguous memory. Each element is identified by its index (starting from 0).",
            "why_use_arrays": "Arrays provide O(1) random access, cache-friendly memory layout, and are the foundation for implementing stacks, queues, hash tables, and trees.",
            "real_world_analogy": "Think of an array like a row of lockers in a hallway — each locker has a unique number (index) and holds one item (value). You can go directly to any locker by its number.",
            "key_concepts": [
                "Zero-based indexing: the first element is at index 0.",
                "Contiguous memory: elements are stored next to each other.",
                "Fixed size (static arrays) vs. dynamic arrays.",
                "Access by index is O(1); search is O(n) linear.",
            ],
            "sections": self._fallback_sections(),
            "common_mistakes": [
                "Accessing an index that is out of bounds (index >= length or index < 0).",
                "Off-by-one errors in loops (iterating n-1 or n+1 instead of n times).",
                "Forgetting that the last valid index is length - 1.",
            ],
            "summary": "Arrays are simple but powerful. Master indexing, traversal, and basic operations, then move to Two Sum (hash map), Maximum Subarray (Kadane), and Trapping Rain Water.",
            "avatar_messages": [
                {"trigger": "start", "message": f"Welcome, {name}! Let's master arrays together. Start by reviewing the key concepts below.", "state": "learning"},
                {"trigger": "problem", "message": "Ready to try some problems? Two Sum uses a hash map for O(n) time. Let's dive in!", "state": "ready"},
            ],
            "estimated_time_minutes": 15,
            "content_version": CONTENT_VERSION,
            "visualization_type": "array",
            "visualization_data": {"values": [10, 20, 30, 40, 50]},
            "examples": [],
            "notes": "",
            "quiz": [],
        }

    def _fallback_array_examples(self, profile: dict[str, Any]) -> dict[str, Any]:
        return {"examples": [
            {"title": "Array Traversal", "description": "Visit each element one by one.", "input": "[10, 20, 30, 40, 50]", "language": "Python", "code": "for i in range(len(arr)):\n    print(arr[i])", "expected_behavior": "Prints each element on a separate line."},
            {"title": "Linear Search", "description": "Find a target value in the array.", "input": "[10, 20, 30, 40, 50], target=30", "language": "Python", "code": "for i in range(len(arr)):\n    if arr[i] == target:\n        return i\nreturn -1", "expected_behavior": "Returns the index of the target if found."},
        ]}

    def _fallback_array_notes(self, profile: dict[str, Any]) -> dict[str, Any]:
        return {
            "title": "Array Notes",
            "summary": "Arrays store elements contiguously with O(1) index access.",
            "key_points": ["Indexing starts at 0", "Memory is contiguous", "Fixed size in most languages"],
            "complexities": ["Access: O(1)", "Search: O(n)", "Insert/Delete at end: O(1) amortized"],
            "common_mistakes": ["Off-by-one errors", "Array index out of bounds"],
            "interview_tips": ["Always state time and space complexity", "Clarify index boundaries"],
        }

    def _fallback_array_quiz(self, profile: dict[str, Any]) -> dict[str, Any]:
        return {
            "quiz_id": "array-quiz",
            "topic_id": "arrays",
            "title": "Array Foundations Quiz",
            "difficulty": "Beginner",
            "questions": [
                {"id": "q1", "question": "What is the time complexity of accessing an element by index in an array?", "options": [{"id": "a", "text": "O(1)"}, {"id": "b", "text": "O(n)"}, {"id": "c", "text": "O(log n)"}, {"id": "d", "text": "O(n^2)"}], "correct_answer": "a", "explanation": "Arrays provide constant-time random access because elements are stored in contiguous memory.", "difficulty": "easy"},
                {"id": "q2", "question": "Which operation is expensive in a static array?", "options": [{"id": "a", "text": "Reading an element"}, {"id": "b", "text": "Updating an element"}, {"id": "c", "text": "Inserting at the end"}, {"id": "d", "text": "Inserting at the beginning"}], "correct_answer": "d", "explanation": "Inserting at the beginning requires shifting all existing elements to the right.", "difficulty": "easy"},
            ],
        }

    def _fallback_avatar_messages(self, profile: dict[str, Any]) -> dict[str, Any]:
        name = profile.get("name", "learner")
        return {"messages": [
            {"trigger": "greeting", "message": f"Hi {name}! I'm your AI tutor. Ready to master arrays?", "state": "greeting"},
            {"trigger": "introduction", "message": f"Let's start with something familiar, {name}.", "state": "explaining"},
            {"trigger": "explaining", "message": "Arrays are like a row of labeled boxes — each box has a position and a value.", "state": "explaining"},
            {"trigger": "encouraging", "message": f"You're doing great, {name}! Keep going!", "state": "encouraging"},
            {"trigger": "happy", "message": "Exactly right!", "state": "happy"},
            {"trigger": "celebrating", "message": f"Awesome work, {name}! You've mastered arrays!", "state": "celebrating"},
        ]}

    def _fallback_teach_back_result(self) -> dict[str, Any]:
        return {
            "score": 70,
            "understood": True,
            "strengths": ["Explanation was coherent."],
            "missing_concepts": ["Some technical details could be improved."],
            "misconceptions": [],
            "feedback": "Good explanation overall. Consider adding more technical detail about indexing and complexity.",
            "next_action": "review",
        }

    def _fallback_problem_teaching(self, problem: dict[str, Any]) -> dict[str, Any]:
        problem = problem or {}
        return {
            "problem_understanding": f"You need to solve: {problem.get('title', 'this problem')}.",
            "what_is_given": "An array of integers and possibly a target value.",
            "what_is_required": "Return the solution according to the problem statement.",
            "constraints_analysis": "The constraints limit the input size and value ranges.",
            "thinking_process": problem.get("thinking_process", "Analyze the problem, identify the approach, then implement."),
            "pattern_recognition": problem.get("optimal_approach", "Use the optimal approach described in the problem."),
            "brute_force": problem.get("brute_force", "A brute-force approach would check all possibilities."),
            "brute_force_complexity": "O(n^2) or higher depending on the problem.",
            "why_brute_force_is_not_ideal": "The brute-force approach is too slow for large inputs.",
            "optimal_approach": problem.get("optimal_approach", "Use an optimized algorithm."),
            "algorithm": problem.get("algorithm", "See the optimal approach description."),
            "time_complexity": problem.get("time_complexity", "O(n)"),
            "space_complexity": problem.get("space_complexity", "O(1)"),
            "common_mistakes": problem.get("common_mistakes", ["Check edge cases.", "Handle empty input."]),
            "interview_tips": problem.get("interview_tips", ["State complexity.", "Explain your reasoning."]),
            "real_world_analogy": "The problem can be modeled similar to real-world scenarios involving data lookups.",
        }

    def _fallback_problem_notes(self, problem: dict[str, Any]) -> dict[str, Any]:
        problem = problem or {}
        return {
            "title": f"{problem.get('title', 'Problem')} Notes",
            "summary": problem.get("optimal_approach", "Key notes for this problem."),
            "key_points": ["Understand the problem first.", "Consider brute force before optimizing.", "Check edge cases."],
            "algorithm_steps": [problem.get("algorithm", "Follow the standard algorithm.")],
            "complexity": f"{problem.get('time_complexity', 'O(n)')} time, {problem.get('space_complexity', 'O(1)')} space",
            "common_mistakes": problem.get("common_mistakes", ["Missing edge cases.", "Wrong complexity."]),
            "quick_recall": "Remember the key invariant and complexity.",
        }

    def _fallback_problem_quiz(self, problem: dict[str, Any]) -> dict[str, Any]:
        problem = problem or {}
        return {
            "quiz_id": f"{problem.get('id', 'problem')}-quiz",
            "topic_id": "arrays",
            "title": f"{problem.get('title', 'Problem')} Quiz",
            "difficulty": problem.get("difficulty", "Medium"),
            "questions": [
                {"id": "q1", "question": f"What is the time complexity of the optimal approach for {problem.get('title', 'this problem')}?", "options": [{"id": "a", "text": problem.get("time_complexity", "O(n)")}, {"id": "b", "text": "O(n^2)"}, {"id": "c", "text": "O(log n)"}, {"id": "d", "text": "O(1)"}], "correct_answer": "a", "explanation": "The optimal approach runs in linear time.", "difficulty": "medium"},
            ],
        }
