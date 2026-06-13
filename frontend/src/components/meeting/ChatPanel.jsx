import { Send } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/Button.jsx";

export const ChatPanel = ({ messages, onSendMessage }) => {
  const [draft, setDraft] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message) {
      return;
    }

    onSendMessage(message);
    setDraft("");
  };

  return (
    <aside className="flex min-h-[320px] flex-col rounded-lg bg-white shadow-soft">
      <div className="border-b border-slate-200 px-4 py-3">
        <h2 className="font-bold text-ink">Chat</h2>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="text-sm text-slate-500">No messages yet.</p>
        ) : (
          messages.map((message) => (
            <div key={message.id ?? `${message.sender?.name}-${message.createdAt}`} className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-bold text-slate-500">{message.sender?.name ?? message.senderName}</p>
              <p className="mt-1 text-sm text-slate-800">{message.message}</p>
            </div>
          ))
        )}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-slate-200 p-3">
        <input
          className="input-field"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Message"
          maxLength={1000}
        />
        <Button type="submit" aria-label="Send message">
          <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
    </aside>
  );
};
