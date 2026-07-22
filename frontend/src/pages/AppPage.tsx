import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Chat from "../components/Chat";
import ChatSwitcher from "../components/ChatSwitcher";
import SourcesBar from "../components/SourcesBar";
import { api, ChatSummary } from "../api/client";

const LAST_CHAT_KEY = "askly_last_chat_id";

/** No :chatId in the URL yet — resolve to the last-used chat, the most
 * recently active one, or a freshly created one, then redirect there. */
function ChatResolver() {
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const chats = await api.listChats();
      if (cancelled) return;

      const lastId = localStorage.getItem(LAST_CHAT_KEY);
      const target =
        chats.find((c) => c.id === lastId) ?? chats[0] ?? (await api.createChat());

      navigate(`/app/${target.id}`, { replace: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div className="flex h-screen items-center justify-center bg-paper text-sm text-ink-muted">
      Loading your workspace…
    </div>
  );
}

function Workspace({ chatId }: { chatId: string }) {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [copied, setCopied] = useState(false);
  const copyTimeout = useRef<number>();

  function refreshChats() {
    api.listChats().then(setChats).catch(console.error);
  }

  useEffect(() => {
    localStorage.setItem(LAST_CHAT_KEY, chatId);
    refreshChats();
  }, [chatId]);

  const currentTitle = chats.find((c) => c.id === chatId)?.title ?? "Chat";

  async function handleDownload() {
    const history = await api.getHistory(chatId);
    const lines: string[] = [`# ${currentTitle}`, ""];
    for (const m of history) {
      lines.push(m.role === "user" ? "## You asked" : "## Askly answered", "", m.content, "");
    }
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentTitle.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "chat"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleShare() {
    const url = `${window.location.origin}${window.location.pathname}#/app/${chatId}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.clearTimeout(copyTimeout.current);
    copyTimeout.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex h-screen flex-col bg-paper">
      <header className="flex shrink-0 items-center gap-2 border-b border-border-soft bg-surface px-5 py-2.5">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-sm font-medium text-ink-muted transition hover:text-ink"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-xs font-semibold text-white">
            A
          </span>
        </Link>
        <span className="text-border-soft">/</span>
        <ChatSwitcher chatId={chatId} currentTitle={currentTitle} onChatsChanged={refreshChats} />

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition hover:bg-paper hover:text-ink"
          >
            Download
          </button>
          <button
            onClick={handleShare}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition hover:bg-paper hover:text-ink"
          >
            {copied ? "Link copied!" : "Share"}
          </button>
        </div>
      </header>

      <SourcesBar chatId={chatId} />

      <div className="flex min-h-0 flex-1">
        <Chat chatId={chatId} onMessageSent={refreshChats} />
      </div>
    </div>
  );
}

export default function AppPage() {
  const { chatId } = useParams<{ chatId: string }>();
  if (!chatId) return <ChatResolver />;
  // Remount the whole workspace on chat switch so per-chat component state resets cleanly.
  return <Workspace key={chatId} chatId={chatId} />;
}
