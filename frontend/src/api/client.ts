const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export interface ChatSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessageOut {
  role: "user" | "assistant";
  content: string;
  created_at: string;
  tools_used?: string[] | null;
}

export interface DocumentOut {
  id: string;
  filename: string;
  doc_type: "text" | "tabular";
  created_at: string;
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${detail}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  health: () => req<{ status: string }>("/api/health"),

  // Chats
  listChats: () => req<ChatSummary[]>("/api/chats"),

  createChat: (title = "New chat") =>
    req<ChatSummary>("/api/chats", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),

  renameChat: (chatId: string, title: string) =>
    req<ChatSummary>(`/api/chats/${chatId}`, {
      method: "PATCH",
      body: JSON.stringify({ title }),
    }),

  deleteChat: (chatId: string) =>
    req<void>(`/api/chats/${chatId}`, { method: "DELETE" }),

  // Messages
  getHistory: (chatId: string) => req<ChatMessageOut[]>(`/api/chats/${chatId}/messages`),

  sendMessage: (chatId: string, message: string) =>
    req<{ reply: string; tools_used: string[] }>(`/api/chats/${chatId}/messages`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }),

  // Documents
  listDocuments: (chatId: string) => req<DocumentOut[]>(`/api/chats/${chatId}/documents`),

  uploadDocument: async (chatId: string, file: File): Promise<DocumentOut> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${BASE_URL}/api/chats/${chatId}/documents/upload`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
};
