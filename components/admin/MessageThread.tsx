"use client";

/**
 * MessageThread — thread/chat bubble view for a contact message,
 * including the admin reply form. Uses Server Actions instead of Supabase.
 */
import { useState, useTransition } from "react";
import { Reply, Send, MailOpen, Mail } from "lucide-react";
import { toast } from "sonner";
import { markMessageRead, saveReply } from "@/app/admin/messages/actions";

type ReplyEntry = { text: string; date: string };

type Message = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  createdAt: string | Date;
  isRead: boolean;
  adminReply?: string | null;
  repliedAt?: string | null;
};

type Props = {
  message: Message;
  onUpdated?: () => void;
};

function parseReplies(raw: string | null | undefined): ReplyEntry[] {
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [{ text: raw, date: new Date().toISOString() }];
  }
}

export function MessageThread({ message: m, onUpdated }: Props) {
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [localRead, setLocalRead] = useState(m.isRead);

  const replies = parseReplies(m.adminReply);

  function handleMarkRead(isRead: boolean) {
    startTransition(async () => {
      const result = await markMessageRead(m.id, isRead);
      if (result?.error) {
        toast.error("Could not update message");
      } else {
        setLocalRead(isRead);
        onUpdated?.();
      }
    });
  }

  function handleSendReply() {
    if (!replyText.trim()) return toast.error("Please write a reply");
    startTransition(async () => {
      const result = await saveReply(m.id, replyText.trim());
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success(`Reply saved`);
        setReplying(false);
        setReplyText("");
        onUpdated?.();
      }
    });
  }

  const createdStr = typeof m.createdAt === "string" ? m.createdAt : m.createdAt.toISOString();

  return (
    <div className="px-5 pb-5 border-t border-border bg-muted/10">
      {/* Chat thread */}
      <div className="mt-6 flex flex-col gap-6">
        {/* Customer message bubble */}
        <div className="flex flex-col gap-1.5 max-w-[85%]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">{m.name}</span>
            <span className="text-[10px] text-muted-foreground">
              {new Date(createdStr).toLocaleString("en-PK")}
            </span>
          </div>
          <div className="bg-background border border-border rounded-xl rounded-tl-sm px-4 py-3 text-sm whitespace-pre-wrap shadow-sm">
            {m.message}
          </div>
        </div>

        {/* Admin reply bubbles */}
        {replies.map((reply, i) => (
          <div key={i} className="flex flex-col gap-1.5 self-end max-w-[85%]">
            <div className="flex items-center justify-end gap-2">
              <span className="text-[10px] text-muted-foreground">
                {new Date(reply.date).toLocaleString("en-PK")}
              </span>
              <span className="font-semibold text-sm text-copper">You (Admin)</span>
            </div>
            <div className="bg-copper text-copper-foreground rounded-xl rounded-tr-sm px-4 py-3 text-sm whitespace-pre-wrap shadow-sm text-left">
              {reply.text}
            </div>
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex items-center gap-2 flex-wrap">
        {!localRead ? (
          <button
            onClick={() => handleMarkRead(true)}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 text-xs rounded-md border border-input px-3 py-1.5 hover:bg-secondary transition disabled:opacity-50"
          >
            <MailOpen className="h-3.5 w-3.5" /> Mark read
          </button>
        ) : (
          <button
            onClick={() => handleMarkRead(false)}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 text-xs rounded-md border border-input px-3 py-1.5 hover:bg-secondary transition disabled:opacity-50"
          >
            <Mail className="h-3.5 w-3.5" /> Mark unread
          </button>
        )}
        <button
          onClick={() => { setReplying(true); setReplyText(""); }}
          className="inline-flex items-center gap-1.5 text-xs rounded-md bg-copper text-white px-3 py-1.5 transition"
        >
          <Reply className="h-3.5 w-3.5" />
          {m.adminReply ? "Reply again" : "Reply"}
        </button>
      </div>

      {/* Reply compose box */}
      {replying && (
        <div className="mt-4 rounded-md border border-border bg-secondary/30 p-4 space-y-3">
          <div className="text-xs font-medium text-muted-foreground">
            Replying to <span className="text-foreground">{m.email}</span>
          </div>
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            rows={4}
            placeholder="Write your reply..."
            autoFocus
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => { setReplying(false); setReplyText(""); }}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
            <button
              onClick={handleSendReply}
              disabled={isPending || !replyText.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-4 py-2 text-sm font-medium disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {isPending ? "Saving…" : "Send reply"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
