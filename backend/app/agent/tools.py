"""Builds the tool set the agent gets for one chat turn, bound to a chat_id.

Two tool families:
  - `search_documents`: RAG over uploaded text (PDF, DOCX).
  - `list_data_sources` / `run_pandas_code`: structured analysis over uploaded
    spreadsheets (Excel/CSV) via a sandboxed-ish Python REPL.

SECURITY NOTE: `run_pandas_code` executes model-generated Python via a small
in-house AST-restricted REPL (see python_repl.py). That's not a full sandbox —
it runs in the same process as the API server. Fine for a single-user
local/dev deployment; before exposing this to untrusted users, run it in an
isolated subprocess or container (e.g. gVisor, Docker with no network and a
resource-limited user).
"""

import pandas as pd
from langchain_core.tools import tool

from app.agent.python_repl import run_python
from app.ingestion import dataframes
from app.ingestion.vectorstore import search as vector_search


def build_tools(chat_id: str) -> list:
    @tool
    def search_documents(query: str) -> str:
        """Search the uploaded text documents (PDFs, Word docs) for
        content relevant to the query. Call this whenever the user asks a question that
        depends on the content of a document they've shared — definitions, explanations,
        "what does X mean", "what approaches are discussed for Y", summaries, etc.
        Do not call this for questions about spreadsheet/tabular data — use
        run_pandas_code for those instead."""
        results = vector_search(chat_id, query, k=6)
        if not results:
            return "No matching content found in the uploaded documents."
        chunks = []
        for doc in results:
            source = doc.metadata.get("source", "unknown")
            page = doc.metadata.get("page")
            label = f"{source}" + (f" (page {page})" if page else "")
            chunks.append(f"[{label}]\n{doc.page_content}")
        return "\n\n---\n\n".join(chunks)

    @tool
    def list_data_sources() -> str:
        """List every spreadsheet/tabular data source currently loaded for this session
        (uploaded Excel/CSV files), along with their columns and row counts.
        Call this first whenever the user asks a data question
        ("how many orders", "what was profit last week", "give me insights") so you know
        which sheet key to pass to run_pandas_code, and what columns are available."""
        return dataframes.describe_all(chat_id)

    @tool
    def run_pandas_code(sheet_key: str, code: str) -> str:
        """Run pandas code against a loaded spreadsheet to answer quantitative questions
        (counts, sums, trends, comparisons, forecasts, "insights"). Always call
        list_data_sources first to see valid sheet_key values and column names.

        `sheet_key` must be one of the keys returned by list_data_sources (format:
        "filename::SheetName"). The dataframe is available inside `code` as `df`.
        Write a single expression or short script whose final expression is the answer
        (e.g. `df[df['status'] == 'completed'].shape[0]`, or a multi-line script that
        ends with a bare expression). Use this instead of guessing numbers — never
        state a count, sum, or trend without computing it here first."""
        df = dataframes.get_dataframe(chat_id, sheet_key)
        if df is None:
            available = dataframes.list_keys(chat_id)
            return f"Unknown sheet_key '{sheet_key}'. Available keys: {available}"
        return run_python(code, {"df": df, "pd": pd})

    return [search_documents, list_data_sources, run_pandas_code]
