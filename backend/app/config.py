from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen3:4b"
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    repo_dir: str = "./repos"
    max_file_bytes: int = 300000
    max_files: int = 2500
    chunk_lines: int = 80
    chunk_overlap: int = 12
    top_k: int = 8
    cors_origins: str = "http://localhost:5173"
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore")

settings = Settings()
