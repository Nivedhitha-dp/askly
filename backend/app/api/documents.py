import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.config import settings
from app.db import get_db
from app.ingestion import dataframes
from app.ingestion.loaders import (
    chunk_documents,
    classify_extension,
    load_tabular_document,
    load_text_document,
)
from app.ingestion.vectorstore import index_documents
from app.models import Chat, Document
from app.schemas import DocumentOut

router = APIRouter(prefix="/api/chats/{chat_id}/documents", tags=["documents"])


def _get_chat_or_404(db: Session, chat_id: str) -> Chat:
    chat = db.get(Chat, chat_id)
    if chat is None:
        raise HTTPException(status_code=404, detail="Chat not found")
    return chat


@router.get("", response_model=list[DocumentOut])
def list_documents(chat_id: str, db: Session = Depends(get_db)):
    _get_chat_or_404(db, chat_id)
    return (
        db.query(Document)
        .filter(Document.chat_id == chat_id)
        .order_by(Document.created_at.desc())
        .all()
    )


@router.post("/upload", response_model=DocumentOut)
async def upload_document(chat_id: str, file: UploadFile, db: Session = Depends(get_db)):
    _get_chat_or_404(db, chat_id)

    try:
        doc_type = classify_extension(file.filename)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    dest_dir = Path(settings.upload_dir) / chat_id
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_path = dest_dir / f"{uuid.uuid4().hex}_{file.filename}"
    with dest_path.open("wb") as f:
        shutil.copyfileobj(file.file, f)

    if doc_type == "text":
        raw_docs = load_text_document(str(dest_path), file.filename)
        chunks = chunk_documents(raw_docs)
        index_documents(chat_id, chunks)
    else:
        sheets = load_tabular_document(str(dest_path), file.filename)
        dataframes.register_sheets(chat_id, file.filename, sheets)

    doc = Document(
        chat_id=chat_id,
        filename=file.filename,
        doc_type=doc_type,
        storage_path=str(dest_path),
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc
