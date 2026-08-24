# Adaptive Learning Assistant — DSA Learning Platform

An AI-powered adaptive learning platform for Data Structures and Algorithms (DSA). The application combines deterministic learning content with personalized AI explanations, teach-back evaluation, and an adaptive learning engine.

## Features

- Topic-based DSA learning with interactive visualizations
- Problem mentor with thinking process, brute force, optimal approach, dry run, and code
- Personalized AI explanations using Google Gemini
- AI-generated notes, quizzes, algorithms, and dry runs
- Text and voice teach-back with AI evaluation
- Adaptive learning engine (Struggling / Needs Practice / Ready to Advance)
- Progress tracking, bookmarks, achievements, and recommendations
- Multi-language code solutions (Java, Python, C++, JavaScript)
- JWT authentication with MongoDB persistence

## Architecture

```
React Frontend
    ↓
FastAPI Backend
    ↓
Application Services
    ↓
Gemini Service (AI)
    ↓
Google Gemini API
```

### Key Design Rules

- All Gemini API calls go through `backend/app/services/gemini_service.py`
- The frontend never receives `GEMINI_API_KEY`
- Gemini failures fall back to deterministic MongoDB content
- The adaptive engine uses rule-based logic independent of AI availability

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, React Router
- **Backend:** FastAPI, Python 3.12, Motor (MongoDB async), Pydantic v2
- **AI:** Google Generative AI (Gemini)
- **Auth:** JWT access/refresh tokens
- **Database:** MongoDB

## Environment Variables

Create a `.env` file in the `backend/` directory:

```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB=adaptive_learning_assistant
JWT_SECRET=your-jwt-secret-key
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=7
GEMINI_API_KEY=your-gemini-api-key
CORS_ORIGINS=http://localhost:5173
LOG_LEVEL=INFO
```

**Important:** Never commit `.env` to version control. Never expose `GEMINI_API_KEY` to the frontend.

## Setup

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
cd adaptive-learning-assistant
npm install
npm run dev
```

## Seed Data

```bash
cd backend
python scripts/seed_data.py
```

This populates MongoDB with topics, learning content, problems, and quizzes.

## Testing

```bash
cd backend
pytest
```

Tests cover:
- Authentication
- Topics
- Problems
- Quiz flow
- Seed data
- AI endpoints (mocked Gemini)
- Adaptive engine

## AI Architecture

### Gemini Service

`backend/app/services/gemini_service.py` provides:

- `explain_topic()`
- `explain_problem()`
- `generate_code()`
- `generate_notes()`
- `generate_quiz()`
- `generate_algorithm()`
- `generate_dry_run()`
- `generate_visualization_steps()`
- `evaluate_teach_back()`
- `refine_recommendation()`

All methods return structured JSON validated by Pydantic schemas.

### AI Schemas

`backend/app/schemas/ai.py` defines:

- `TopicExplanationResponse`
- `ProblemUnderstandingResponse`
- `GeneratedCodeResponse`
- `GeneratedAlgorithmResponse`
- `VisualizationStepsResponse`
- `GeneratedNotesResponse`
- `GeneratedQuizResponse`
- `TeachBackEvaluationResponse`
- `AdaptiveDecisionResponse`

### AI Router

`backend/app/routers/ai.py` exposes:

- `POST /ai/topic/explain`
- `POST /ai/problem/explain`
- `POST /ai/problem/code`
- `POST /ai/problem/algorithm`
- `POST /ai/problem/dry-run`
- `POST /ai/problem/visualization`
- `POST /ai/notes/generate`
- `POST /ai/quiz/generate`
- `POST /ai/teach-back`
- `GET /ai/adaptive/decision`

All endpoints require JWT authentication.

## Teach-Back Architecture

```
Student types or speaks explanation
    ↓
POST /ai/teach-back
    ↓
Gemini evaluates semantically
    ↓
Score, understanding level, feedback persisted to MongoDB
    ↓
Adaptive engine uses score for state decision
```

Teach-back attempts are stored in the `teachback_attempts` collection with:
- `user_id`
- `topic_id`
- `explanation`
- `score`
- `understanding_level`
- `correct_points`
- `missing_concepts`
- `feedback`
- `recommendation`
- `created_at`

## Adaptive Learning Engine

`backend/app/services/adaptive_learning_service.py` evaluates:

- Quiz accuracy
- Teach-back scores
- Problem success rate

States:
- **STRUGGLING** (< 60%) → REEXPLAIN
- **NEEDS_PRACTICE** (60-80%) → PRACTICE
- **READY_TO_ADVANCE** (> 80%) → ADVANCE

The engine is deterministic and works even when Gemini is unavailable.

## Frontend AI Integration

- `src/services/aiService.js` — API client for AI endpoints
- `src/hooks/useAI.js` — shared AI request state (loading, error, retry)
- `src/pages/TopicLearning/TopicLearning.jsx` — "Explain My Way" button
- `src/pages/ProblemLearning/ProblemLearning.jsx` — "Ask AI Mentor" and "Generate AI Code"
- `src/pages/TeachBack/TeachBack.jsx` — text and voice teach-back UI

## Fallback Strategy

| AI Feature | Fallback |
|---|---|
| Topic explanation | MongoDB learning content |
| Problem mentor | Stored problem explanation |
| Notes | Static note structure |
| Quiz | MongoDB quiz |
| Code | Stored solution |
| Visualization | Local step generator |
| Teach-back | Graceful error message |
| Adaptive engine | Always works (rule-based) |

## Security

- JWT tokens required for all AI endpoints
- `GEMINI_API_KEY` is backend-only
- No secrets logged
- User isolation enforced on teach-back, notes, progress, and history
- Rate limiting via explicit user actions (no automatic Gemini calls)

## Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend build
cd adaptive-learning-assistant
npm run build
```

## License

This project is for educational purposes.
