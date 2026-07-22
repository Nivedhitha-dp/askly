import shutil
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.agent.graph import run_agent
from app.config import settings
from app.db import get_db
from app.ingestion import dataframes
from app.ingestion.vectorstore import delete_chat_collection
from app.models import Chat, ChatMessage, Document
from app.schemas import (
    ChatCreate,
    ChatMessageOut,
    ChatOut,
    ChatRename,
    MessageRequest,
    MessageResponse,
)

router = APIRouter(prefix="/api/chats", tags=["chats"])


def _get_chat_or_404(db: Session, chat_id: str) -> Chat:
    chat = db.get(Chat, chat_id)
    if chat is None:
        raise HTTPException(status_code=404, detail="Chat not found")
    return chat


@router.get("", response_model=list[ChatOut])
def list_chats(db: Session = Depends(get_db)):
    return db.query(Chat).order_by(Chat.updated_at.desc()).all()


@router.post("", response_model=ChatOut)
def create_chat(body: ChatCreate, db: Session = Depends(get_db)):
    chat = Chat(title=body.title)
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat


@router.patch("/{chat_id}", response_model=ChatOut)
def rename_chat(chat_id: str, body: ChatRename, db: Session = Depends(get_db)):
    chat = _get_chat_or_404(db, chat_id)
    chat.title = body.title.strip() or chat.title
    db.commit()
    db.refresh(chat)
    return chat


@router.delete("/{chat_id}", status_code=204)
def delete_chat(chat_id: str, db: Session = Depends(get_db)):
    chat = _get_chat_or_404(db, chat_id)

    db.query(ChatMessage).filter(ChatMessage.chat_id == chat_id).delete()
    db.query(Document).filter(Document.chat_id == chat_id).delete()
    db.delete(chat)
    db.commit()

    delete_chat_collection(chat_id)
    dataframes.clear(chat_id)
    shutil.rmtree(Path(settings.upload_dir) / chat_id, ignore_errors=True)


@router.get("/{chat_id}/messages", response_model=list[ChatMessageOut])
def get_messages(chat_id: str, db: Session = Depends(get_db)):
    _get_chat_or_404(db, chat_id)
    return (
        db.query(ChatMessage)
        .filter(ChatMessage.chat_id == chat_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )


@router.post("/{chat_id}/messages", response_model=MessageResponse)
def send_message(chat_id: str, body: MessageRequest, db: Session = Depends(get_db)):
    chat = _get_chat_or_404(db, chat_id)

    history_rows = (
        db.query(ChatMessage)
        .filter(ChatMessage.chat_id == chat_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    history = [{"role": r.role, "content": r.content} for r in history_rows]
    is_first_message = len(history_rows) == 0

    reply, tools_used = run_agent(chat_id, history, body.message)

    db.add(ChatMessage(chat_id=chat_id, role="user", content=body.message))
    db.add(ChatMessage(chat_id=chat_id, role="assistant", content=reply))

    if is_first_message and chat.title == "New chat":
        chat.title = body.message.strip()[:60]
    chat.updated_at = datetime.now(timezone.utc)  # force the UPDATE so recency sorting reflects activity
    db.commit()

    return MessageResponse(reply=reply, tools_used=tools_used)
