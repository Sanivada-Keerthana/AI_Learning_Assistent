from app.config.settings import Settings


def test_cors_origins_are_parsed_from_env(monkeypatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")

    settings = Settings()

    assert settings.cors_origins == ["http://localhost:5173", "http://127.0.0.1:5173"]
