from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import chats, documents
from app.config import settings
from app.db import init_db

app = FastAPI(title="Askly API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chats.router)
app.include_router(documents.router)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/api/health")
def health():
    return {"status": "ok"}
