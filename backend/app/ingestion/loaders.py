"""Turns uploaded files into either LangChain Documents (text) or pandas DataFrames (tabular)."""

from pathlib import Path

import pandas as pd
from langchain_core.documents import Document as LCDocument

TEXT_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}
TABULAR_EXTENSIONS = {".xlsx", ".xls", ".csv"}


def classify_extension(filename: str) -> str:
    ext = Path(filename).suffix.lower()
    if ext in TABULAR_EXTENSIONS:
        return "tabular"
    if ext in TEXT_EXTENSIONS:
        return "text"
    raise ValueError(f"Unsupported file type: {ext}")


def load_text_document(path: str, filename: str) -> list[LCDocument]:
    ext = Path(filename).suffix.lower()

    if ext == ".pdf":
        from pypdf import PdfReader

        reader = PdfReader(path)
        docs = []
        for i, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            if text.strip():
                docs.append(
                    LCDocument(page_content=text, metadata={"source": filename, "page": i + 1})
                )
        return docs

    if ext == ".docx":
        import docx

        d = docx.Document(path)
        paragraphs = [p.text for p in d.paragraphs if p.text.strip()]
        text = "\n\n".join(paragraphs)
        return [LCDocument(page_content=text, metadata={"source": filename})]

    if ext in (".txt", ".md"):
        text = Path(path).read_text(encoding="utf-8", errors="ignore")
        return [LCDocument(page_content=text, metadata={"source": filename})]

    raise ValueError(f"Unsupported text file type: {ext}")


def load_tabular_document(path: str, filename: str) -> dict[str, pd.DataFrame]:
    """Returns a dict of sheet_name -> DataFrame (CSV files get a single "Sheet1" entry)."""
    ext = Path(filename).suffix.lower()

    if ext == ".csv":
        return {"Sheet1": pd.read_csv(path)}

    sheets = pd.read_excel(path, sheet_name=None, engine="openpyxl")
    return sheets


def chunk_documents(docs: list[LCDocument], chunk_size: int = 1000, chunk_overlap: int = 150) -> list[LCDocument]:
    from langchain_text_splitters import RecursiveCharacterTextSplitter

    splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    return splitter.split_documents(docs)
