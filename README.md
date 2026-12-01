# CodeBase AI — React + FastAPI + Ollama

A repository-specific GitHub code assistant. Each conversation is tied to exactly one repository; switching repositories filters chat history to chats belonging to that repository. Frontend is plain React JavaScript/JSX (no TypeScript) and uses Axios for API requests. Backend is synchronous FastAPI + SQLAlchemy, PostgreSQL/pgvector, Sentence Transformers, and local Ollama Qwen3:4B.

## Architecture
- React + Vite + JavaScript/JSX + Axios
- FastAPI REST API with Pydantic schemas
- PostgreSQL + pgvector for repository metadata, chunks and embeddings
- `sentence-transformers/all-MiniLM-L6-v2` for 384-dimensional embeddings
- Ollama `qwen3:4b` for local answer generation

## Prerequisites
- macOS, Python 3.11 recommended, Node.js 18+
- PostgreSQL with pgvector extension
- Git
- Ollama installed

## Database setup
```sql
CREATE USER ravi WITH PASSWORD 'root';
CREATE DATABASE codebase_ai OWNER ravi;
\c codebase_ai
CREATE EXTENSION IF NOT EXISTS vector;
```
If your database/user already exist, do not recreate them. Update `backend/.env` with your actual credentials.

## Start Ollama
```bash
ollama pull qwen3:4b
ollama serve
```
If the Ollama desktop app is already running, the `ollama serve` command may not be needed.

## Start backend
```bash
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
# Edit .env with your PostgreSQL credentials
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
API docs: http://127.0.0.1:8000/docs

## Start frontend (new terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173.

## Repository-specific chats
- Every chat stores a `repoId` in browser localStorage.
- The sidebar displays only chats belonging to the currently selected repository.
- Selecting a previous chat automatically selects its associated repository.
- Every chat request sends both `repo_id` and `question`; the backend retrieves chunks only for that repository.
- Chat history is currently browser-local, not stored in PostgreSQL.

## Notes
- Only public HTTPS GitHub repositories are supported by the current ingestion code.
- The first embedding-model load can take time and may download model weights.
- Ollama runs locally; Qwen receives retrieved code context, not the whole repository.
- Review repository contents and secrets before indexing.
