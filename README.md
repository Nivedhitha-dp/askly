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
  someone; add real auth before multi-tenant production use with private data.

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

## Deploying it for real users

The frontend (landing + product + app) is static and deploys to **GitHub Pages** for free.
The backend needs an actual server (it holds your API keys, the database, and the file
storage), so it deploys separately — this repo is set up for **Fly.io**, which has a free
allowance that includes persistent storage (unlike most free "web service" tiers, whose disk
gets wiped on every restart — a problem for an app that stores uploaded files and a SQLite
database on disk).

### Backend → Fly.io

```bash
# Install flyctl and sign in: https://fly.io/docs/flyctl/install/
cd backend
fly auth login
fly launch --no-deploy        # detects the Dockerfile; confirm/rename the app, pick a region
fly volumes create askly_data --size 1 --region <your-region>
fly secrets set ANTHROPIC_API_KEY=sk-ant-... VOYAGE_API_KEY=pa-...
fly secrets set FRONTEND_ORIGIN=https://yourname.github.io
fly deploy
```

`fly launch` will rewrite `fly.toml`'s app name and `[[vm]]` section for your account —
that's expected. The `[mounts]` block (the persistent volume) and `[[services]]` block
(health check, ports) are what make this deployable; leave those as they are. Once deployed,
`fly status` gives you the live URL (e.g. `https://askly-backend.fly.dev`) — you'll need it
for the frontend build below.

### Frontend → GitHub Pages

1. Push this repo to GitHub.
2. In the repo's **Settings > Pages**, set the source to **GitHub Actions**.
3. In **Settings > Secrets and variables > Actions > Variables**, add `API_URL` = your Fly.io
   backend URL (e.g. `https://askly-backend.fly.dev`, no trailing slash). It's a public URL
   the browser calls directly, so a repo *variable* is correct here — the actual secrets
   (Anthropic/Voyage keys) only ever live in Fly's `fly secrets`, never in the frontend build.
4. Push to `main` — `.github/workflows/deploy-pages.yml` builds the frontend and deploys it
   automatically. Your site will be live at `https://yourname.github.io/reponame/`.

If you're using a custom domain on GitHub Pages instead of the default `github.io` URL,
update `FRONTEND_ORIGIN` in Fly's secrets to match, or add it via `EXTRA_CORS_ORIGINS`.

## Project layout

```
backend/
  app/
    agent/            LangGraph agent, tool definitions, in-house pandas REPL
    api/               FastAPI routers — chats.py (CRUD + messages), documents.py (per-chat uploads)
    ingestion/         File loaders, Chroma vector store, in-memory dataframe registry
    config.py, db.py, models.py, schemas.py, main.py
  Dockerfile, fly.toml   Production deploy config
frontend/
  src/
    api/client.ts      Typed fetch wrapper for the backend
    components/        Chat (the answer feed), ChatSwitcher, SourcesBar, FileUpload, Nav, Footer
    pages/             Landing, Product, AppPage (chat workspace — resolves/switches by :chatId)
    App.tsx            Route definitions (HashRouter — required for GitHub Pages)
.github/workflows/
  deploy-pages.yml     Builds the frontend and deploys it to GitHub Pages
```

Each chat is a separate `Chat` row scoped by `chat_id` — its own documents, spreadsheets, and
message history. Switch, rename, or start a new one from the dropdown next to the Askly logo
in the workspace header; deleting a chat also cleans up its uploaded files, Chroma collection,
and in-memory spreadsheets. "Share" copies a link straight to that chat (`/#/app/{chat_id}`) —
same trust model as everything else here: no login, so anyone with the link can open it.

## Known limitations (MVP — fix before real production use)

- **Spreadsheet data lives in server memory** (`app/ingestion/dataframes.py`), not persisted to
  disk or shared across worker processes. Fine for a single `uvicorn` worker; swap for a shared
  store (Redis, or parquet files on disk keyed by session) before scaling horizontally.
- **`run_pandas_code` executes model-generated Python in-process.** It's AST-restricted (a small
  in-house REPL in `app/agent/python_repl.py`), not a full sandbox. Fine for personal/internal
  use; before exposing this to untrusted strangers at scale, run it in an isolated subprocess
  or container.
- **No authentication** — session IDs are unguessable but not access-controlled. Anyone with the
  URL + session ID (or on a shared machine) can read a session's documents and chat history.
- **Chat responses are non-streaming** — the UI waits for the full agent turn. Streaming can be
  added by switching the `/api/chat/{session_id}/message` endpoint to a `StreamingResponse` over
  the agent's `.stream()` / `astream_events()` output.
