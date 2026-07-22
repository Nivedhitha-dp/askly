from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    anthropic_api_key: str = ""
    anthropic_model: str = "claude-opus-4-8"

    voyage_api_key: str = ""
    voyage_embedding_model: str = "voyage-3-large"

    database_url: str = "sqlite:///./data/askly.db"
    upload_dir: str = "./data/uploads"
    chroma_dir: str = "./data/chroma"

    # Primary frontend origin, for CORS. Local dev: the Vite dev server.
    # In production: your GitHub Pages origin (e.g. https://you.github.io).
    frontend_origin: str = "http://localhost:5173"
    # Comma-separated extra origins to allow via CORS (e.g. a custom domain
    # alongside the github.io one). Optional.
    extra_cors_origins: str = ""

    @property
    def cors_origins(self) -> list[str]:
        extras = [o.strip() for o in self.extra_cors_origins.split(",") if o.strip()]
        return [self.frontend_origin, *extras]


settings = Settings()

Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
Path(settings.chroma_dir).mkdir(parents=True, exist_ok=True)
Path(settings.database_url.removeprefix("sqlite:///")).parent.mkdir(parents=True, exist_ok=True)
