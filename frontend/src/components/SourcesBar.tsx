import { useEffect, useState } from "react";
import { api, DocumentOut } from "../api/client";
import FileUpload from "./FileUpload";

export default function SourcesBar({ chatId }: { chatId: string }) {
  const [documents, setDocuments] = useState<DocumentOut[]>([]);

  function refresh() {
    api.listDocuments(chatId).then(setDocuments).catch(console.error);
  }

  useEffect(refresh, [chatId]);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border-soft bg-surface/60 px-6 py-3">
      <span className="mr-1 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink-muted">
        Sources
      </span>

      {documents.map((d) => (
        <span
          key={d.id}
          className="flex items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3 py-1.5 text-sm"
          title={d.filename}
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded text-[10px] font-bold ${
              d.doc_type === "tabular" ? "bg-gold-soft text-gold" : "bg-brand-soft text-brand"
            }`}
          >
            {d.doc_type === "tabular" ? "#" : "¶"}
          </span>
          <span className="max-w-[10rem] truncate">{d.filename}</span>
        </span>
      ))}

      {documents.length === 0 && (
        <span className="text-sm text-ink-muted">Nothing loaded yet —</span>
      )}

      <FileUpload chatId={chatId} onUploaded={refresh} />
    </div>
  );
}
