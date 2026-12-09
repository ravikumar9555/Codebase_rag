from pydantic import BaseModel, ConfigDict, Field


class RepositoryCreate(BaseModel):
    url: str
    branch: str | None = None


class RepositoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner: str
    name: str
    url: str
    branch: str
    commit_sha: str
    status: str
    file_count: int
    chunk_count: int


class ChatRequest(BaseModel):
    repo_id: str
    question: str = Field(min_length=2, max_length=4000)


class SourceOut(BaseModel):
    file_path: str
    start_line: int
    end_line: int
    score: float
    content: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceOut]