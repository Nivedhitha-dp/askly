# Askly

A chat agent that answers questions over documents you upload (PDF, DOCX, TXT) and analyzes
spreadsheets (Excel/CSV) — counts, trends, and open-ended "give me insights" requests, with
real computed numbers instead of guesses.

Built with **FastAPI + LangGraph + LangChain** on the backend (Claude as the LLM, Voyage AI
for embeddings, Chroma as the vector store) and a **React + Vite + Tailwind** frontend —
a landing page, a product page, and the chat workspace itself.

## How it works

- Users can create, rename, switch between, and delete multiple **chats** — each one is its
  own scoped workspace with its own uploaded documents/spreadsheets and message history.
- **Text documents** (PDF/DOCX/TXT) are chunked and embedded into a per-chat Chroma
  collection. The agent's `search_documents` tool does semantic retrieval over these.
- **Spreadsheets** (Excel/CSV) are loaded into pandas DataFrames kept in memory per chat.
  The agent's `run_pandas_code` tool lets Claude write and execute pandas code against
  them — this is what makes "how many orders did we get" or "what's the profit trend"
  answer with real computed numbers instead of guesses.
- A single LangGraph agent (`langchain.agents.create_agent`) decides which tool(s) to call
  per question, and can combine both (e.g. "compare this month's numbers against what the
  strategy doc recommends"). The chat API returns which tool(s) it used, and the UI shows
  that as a badge on the answer.
- There's no login system — chats are identified by an unguessable ID, not tied to an
  account. Good enough for personal/small-team use, or for sharing a single chat's link with
  someone.

## Prerequisites

- Python 3.11+
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)
- A [Voyage AI API key](https://www.voyageai.com/) — Anthropic doesn't offer its own embeddings
  API and recommends Voyage as the embeddings partner for RAG pipelines.

## Local setup

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux

pip install -r requirements.txt
copy .env.example .env        # Windows: copy | macOS/Linux: cp
```

Edit `.env` and fill in `ANTHROPIC_API_KEY` and `VOYAGE_API_KEY`. Run it:

```bash
uvicorn app.main:app --reload --port 8000
```

The API is now at `http://localhost:8000` (docs at `/docs`).

### 2. Frontend

```bash
cd frontend
npm install
copy .env.example .env        # Windows | cp on macOS/Linux
npm run dev
```

Open `http://localhost:5173` — `/` is the landing page, `/#/product` the product page,
`/#/app` the chat workspace itself.

## Project layout

```
backend/
  app/
    agent/            LangGraph agent, tool definitions, in-house pandas REPL
    api/               FastAPI routers — chats.py (CRUD + messages), documents.py (per-chat uploads)
    ingestion/         File loaders, Chroma vector store, in-memory dataframe registry
    config.py, db.py, models.py, schemas.py, main.py
frontend/
  src/
    api/client.ts      Typed fetch wrapper for the backend
    components/        Chat (the answer feed), ChatSwitcher, SourcesBar, FileUpload, Nav, Footer
    pages/             Landing, Product, AppPage (chat workspace — resolves/switches by :chatId)
    App.tsx            Route definitions (HashRouter)
```

Each chat is a separate `Chat` row scoped by `chat_id` — its own documents, spreadsheets, and
message history. Switch, rename, or start a new one from the dropdown next to the Askly logo
in the workspace header; deleting a chat also cleans up its uploaded files, Chroma collection,
and in-memory spreadsheets. "Share" copies a link straight to that chat (`/#/app/{chat_id}`) —
same trust model as everything else here: no login, so anyone with the link can open it.

## Known limitations (MVP — fix before real production use)

- **Spreadsheet data lives in server memory** (`app/ingestion/dataframes.py`), not persisted to
  disk or shared across worker processes. Fine for a single `uvicorn` worker; swap for a shared
  store (Redis, or parquet files on disk keyed by chat) before scaling horizontally.
- **`run_pandas_code` executes model-generated Python in-process.** It's AST-restricted (a small
  in-house REPL in `app/agent/python_repl.py`), not a full sandbox. Fine for personal/internal
  use; before exposing this to untrusted strangers at scale, run it in an isolated subprocess
  or container.
- **No authentication** — chat IDs are unguessable but not access-controlled. Anyone with the
  URL (or on a shared machine) can read a chat's documents and message history.
- **Chat responses are non-streaming** — the UI waits for the full agent turn. Streaming can be
  added by switching the `/api/chats/{chat_id}/messages` POST endpoint to a `StreamingResponse`
  over the agent's `.stream()` / `astream_events()` output.
