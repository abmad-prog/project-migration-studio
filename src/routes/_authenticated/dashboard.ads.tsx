import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Edit3, Eye, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { formatDzd } from "@/lib/algeria-locations";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { AdStatus } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/dashboard/ads")({
  head: () => ({
    meta: [
      { title: "My Listings — MEGA Marketplace" },
      {
        name: "description",
        content: "Edit, mark as sold, or remove your MEGA Marketplace listings.",
      },
      { property: "og:title", content: "My Listings — MEGA Marketplace" },
      { property: "og:description", content: "Manage your listings on MEGA Marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MyAdsPage,
});

function MyAdsPage(): React.JSX.Element {
  const { userId } = useAuth();
  const { lang } = useI18n();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"ALL" | AdStatus>("ALL");

  const { data: ads = [], isLoading } = useQuery({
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

  const filtered = tab === "ALL" ? ads : ads.filter((a) => a.status === tab);

  async function updateStatus(adId: string, status: AdStatus): Promise<void> {
    const { error } = await supabase.from("ads").update({ status }).eq("id", adId);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    toast.success(`Listing marked as ${status.toLowerCase()}`);
    await queryClient.invalidateQueries({ queryKey: ["my-ads"] });
  }

  async function deleteAd(adId: string): Promise<void> {
    const { error } = await supabase.from("ads").delete().eq("id", adId);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing deleted");
    await queryClient.invalidateQueries({ queryKey: ["my-ads"] });
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold">My Listings</h1>
          <Link
            to="/dashboard/create"
            className="inline-flex items-center gap-2 bg-brand-gradient text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-semibold"
          >
            <Plus size={17} /> Post New Ad
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["ALL", "ACTIVE", "SOLD", "DEACTIVATED"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setTab(status);
              }}
              className={
                tab === status
                  ? "px-4 py-2 rounded-full bg-brand-gradient text-primary-foreground text-xs font-semibold"
                  : "px-4 py-2 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground hover:text-foreground"
              }
            >
              {status}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-3xl p-10 text-center">
            <p className="font-bold">No listings in this view</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((ad) => (
              <div
                key={ad.id}
                className="bg-card border border-border rounded-2xl p-4 shadow-card flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <div className="w-full sm:w-28 h-20 rounded-xl bg-muted overflow-hidden shrink-0">
                  {ad.images[0] === undefined ? (
                    <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                      No photo
                    </div>
                  ) : (
                    <img src={ad.images[0]} alt={ad.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to="/ads/$id"
                    params={{ id: ad.id }}
                    className="font-bold text-base hover:text-brand-pink line-clamp-1"
                  >
                    {ad.title}
                  </Link>
                  <p className="text-sm font-bold text-brand-gradient mt-0.5">
                    {formatDzd(ad.price, lang)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 inline-flex items-center gap-2">
                    <span>{ad.wilaya}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye size={12} /> {ad.views}
                    </span>
                    <span>·</span>
                    <span className="font-semibold">{ad.status}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {ad.status === "ACTIVE" ? (
                    <button
                      type="button"
                      onClick={() => void updateStatus(ad.id, "SOLD")}
                      className="px-3 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted inline-flex items-center gap-1"
                    >
                      <CheckCircle2 size={14} className="text-status-success" /> Mark Sold
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void updateStatus(ad.id, "ACTIVE")}
                      className="px-3 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted inline-flex items-center gap-1"
                    >
                      <RotateCcw size={14} /> Reactivate
                    </button>
                  )}
                  <Link
                    to="/dashboard/ads/$id/edit"
                    params={{ id: ad.id }}
                    className="px-3 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted inline-flex items-center gap-1"
                  >
                    <Edit3 size={14} /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => void deleteAd(ad.id)}
                    className="px-3 py-2 rounded-xl border border-border text-xs font-semibold text-status-error hover:bg-muted inline-flex items-center gap-1"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
