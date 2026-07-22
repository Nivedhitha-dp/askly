import { useRef, useState } from "react";
import { api, DocumentOut } from "../api/client";

export default function FileUpload({
  chatId,
  onUploaded,
}: {
  chatId: string;
  onUploaded: (doc: DocumentOut) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const doc = await api.uploadDocument(chatId, file);
        onUploaded(doc);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-ink/25 px-4 py-1.5 text-sm font-medium text-ink-muted transition hover:border-brand hover:text-brand disabled:opacity-50"
      >
        <span className="text-base leading-none">+</span>
        {uploading ? "Uploading…" : "Add source"}
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.txt,.md,.xlsx,.xls,.csv"
        onChange={(e) => handleFiles(e.target.files)}
        disabled={uploading}
        className="hidden"
      />
      {error && (
        <div className="absolute left-0 top-full z-10 mt-1 whitespace-nowrap rounded-md bg-red-50 px-2 py-1 text-xs text-red-600">
          {error}
        </div>
      )}
    </div>
  );
}
