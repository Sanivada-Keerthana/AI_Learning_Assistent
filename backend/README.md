# Adaptive Learning Assistant Backend

This backend provides the initial FastAPI + MongoDB architecture for the Adaptive Learning Assistant.

## Structure

- app/api: API layer entry points
- app/models: MongoDB document models
- app/schemas: request/response validation models
- app/services: business logic services
- app/database: MongoDB connection and startup helpers
- app/auth: JWT and password utilities
- app/middleware: error handling and logging
- app/utils: shared helpers
- app/config: environment settings
- app/routers: route modules
- app/dependencies: dependency injection helpers

## Run locally

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
