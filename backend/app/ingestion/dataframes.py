"""In-memory registry of loaded spreadsheets, keyed by chat.

MVP-level storage: dataframes live in process memory, not persisted to disk or
DB. Fine for a single-worker dev deployment; swap for a shared cache (Redis,
parquet-on-disk) before running multiple workers or across restarts.
"""

import pandas as pd

# chat_id -> { "filename.xlsx::Sheet1": DataFrame }
_REGISTRY: dict[str, dict[str, pd.DataFrame]] = {}


def register_sheets(chat_id: str, filename: str, sheets: dict[str, pd.DataFrame]) -> list[str]:
    bucket = _REGISTRY.setdefault(chat_id, {})
    keys = []
    for sheet_name, df in sheets.items():
        key = f"{filename}::{sheet_name}"
        bucket[key] = df
        keys.append(key)
    return keys


def list_keys(chat_id: str) -> list[str]:
    return list(_REGISTRY.get(chat_id, {}).keys())


def get_dataframe(chat_id: str, key: str) -> pd.DataFrame | None:
    return _REGISTRY.get(chat_id, {}).get(key)


def get_all(chat_id: str) -> dict[str, pd.DataFrame]:
    return _REGISTRY.get(chat_id, {})


def describe_all(chat_id: str) -> str:
    """Short text summary of every loaded sheet — columns + row count. Fed to the LLM as context."""
    bucket = _REGISTRY.get(chat_id, {})
    if not bucket:
        return "No spreadsheets loaded yet."
    lines = []
    for key, df in bucket.items():
        cols = ", ".join(str(c) for c in df.columns[:20])
        lines.append(f"- {key}: {len(df)} rows. Columns: {cols}")
    return "\n".join(lines)


def clear(chat_id: str) -> None:
    """Drops all loaded spreadsheets for a chat — call when the chat itself is deleted."""
    _REGISTRY.pop(chat_id, None)
