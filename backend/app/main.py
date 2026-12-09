import shutil
import uuid
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from .config import settings
from .database import SessionLocal, initialize_database
from .models import Repository
from .schemas import RepositoryCreate, RepositoryOut, ChatRequest, ChatResponse, SourceOut
from .repo_ingest import safe_clone, iter_source_files, chunk_text
from .rag import index_chunks, retrieve, generate_answer, delete_repository_chunks

app = FastAPI(title="CodeBase AI API", description="Repository-specific RAG assistant using Ollama Qwen3:4B", version="1.0.0")
app.add_middleware(CORSMiddleware,
                    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.on_event("startup")
def startup():
    initialize_database()

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "CodeBase AI API", "llm": settings.ollama_model}

@app.get("/api/repositories", response_model=list[RepositoryOut])
def list_repositories():
    with SessionLocal() as db:
        return db.scalars(select(Repository).order_by(Repository.created_at.desc())).all()

@app.post("/api/repositories", response_model=RepositoryOut)
def add_repository(payload: RepositoryCreate):
    repo_id = str(uuid.uuid4()); target = None
    try:
        target, owner, name, sha, branch = safe_clone(payload.url, payload.branch, repo_id)
        chunks = []; files = 0
        for path, content in iter_source_files(target):
            files += 1; chunks.extend(chunk_text(path, content))
        if not chunks: raise ValueError("No supported source files found.")
        with SessionLocal() as db:
            old = db.scalar(select(Repository).where(Repository.url == payload.url.strip()))
            if old:
                delete_repository_chunks(old.id); db.delete(old); db.commit()
            record = Repository(id=repo_id, owner=owner, name=name, url=payload.url.strip(), branch=branch, commit_sha=sha, status="indexing", file_count=files, chunk_count=len(chunks))
            db.add(record); db.commit()
        indexed = index_chunks(repo_id, chunks)
        with SessionLocal() as db:
            record = db.get(Repository, repo_id); record.status = "ready"; record.chunk_count = indexed; db.commit(); db.refresh(record); return record
    except Exception as exc:
        if target: shutil.rmtree(target, ignore_errors=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc

@app.delete("/api/repositories/{repo_id}")
def remove_repository(repo_id: str):
    with SessionLocal() as db:
        record = db.get(Repository, repo_id)
        if not record: raise HTTPException(status_code=404, detail="Repository not found")
        target = Path(settings.repo_dir).resolve() / repo_id
        delete_repository_chunks(repo_id); db.delete(record); db.commit()
    shutil.rmtree(target, ignore_errors=True)
    return {"deleted": True}

@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
    with SessionLocal() as db:
        repository = db.get(Repository, payload.repo_id)
        if not repository: raise HTTPException(status_code=404, detail="Repository not found")
        if repository.status != "ready": raise HTTPException(status_code=409, detail="Repository is not ready for chat")
    chunks = retrieve(payload.repo_id, payload.question)
    answer = generate_answer(payload.question, chunks)
    sources = [SourceOut(file_path=chunk["file_path"], start_line=chunk["start_line"], end_line=chunk["end_line"], score=chunk["score"], content=chunk["content"]) for chunk in chunks]
    return ChatResponse(answer=answer, sources=sources)
