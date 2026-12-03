import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Eye, ListChecks, MessageCircle, Plus } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { formatDzd } from "@/lib/algeria-locations";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  head: () => ({
    meta: [
      { title: "Dashboard — MEGA Marketplace" },
      { name: "description", content: "Manage your listings, messages, and performance on MEGA Marketplace." },
      { property: "og:title", content: "Dashboard — MEGA Marketplace" },
      { property: "og:description", content: "Your seller dashboard on MEGA Marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardOverviewPage,
});

function DashboardOverviewPage(): React.JSX.Element {
  const { userId, profile } = useAuth();
  const { lang } = useI18n();

  const { data: myAds = [] } = useQuery({
    queryKey: ["my-ads", userId],
    queryFn: async () => {
      if (userId === null) {
        return [];
      }
      const { data, error } = await supabase
        .from("ads")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error !== null) {
        throw new Error(error.message);
      }
      return data ?? [];
    },
    enabled: userId !== null,
  });

  const { data: unreadMessages = 0 } = useQuery({
    queryKey: ["unread-messages", userId],
    queryFn: async () => {
      if (userId === null) {
        return 0;
      }
      const { count } = await supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("recipient_id", userId)
        .eq("is_read", false);
      return count ?? 0;
    },
    enabled: userId !== null,
  });

  const activeAds = myAds.filter((a) => a.status === "ACTIVE").length;
  const soldAds = myAds.filter((a) => a.status === "SOLD").length;
  const totalViews = myAds.reduce((sum, a) => sum + a.views, 0);

  return (
    <DashboardShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Welcome back, {profile?.name?.split(" ")[0] ?? "Seller"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Track your listings, views, and buyer conversations across Algeria.
            </p>
          </div>
          <Link
            to="/dashboard/create"
            className="inline-flex items-center gap-2 bg-brand-gradient text-primary-foreground px-5 py-3 rounded-xl text-sm font-semibold shadow-card hover:opacity-95"
          >
            <Plus size={18} /> Post New Ad
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Active Ads", value: activeAds, icon: ListChecks },
            { label: "Sold Items", value: soldAds, icon: CheckCircle2 },
            { label: "Total Views", value: totalViews, icon: Eye },
            { label: "Unread Messages", value: unreadMessages, icon: MessageCircle },
          ].map((stat) => (
            <div key={stat.label} className="bg-card border border-border rounded-2xl p-5 shadow-card">
              <div className="w-10 h-10 rounded-xl bg-secondary text-brand-pink flex items-center justify-center mb-3">
                <stat.icon size={20} />
              </div>
              <p className="text-2xl font-extrabold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-card border border-border rounded-3xl p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Recent Listings</h2>
            <Link to="/dashboard/ads" className="text-xs font-semibold text-brand-pink hover:underline">
              Manage all
            </Link>
          </div>
          {myAds.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              You haven&apos;t posted any ads yet. Click &ldquo;Post New Ad&rdquo; to publish your first item.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {myAds.slice(0, 5).map((ad) => (
                <div key={ad.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <Link to="/ads/$id" params={{ id: ad.id }} className="font-semibold text-sm hover:text-brand-pink truncate block">
                      {ad.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {formatDzd(ad.price, lang)} · {ad.wilaya} · {ad.views} views
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-muted text-xs font-semibold shrink-0">
                    {ad.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}