import type { AdWithRelations, AdSearchFilters, SavedSearchRow } from "@/lib/marketplace";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Heart, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdCard } from "@/components/AdCard";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/favorites")({
  head: () => ({
    meta: [
      { title: "Favorites & Saved Searches — MEGA Marketplace" },
      {
        name: "description",
        content: "Access your saved listings and saved search filters on MEGA Marketplace.",
      },
      { property: "og:title", content: "Favorites & Saved Searches — MEGA Marketplace" },
      { property: "og:description", content: "Your saved ads and searches." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FavoritesPage,
});

function toSearchParams(item: SavedSearchRow): AdSearchFilters {
  const params: AdSearchFilters = {};
  if (item.query !== null && item.query !== "") {
    params.q = item.query;
  }
  if (item.category_slug !== null && item.category_slug !== "") {
    params.category = item.category_slug;
  }
  if (item.wilaya !== null && item.wilaya !== "") {
    params.wilaya = item.wilaya;
  }
  if (item.commune !== null && item.commune !== "") {
    params.commune = item.commune;
  }
  if (item.condition !== null && item.condition !== "") {
    params.condition = item.condition;
  }
  if (item.min_price !== null) {
    params.minPrice = item.min_price;
  }
  if (item.max_price !== null) {
    params.maxPrice = item.max_price;
  }
  return params;
}

function FavoritesPage(): React.JSX.Element {
  const { userId } = useAuth();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"listings" | "searches">("listings");

  const { data: favAds = [] } = useQuery({
    queryKey: ["favorites-full", userId],
    queryFn: async (): Promise<Array<AdWithRelations>> => {
      if (userId === null) {
        return [];
      }
      const { data, error } = await supabase
        .from("favorites")
        .select(
          "ads(*, categories(id, name, name_fr, name_ar, slug, icon), profiles(id, name, avatar, is_verified, wilaya, commune, phone, whatsapp, created_at))",
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error !== null) {
        throw new Error(error.message);
      }
      const results: Array<AdWithRelations> = [];
      for (const row of data ?? []) {
        if (row.ads !== null) {
          results.push(row.ads);
        }
      }
      return results;
    },
    enabled: userId !== null,
  });

  const { data: savedSearches = [] } = useQuery({
    queryKey: ["saved-searches", userId],
    queryFn: async () => {
      if (userId === null) {
        return [];
      }
      const { data, error } = await supabase
        .from("saved_searches")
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

  async function deleteSavedSearch(id: string): Promise<void> {
    const { error } = await supabase.from("saved_searches").delete().eq("id", id);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    toast.success("Saved search removed");
    await queryClient.invalidateQueries({ queryKey: ["saved-searches"] });
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">{t("favorites")}</h1>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("listings");
            }}
            className={
              tab === "listings"
                ? "px-4 py-2 rounded-full bg-brand-gradient text-primary-foreground text-xs font-semibold inline-flex items-center gap-1.5"
                : "px-4 py-2 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground inline-flex items-center gap-1.5"
            }
          >
            <Heart size={14} /> {t("savedListings")} ({favAds.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("searches");
            }}
            className={
              tab === "searches"
                ? "px-4 py-2 rounded-full bg-brand-gradient text-primary-foreground text-xs font-semibold inline-flex items-center gap-1.5"
                : "px-4 py-2 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground inline-flex items-center gap-1.5"
            }
          >
            <Bookmark size={14} /> {t("savedSearches")} ({savedSearches.length})
          </button>
        </div>

        {tab === "listings" ? (
          favAds.length === 0 ? (
            <div className="bg-card border border-border rounded-3xl p-10 text-center">
              <p className="font-bold">No favorite listings yet</p>
              <Link
                to="/search"
                search={{}}
                className="mt-3 inline-block text-sm font-semibold text-brand-pink hover:underline"
              >
                Browse listings
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favAds.map((ad) => (
                <AdCard
                  key={ad.id}
                  ad={ad}
                  initialFavorited
                  onFavoriteChange={() => {
                    void queryClient.invalidateQueries({ queryKey: ["favorites-full"] });
                  }}
                />
              ))}
            </div>
          )
        ) : savedSearches.length === 0 ? (
          <div className="bg-card border border-border rounded-3xl p-10 text-center">
            <p className="font-bold">No saved searches yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Use &ldquo;Save this search&rdquo; on the search page to bookmark your favorite Wilaya
              & category filters.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedSearches.map((item) => (
              <div
                key={item.id}
                className="bg-card border border-border rounded-2xl p-4 shadow-card flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-sm">{item.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {[item.wilaya, item.commune, item.category_slug, item.condition]
                      .filter((v) => v !== null && v !== "")
                      .join(" · ") || "All filters"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to="/search"
                    search={toSearchParams(item)}
                    className="px-3.5 py-2 rounded-xl bg-brand-gradient text-primary-foreground text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Search size={13} /> Open
                  </Link>
                  <button
                    type="button"
                    onClick={() => void deleteSavedSearch(item.id)}
                    aria-label="Delete saved search"
                    className="p-2 rounded-xl border border-border text-status-error hover:bg-muted"
                  >
                    <Trash2 size={15} />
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
