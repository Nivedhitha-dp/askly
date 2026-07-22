"""A minimal AST-restricted Python REPL for the pandas analysis tool.

Reimplemented in-house instead of depending on `langchain_experimental`
(officially sunset — https://github.com/langchain-ai/langchain-experimental/issues/87).
Same shape as that package's `PythonAstREPLTool._run`: run every statement but
the last with `exec`, then `eval` the final expression so the tool can return
a value instead of just captured stdout.

SECURITY NOTE: this is AST-restricted, not a full sandbox — it runs
model-generated code in-process via `exec`/`eval`. Fine for personal/internal
use; isolate it (subprocess, container) before exposing to untrusted users.
"""

import ast
import re
from contextlib import redirect_stdout
from io import StringIO


def _sanitize(query: str) -> str:
    """Strips leading/trailing whitespace, backticks, and a leading "python" label —
    handles the common case of the model wrapping code in a markdown fence."""
    query = re.sub(r"^(\s|`)*(?i:python)?\s*", "", query)
    query = re.sub(r"(\s|`)*$", "", query)
    return query


def run_python(code: str, local_vars: dict) -> str:
    """Executes `code` with the given locals available, returning the final
    expression's value (or captured stdout if the code has no trailing
    expression). Errors are returned as a string rather than raised, so the
    agent can see and recover from them."""
    try:
        cleaned = _sanitize(code)
        tree = ast.parse(cleaned)
        if not tree.body:
            return ""

        *body, last = tree.body
        if body:
            exec(ast.unparse(ast.Module(body, type_ignores=[])), {}, local_vars)

        last_src = ast.unparse(ast.Module([last], type_ignores=[]))
        buffer = StringIO()
        try:
            with redirect_stdout(buffer):
                result = eval(last_src, {}, local_vars)
            if result is None:
                return buffer.getvalue()
            return str(result)
        except Exception:
            with redirect_stdout(buffer):
                exec(last_src, {}, local_vars)
            return buffer.getvalue()
    except Exception as e:
        return f"{type(e).__name__}: {e}"
