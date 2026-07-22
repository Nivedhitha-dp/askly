"""Per-chat Chroma collections for RAG over uploaded text documents."""

from functools import lru_cache

from langchain_chroma import Chroma
from langchain_core.documents import Document as LCDocument
from langchain_voyageai import VoyageAIEmbeddings

from app.config import settings


@lru_cache(maxsize=1)
def get_embeddings() -> VoyageAIEmbeddings:
    return VoyageAIEmbeddings(
        voyage_api_key=settings.voyage_api_key,
        model=settings.voyage_embedding_model,
    )


def get_collection(chat_id: str) -> Chroma:
    return Chroma(
        collection_name=f"chat_{chat_id}",
        embedding_function=get_embeddings(),
        persist_directory=settings.chroma_dir,
    )


def index_documents(chat_id: str, docs: list[LCDocument]) -> int:
    if not docs:
        return 0
    collection = get_collection(chat_id)
    collection.add_documents(docs)
    return len(docs)


def search(chat_id: str, query: str, k: int = 6) -> list[LCDocument]:
    collection = get_collection(chat_id)
    return collection.similarity_search(query, k=k)


def delete_chat_collection(chat_id: str) -> None:
    """Drops the Chroma collection for a chat — call when the chat itself is deleted."""
    try:
        get_collection(chat_id).delete_collection()
    except Exception:
        pass  # collection may never have been created if no text docs were uploaded
