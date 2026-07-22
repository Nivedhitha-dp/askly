import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { api, ChatMessageOut } from "../api/client";

const TOOL_LABELS: Record<string, { label: string; className: string }> = {
  search_documents: { label: "Searched documents", className: "bg-brand-soft text-brand" },
  list_data_sources: { label: "Checked data sources", className: "bg-gold-soft text-gold" },
  run_pandas_code: { label: "Ran a data query", className: "bg-gold-soft text-gold" },
};

function ToolBadges({ tools }: { tools?: string[] | null }) {
  if (!tools || tools.length === 0) return null;
  return (
    <div className="mb-2 flex flex-wrap gap-1.5">
      {tools.map((t) => {
        const meta = TOOL_LABELS[t] ?? { label: t, className: "bg-border-soft text-ink-muted" };
        return (
          <span
            key={t}
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
          >
            {meta.label}
          </span>
        );
      })}
    </div>
  );
}

export default function Chat({
  chatId,
  onMessageSent,
}: {
  chatId: string;
  onMessageSent?: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessageOut[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.getHistory(chatId).then(setMessages).catch(console.error);
  }, [chatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content: text, created_at: new Date().toISOString() },
    ]);
    setLoading(true);
    try {
      const { reply, tools_used } = await api.sendMessage(chatId, text);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: reply,
          created_at: new Date().toISOString(),
          tools_used,
        },
      ]);
      onMessageSent?.();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err instanceof Error ? err.message : String(err)}`,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  // Pair up each user question with the assistant answer that follows it, so
  // we can render one "entry" per turn instead of a stacked bubble log.
  const entries: { question?: ChatMessageOut; answer?: ChatMessageOut }[] = [];
  for (const m of messages) {
    if (m.role === "user") {
      entries.push({ question: m });
    } else if (entries.length > 0) {
      entries[entries.length - 1].answer = m;
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-8">
          {entries.length === 0 && (
            <div className="mx-auto mt-16 max-w-md text-center">
              <p className="font-display text-xl font-medium text-ink-muted">
                "What does X mean in this doc?" or "How many orders did we get
                last week?"
              </p>
              <p className="mt-3 text-sm text-ink-muted">
                Add a document or spreadsheet above, then ask your first question.
              </p>
            </div>
          )}

          {entries.map((entry, i) => (
            <div key={i}>
              {entry.question && (
                <p className="flex items-baseline gap-2 font-display text-lg font-medium leading-snug text-ink">
                  <span className="text-brand">→</span>
                  {entry.question.content}
                </p>
              )}
              {entry.answer ? (
                <div className="mt-3 rounded-xl border-l-4 border-brand bg-surface px-5 py-4 shadow-sm">
                  <ToolBadges tools={entry.answer.tools_used} />
                  <div className="answer-body text-[15px] leading-relaxed text-ink">
                    <ReactMarkdown>{entry.answer.content}</ReactMarkdown>
                  </div>
                </div>
              ) : (
                loading &&
                i === entries.length - 1 && (
                  <div className="mt-3 rounded-xl border-l-4 border-border-soft bg-surface px-5 py-4">
                    <p className="animate-pulse text-sm text-ink-muted">
                      Working on it…
                    </p>
                  </div>
                )
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="border-t border-border-soft bg-surface px-6 py-5">
        <div className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-border-soft bg-paper px-2 py-2 shadow-sm focus-within:border-brand">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask about your documents or data..."
            rows={1}
            className="max-h-40 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            aria-label="Send"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-hover disabled:opacity-40"
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}
