import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — MEGA Marketplace" },
      { name: "description", content: "Stay updated on messages, favorites, and listing alerts." },
      { property: "og:title", content: "Notifications — MEGA Marketplace" },
      { property: "og:description", content: "Your MEGA Marketplace notifications." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage(): React.JSX.Element {
  const { userId, refreshProfile } = useAuth();
  const queryClient = useQueryClient();

  const { data: items = [] } = useQuery({
    queryKey: ["notifications", userId],
    queryFn: async () => {
      if (userId === null) {
        return [];
      }
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .neq("type", "MESSAGE")
        .order("created_at", { ascending: false });
      if (error !== null) {
        throw new Error(error.message);
      }
      return data ?? [];
    },
    enabled: userId !== null,
  });

  async function markAllRead(): Promise<void> {
    if (userId === null) {
      return;
    }
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false)
      .neq("type", "MESSAGE");
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    await refreshProfile();
    toast.success("All notifications marked as read");
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Notifications</h1>
          {items.some((n) => !n.is_read) && (
            <button
              type="button"
              onClick={() => {
                void markAllRead();
              }}
              className="px-4 py-2 rounded-xl border border-border bg-card text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-muted"
            >
              <CheckCheck size={15} /> Mark all read
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-card border border-border rounded-3xl p-10 text-center space-y-2">
            <Bell size={28} className="mx-auto text-muted-foreground" />
            <p className="font-bold">You&apos;re all caught up</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {items.map((n) => (
              <div
                key={n.id}
                className={
                  n.is_read
                    ? "bg-card border border-border rounded-2xl p-4"
                    : "bg-secondary border border-brand-pink/30 rounded-2xl p-4"
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-sm">{n.title}</p>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{n.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}