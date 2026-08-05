# RAG Explorer

Production-oriented React + Express RAG app: ingest PDFs, embed with Nomic, store in ChromaDB, answer with Groq.

## Architecture

| Piece | Path | Role |
|---|---|---|
| Frontend | `frontend/` | Vite + React dashboard (`VITE_API_URL`) |
| Backend | `backend/` | Express API, ingest, query, health |
| Vectors | ChromaDB | Configurable via `CHROMA_URL` |

Existing HTTP APIs are unchanged:

- `GET /api/health`
- `GET /api/status`
- `POST /api/ingest`
- `POST /api/query`
- `GET /health` (detailed dependency report)

## Required environment

### Backend

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `3001`) |
| `GROQ_API_KEY` | Groq LLM |
| `NOMIC_API_KEY` | Nomic embeddings |
| `CHROMA_URL` | Chroma server URL |
| `DATA_FOLDER` | PDF corpus directory |

Optional: `HOST`, `CORS_ORIGIN`, `CHROMA_COLLECTION`, `AUTO_INGEST_ON_STARTUP`, chunk settings. See `.env.example`.

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend base URL (empty = same-origin / Vite proxy) |

## Local development

```bash
cp .env.example .env
# fill NOMIC_API_KEY and GROQ_API_KEY

npm install
npm run dev:backend
npm run dev:frontend
```

Put PDFs in `RAG DATA/` (or the path in `DATA_FOLDER`).

- UI: `http://localhost:5173`
- API: `http://localhost:3001`
- Health: `http://localhost:3001/health`

Frontend Vite proxies `/api` and `/health` using `VITE_DEV_API_PROXY_TARGET` when `VITE_API_URL` is empty.

On startup the backend ingests PDFs automatically **only if** the Chroma collection has no embeddings yet.

## Docker deployment

```bash
cp .env.example .env
# set NOMIC_API_KEY, GROQ_API_KEY
# ensure HOST_DATA_DIR points at your PDF folder

docker compose up --build -d
```

Services:

- `chroma` — vector DB on host port `CHROMA_HOST_PORT` (default `8000`)
- `backend` — API on `BACKEND_HOST_PORT` (default `3001`), `CHROMA_URL=http://chroma:8000`

Check:

```bash
curl http://localhost:3001/health
```

Example response:

```json
{
  "api": true,
  "chroma": true,
  "groq": true,
  "embeddings": true,
  "documents": 1,
  "chunks": 42
}
```

Stop:

```bash
docker compose down
```

## Manual ingest

```bash
curl -X POST http://localhost:3001/api/ingest
```

## Query

```bash
curl -X POST http://localhost:3001/api/query \
  -H "Content-Type: application/json" \
  -d "{\"query\":\"What is this document about?\"}"
```
