import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ChatSummary } from "../api/client";

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export default function ChatSwitcher({
  chatId,
  currentTitle,
  onChatsChanged,
}: {
  chatId: string;
  currentTitle: string;
  onChatsChanged?: () => void;
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  function refresh() {
    api.listChats().then(setChats).catch(console.error);
  }

  useEffect(() => {
    if (open) refresh();
  }, [open]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setEditingId(null);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  async function handleNewChat() {
    const chat = await api.createChat();
    setOpen(false);
    navigate(`/app/${chat.id}`);
    onChatsChanged?.();
  }

  function startRename(c: ChatSummary) {
    setEditingId(c.id);
    setEditValue(c.title);
  }

  async function commitRename(id: string) {
    const title = editValue.trim();
    setEditingId(null);
    if (!title) return;
    await api.renameChat(id, title);
    refresh();
    if (id === chatId) onChatsChanged?.();
  }

  async function handleDelete(c: ChatSummary) {
    if (!confirm(`Delete "${c.title}"? This can't be undone.`)) return;
    await api.deleteChat(c.id);
    if (c.id === chatId) {
      const remaining = chats.filter((x) => x.id !== c.id);
      if (remaining.length > 0) {
        navigate(`/app/${remaining[0].id}`);
      } else {
        const fresh = await api.createChat();
        navigate(`/app/${fresh.id}`);
      }
    } else {
      refresh();
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex max-w-[16rem] items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-ink-muted transition hover:bg-paper hover:text-ink"
      >
        <span className="truncate">{currentTitle}</span>
        <span className="shrink-0 text-xs">▾</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-20 mt-1 w-80 rounded-xl border border-border-soft bg-surface p-2 shadow-lg">
          <button
            onClick={handleNewChat}
            className="mb-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-brand transition hover:bg-brand-soft"
          >
            <span>+</span> New chat
          </button>
          <div className="max-h-80 overflow-y-auto">
            {chats.map((c) => (
              <div
                key={c.id}
                className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  c.id === chatId ? "bg-paper" : "hover:bg-paper"
                }`}
              >
                {editingId === c.id ? (
                  <input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => commitRename(c.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename(c.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    className="min-w-0 flex-1 rounded border border-brand bg-surface px-1.5 py-0.5 text-sm outline-none"
                  />
                ) : (
                  <button
                    onClick={() => {
                      setOpen(false);
                      navigate(`/app/${c.id}`);
                    }}
                    className="min-w-0 flex-1 truncate text-left"
                  >
                    {c.title}
                  </button>
                )}
                <span className="shrink-0 text-xs text-ink-muted">
                  {relativeTime(c.updated_at)}
                </span>
                <button
                  onClick={() => startRename(c)}
                  aria-label="Rename"
                  className="hidden shrink-0 text-ink-muted hover:text-brand group-hover:inline"
                >
                  ✎
                </button>
                <button
                  onClick={() => handleDelete(c)}
                  aria-label="Delete"
                  className="hidden shrink-0 text-ink-muted hover:text-red-600 group-hover:inline"
                >
                  ✕
                </button>
              </div>
            ))}
            {chats.length === 0 && (
              <div className="px-3 py-2 text-sm text-ink-muted">No chats yet.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
