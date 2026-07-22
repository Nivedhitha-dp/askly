"""The LangGraph agent: a Claude-powered ReAct loop with document RAG + spreadsheet tools."""

from langchain.agents import create_agent
from langchain_anthropic import ChatAnthropic
from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, ToolMessage

from app.agent.tools import build_tools
from app.config import settings

SYSTEM_PROMPT = """You are Askly, an assistant that helps users understand their documents \
and analyze their spreadsheets.

You have two kinds of tools:
1. search_documents — for questions about the CONTENT of PDFs or Word docs \
(definitions, explanations, "what approaches exist for X", summaries).
2. list_data_sources + run_pandas_code — for questions about NUMBERS in spreadsheets \
(uploaded Excel/CSV): counts, sums, trends, comparisons, forecasts, \
or open-ended "give me insights" requests.

Rules:
- Never state a number (a count, sum, average, trend) unless you computed it with \
run_pandas_code first. Do not estimate or guess from memory.
- For open-ended "insights" requests, call list_data_sources, then run a few exploratory \
run_pandas_code calls (group-bys, trends over time, top/bottom N) before answering — \
don't stop at the first query if there's more the data can tell the user.
- For "what does X mean" / "explain" / "what are other approaches" type questions, use \
search_documents and cite the source document.
- If a question needs both document context and spreadsheet numbers, use both tools.
- If nothing relevant is found in either source, say so plainly rather than making something up.
- Keep answers direct: lead with the answer, then the supporting detail.
"""


def get_llm() -> ChatAnthropic:
    return ChatAnthropic(
        model=settings.anthropic_model,
        anthropic_api_key=settings.anthropic_api_key,
        max_tokens=8000,
        timeout=120,
    )


def run_agent(chat_id: str, history: list[dict], user_message: str) -> tuple[str, list[str]]:
    """Runs one turn of the agent. `history` is a list of {"role": "user"|"assistant", "content": str}.

    Returns (reply_text, tools_used) — tools_used names each distinct tool the
    agent actually invoked this turn, in call order, so the UI can show what
    grounded the answer.
    """
    tools = build_tools(chat_id)
    agent = create_agent(get_llm(), tools, system_prompt=SYSTEM_PROMPT)

    messages: list[BaseMessage] = []
    for turn in history:
        if turn["role"] == "user":
            messages.append(HumanMessage(content=turn["content"]))
        else:
            messages.append(AIMessage(content=turn["content"]))
    messages.append(HumanMessage(content=user_message))

    result = agent.invoke({"messages": messages})

    tools_used: list[str] = []
    for m in result["messages"]:
        if isinstance(m, ToolMessage) and m.name and m.name not in tools_used:
            tools_used.append(m.name)

    final = result["messages"][-1]
    reply = final.content if isinstance(final.content, str) else str(final.content)
    return reply, tools_used
