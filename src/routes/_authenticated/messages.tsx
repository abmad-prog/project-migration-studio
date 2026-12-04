import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowLeft, ImagePlus, Send } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { UNREAD_MESSAGES_KEY } from "@/hooks/use-unread-messages";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { uploadMarketplaceFile } from "@/lib/marketplace";

const msgSearchSchema = z.object({
  conversationId: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/messages")({
  validateSearch: (input) => msgSearchSchema.parse(input),
  head: () => ({
    meta: [
      { title: "Messages — MEGA Marketplace" },
      { name: "description", content: "Real-time buyer and seller messaging on MEGA Marketplace." },
      { property: "og:title", content: "Messages — MEGA Marketplace" },
      { property: "og:description", content: "Chat in real time with buyers and sellers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MessagesPage,
});

function MessagesPage(): React.JSX.Element {
  const { conversationId } = Route.useSearch();
  const { userId } = useAuth();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(conversationId ?? null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (conversationId !== undefined) {
      setActiveId(conversationId);
    }
  }, [conversationId]);

  const { data: conversations = [] } = useQuery({
    queryKey: ["conversations", userId],
    queryFn: async () => {
      if (userId === null) {
        return [];
      }
      const { data, error } = await supabase
        .from("conversations")
        .select(
          "id, ad_id, updated_at, conversation_participants(user_id, profiles(id, name, avatar))",
        )
        .order("updated_at", { ascending: false });
      if (error !== null) {
        throw new Error(error.message);
      }
      return data ?? [];
    },
    enabled: userId !== null,
  });

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;
  const otherParticipant =
    activeConv?.conversation_participants.find((p) => p.user_id !== userId)?.profiles ?? null;

  const { data: messages = [] } = useQuery({
    queryKey: ["messages", activeId],
    queryFn: async () => {
      if (activeId === null) {
        return [];
      }
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", activeId)
        .order("created_at", { ascending: true });
      if (error !== null) {
        throw new Error(error.message);
      }
      return data ?? [];
    },
    enabled: activeId !== null,
  });

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    if (activeId !== null) {
      const channel = supabase
        .channel(`conv-messages-${activeId}-${Math.random().toString(36).slice(2)}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `conversation_id=eq.${activeId}`,
          },
          () => {
            void queryClient.invalidateQueries({ queryKey: ["messages", activeId] });
          },
        )
        .subscribe();
      cleanup = () => {
        void supabase.removeChannel(channel);
      };
    }
    return cleanup;
  }, [activeId, queryClient]);

  // Opening a conversation reads it, including messages that arrive while it is open.
  useEffect(() => {
    if (userId === null || activeId === null) {
      return;
    }
    const hasUnread = messages.some((msg) => msg.recipient_id === userId && !msg.is_read);
    if (!hasUnread) {
      return;
    }
    async function markRead(me: string, conversation: string): Promise<void> {
      const { error } = await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("conversation_id", conversation)
        .eq("recipient_id", me)
        .eq("is_read", false);
      if (error === null) {
        await queryClient.invalidateQueries({ queryKey: [UNREAD_MESSAGES_KEY] });
      }
    }
    void markRead(userId, activeId);
  }, [activeId, messages, queryClient, userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function sendMessage(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (userId === null || activeId === null || text.trim() === "") {
      return;
    }
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      conversation_id: activeId,
      sender_id: userId,
      recipient_id: otherParticipant?.id ?? null,
      content: text.trim(),
    });
    setSending(false);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    setText("");
    void queryClient.invalidateQueries({ queryKey: ["messages", activeId] });
  }

  async function sendImage(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (userId === null || activeId === null || file === undefined) {
      return;
    }
    try {
      const url = await uploadMarketplaceFile(userId, file, "chat");
      const { error } = await supabase.from("messages").insert({
        conversation_id: activeId,
        sender_id: userId,
        recipient_id: otherParticipant?.id ?? null,
        media_url: url,
        media_type: "IMAGE",
      });
      if (error !== null) {
        throw new Error(error.message);
      }
      void queryClient.invalidateQueries({ queryKey: ["messages", activeId] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send photo");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="h-screen flex flex-col bg-surface-soft">
      <header className="h-14 bg-card border-b border-border px-4 flex items-center justify-between shrink-0">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold hover:text-brand-pink"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>
        <span className="text-sm font-bold">Messages</span>
        <div className="w-20" />
      </header>

      <div className="flex-1 min-h-0 flex max-w-7xl w-full mx-auto bg-card border-x border-border">
        <aside
          className={
            activeId === null
              ? "w-full sm:w-80 border-e border-border overflow-y-auto shrink-0"
              : "hidden sm:block sm:w-80 border-e border-border overflow-y-auto shrink-0"
          }
        >
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No conversations yet. Start a chat from any listing page!
            </div>
          ) : (
            conversations.map((conv) => {
              const peer =
                conv.conversation_participants.find((p) => p.user_id !== userId)?.profiles ?? null;
              const selected = conv.id === activeId;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setActiveId(conv.id);
                  }}
                  className={
                    selected
                      ? "w-full p-4 text-start bg-secondary border-b border-border flex items-center gap-3"
                      : "w-full p-4 text-start hover:bg-muted border-b border-border flex items-center gap-3"
                  }
                >
                  <div className="w-10 h-10 rounded-full bg-brand-gradient text-primary-foreground font-bold text-xs flex items-center justify-center shrink-0">
                    {(peer?.name ?? "U").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold truncate">{peer?.name ?? "Conversation"}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(conv.updated_at), "MMM d, HH:mm")}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        <section
          className={
            activeId === null
              ? "hidden sm:flex flex-1 flex-col min-w-0"
              : "flex flex-1 flex-col min-w-0"
          }
        >
          {activeId === null ? (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
              Select a conversation to start chatting in real time.
            </div>
          ) : (
            <>
              <div className="h-14 px-5 border-b border-border flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(null);
                  }}
                  aria-label={t("backToConversations")}
                  className="sm:hidden p-2 -ms-2"
                >
                  <ArrowLeft size={18} className="rtl:rotate-180" />
                </button>
                <p className="font-bold text-sm">{otherParticipant?.name ?? "Chat"}</p>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-surface-soft">
                {messages.map((msg) => {
                  const mine = msg.sender_id === userId;
                  return (
                    <div key={msg.id} className={mine ? "flex justify-end" : "flex justify-start"}>
                      <div
                        className={
                          mine
                            ? "max-w-[75%] rounded-2xl px-4 py-2.5 bg-brand-gradient text-primary-foreground text-sm"
                            : "max-w-[75%] rounded-2xl px-4 py-2.5 bg-card border border-border text-foreground text-sm"
                        }
                      >
                        {msg.media_url !== null && (
                          <img
                            src={msg.media_url}
                            alt="Attachment"
                            className="rounded-xl max-h-56 mb-1.5"
                          />
                        )}
                        {msg.content !== null && (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        )}
                        <p className="text-[10px] opacity-70 mt-1 text-end">
                          {format(new Date(msg.created_at), "HH:mm")}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
              <form
                onSubmit={(e) => void sendMessage(e)}
                className="p-3 border-t border-border flex items-center gap-2"
              >
                <label className="p-2.5 rounded-xl bg-muted hover:bg-accent cursor-pointer text-muted-foreground">
                  <ImagePlus size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void sendImage(e)}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                  }}
                  placeholder="Type a message..."
                  className="flex-1 h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="h-11 px-5 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Send size={15} /> Send
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
