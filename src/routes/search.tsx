import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookmarkPlus, RotateCcw, Search, SlidersHorizontal, Tag } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AdCard } from "@/components/AdCard";
import { PriceRangeFilter } from "@/components/PriceRangeFilter";
import { PublicShell } from "@/components/PublicShell";
import { supabase } from "@/integrations/supabase/client";
import { ALGERIA_WILAYAS, getCommunesForWilaya, PAYMENT_OPTIONS } from "@/lib/algeria-locations";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  fetchAds,
  fetchCategories,
  fetchDeliveryCompanies,
  fetchFavoriteAdIds,
  getLocalizedCategoryName,
  getLocalizedDeliveryName,
} from "@/lib/marketplace";
import type { AdSearchFilters } from "@/lib/marketplace";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  wilaya: z.string().optional(),
  commune: z.string().optional(),
  condition: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  negotiable: z.boolean().optional(),
  delivery: z.string().optional(),
  payment: z.string().optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "popular"]).optional(),
});

export const Route = createFileRoute("/search")({
  validateSearch: (input) => searchSchema.parse(input),
  head: () => ({
    meta: [
      { title: "Search Listings — MEGA Marketplace Algeria" },
      {
        name: "description",
        content:
          "Filter classified ads across Algeria's 69 Wilayas by category, commune, DZD price, condition, delivery, and payment options.",
      },
      { property: "og:title", content: "Search Listings — MEGA Marketplace" },
      { property: "og:description", content: "Find deals across all 69 Wilayas in DZD." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

function toFilters(search: z.infer<typeof searchSchema>): AdSearchFilters {
  const filters: AdSearchFilters = {};
  if (search.q !== undefined) {
    filters.q = search.q;
  }
  if (search.category !== undefined) {
    filters.category = search.category;
  }
  if (search.wilaya !== undefined) {
    filters.wilaya = search.wilaya;
  }
  if (search.commune !== undefined) {
    filters.commune = search.commune;
  }
  if (search.condition !== undefined) {
    filters.condition = search.condition;
  }
  if (search.minPrice !== undefined) {
    filters.minPrice = search.minPrice;
  }
  if (search.maxPrice !== undefined) {
    filters.maxPrice = search.maxPrice;
  }
  if (search.negotiable !== undefined) {
    filters.negotiable = search.negotiable;
  }
  if (search.delivery !== undefined) {
    filters.delivery = search.delivery;
  }
  if (search.payment !== undefined) {
    filters.payment = search.payment;
  }
  if (search.sort !== undefined) {
    filters.sort = search.sort;
  }
  return filters;
}

function SearchPage(): React.JSX.Element {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { lang, t } = useI18n();
  const { userId } = useAuth();
  const [keyword, setKeyword] = useState(search.q ?? "");
  const [savingSearch, setSavingSearch] = useState(false);

  const filters = toFilters(search);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });
  const { data: deliveryCompanies = [] } = useQuery({
    queryKey: ["delivery-companies"],
    queryFn: () => fetchDeliveryCompanies(false),
  });
  const { data: ads = [], isLoading } = useQuery({
    queryKey: ["ads", "search", filters],
    queryFn: () => fetchAds(filters),
  });
  const { data: favoriteIds = [] } = useQuery({
    queryKey: ["favorite-ids", userId],
    queryFn: () => (userId === null ? Promise.resolve([]) : fetchFavoriteAdIds(userId)),
    enabled: userId !== null,
  });

  const communes = search.wilaya === undefined ? [] : getCommunesForWilaya(search.wilaya);
  const favSet = new Set(favoriteIds);

  function updateFilter(patch: Partial<z.infer<typeof searchSchema>>): void {
    void navigate({
      to: "/search",
      search: {
        ...search,
        ...patch,
      },
    });
  }

  async function handleSaveSearch(): Promise<void> {
    if (userId === null) {
      toast.info("Please log in to save searches");
      void navigate({ to: "/login" });
      return;
    }
    setSavingSearch(true);
    const labelParts = [search.q, search.category, search.wilaya].filter(
      (v): v is string => v !== undefined && v !== "",
    );
    const name = labelParts.length > 0 ? labelParts.join(" · ") : "All Algeria Listings";
    const { error } = await supabase.from("saved_searches").insert({
      user_id: userId,
      name,
      query: search.q ?? "",
      category_slug: search.category ?? "",
      wilaya: search.wilaya ?? "",
      commune: search.commune ?? "",
      min_price: search.minPrice ?? null,
      max_price: search.maxPrice ?? null,
      condition: search.condition ?? "",
    });
    setSavingSearch(false);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    toast.success("Search saved to your Favorites!");
  }

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-card mb-6 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateFilter({ q: keyword.trim() === "" ? undefined : keyword.trim() });
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                }}
                placeholder={t("searchPlaceholder")}
                className="w-full h-11 ps-10 pe-4 rounded-xl bg-muted border border-border focus:bg-card focus:border-brand-pink outline-none text-sm"
              />
            </div>
            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold hover:opacity-95"
            >
              Search
            </button>
            <button
              type="button"
              disabled={savingSearch}
              onClick={() => void handleSaveSearch()}
              className="h-11 px-4 rounded-xl border border-border bg-card hover:bg-muted text-sm font-medium inline-flex items-center justify-center gap-2"
            >
              <BookmarkPlus size={16} className="text-brand-pink" /> {t("saveSearch")}
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-border">
            <select
              aria-label="Category"
              value={search.category ?? ""}
              onChange={(e) => {
                updateFilter({ category: e.target.value === "" ? undefined : e.target.value });
              }}
              className="h-10 px-3 rounded-xl bg-muted border border-border text-sm outline-none"
            >
              <option value="">{t("allCategories")}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {getLocalizedCategoryName(cat, lang)}
                </option>
              ))}
            </select>

            <select
              aria-label="Wilaya"
              value={search.wilaya ?? ""}
              onChange={(e) => {
                updateFilter({
                  wilaya: e.target.value === "" ? undefined : e.target.value,
                  commune: undefined,
                });
              }}
              className="h-10 px-3 rounded-xl bg-muted border border-border text-sm outline-none"
            >
              <option value="">{t("allWilayas")}</option>
              {ALGERIA_WILAYAS.map((w) => (
                <option key={w.code} value={w.name}>
                  {w.code} - {lang === "ar" ? w.nameAr : w.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Commune"
              value={search.commune ?? ""}
              disabled={communes.length === 0}
              onChange={(e) => {
                updateFilter({ commune: e.target.value === "" ? undefined : e.target.value });
              }}
              className="h-10 px-3 rounded-xl bg-muted border border-border text-sm outline-none disabled:opacity-50"
            >
              <option value="">{t("allCommunes")}</option>
              {communes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Condition"
              value={search.condition ?? ""}
              onChange={(e) => {
                updateFilter({ condition: e.target.value === "" ? undefined : e.target.value });
              }}
              className="h-10 px-3 rounded-xl bg-muted border border-border text-sm outline-none"
            >
              <option value="">{t("allConditions")}</option>
              <option value="NEW">{t("conditionNew")}</option>
              <option value="USED">{t("conditionUsed")}</option>
              <option value="REFURBISHED">{t("conditionRefurbished")}</option>
            </select>

            <select
              aria-label="Delivery"
              value={search.delivery ?? ""}
              onChange={(e) => {
                updateFilter({ delivery: e.target.value === "" ? undefined : e.target.value });
              }}
              className="h-10 px-3 rounded-xl bg-muted border border-border text-sm outline-none"
            >
              <option value="">{t("deliveryOptions")}</option>
              {deliveryCompanies.map((company) => (
                <option key={company.id} value={company.slug}>
                  {getLocalizedDeliveryName(company, lang)}
                </option>
              ))}
            </select>

            <select
              aria-label="Payment"
              value={search.payment ?? ""}
              onChange={(e) => {
                updateFilter({ payment: e.target.value === "" ? undefined : e.target.value });
              }}
              className="h-10 px-3 rounded-xl bg-muted border border-border text-sm outline-none"
            >
              <option value="">{t("paymentOptions")}</option>
              {PAYMENT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt[lang]}
                </option>
              ))}
            </select>
          </div>

          <PriceRangeFilter
            key={`${search.minPrice ?? ""}-${search.maxPrice ?? ""}`}
            min={search.minPrice}
            max={search.maxPrice}
            onApply={(minPrice, maxPrice) => {
              updateFilter({ minPrice, maxPrice });
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              aria-pressed={search.negotiable === true}
              onClick={() => {
                updateFilter({ negotiable: search.negotiable === true ? undefined : true });
              }}
              className={
                search.negotiable === true
                  ? "h-9 px-4 rounded-full bg-brand-gradient text-primary-foreground text-xs font-semibold inline-flex items-center gap-1.5"
                  : "h-9 px-4 rounded-full border border-brand-pink text-brand-pink text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-secondary"
              }
            >
              <Tag size={14} /> {t("deals")}
            </button>

            <div className="flex items-center gap-2">
              <SlidersHorizontal size={15} className="text-muted-foreground" />
              <select
                aria-label="Sort"
                value={search.sort ?? "newest"}
                onChange={(e) => {
                  const val = e.target.value;
                  if (
                    val === "newest" ||
                    val === "price_asc" ||
                    val === "price_desc" ||
                    val === "popular"
                  ) {
                    updateFilter({ sort: val });
                  }
                }}
                className="h-9 px-3 rounded-lg bg-muted border border-border text-xs font-medium outline-none"
              >
                <option value="newest">{t("sortNewest")}</option>
                <option value="price_asc">{t("sortPriceAsc")}</option>
                <option value="price_desc">{t("sortPriceDesc")}</option>
                <option value="popular">{t("sortPopular")}</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setKeyword("");
                  void navigate({ to: "/search", search: {} });
                }}
                className="h-9 px-3 rounded-lg border border-border text-xs font-medium inline-flex items-center gap-1 hover:bg-muted"
              >
                <RotateCcw size={13} /> {t("resetFilters")}
              </button>
            </div>
          </div>
        </div>

        <div className="mb-4 text-sm text-muted-foreground font-medium">{ads.length} result(s)</div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : ads.length === 0 ? (
          <div className="bg-card border border-border rounded-3xl p-12 text-center shadow-card">
            <p className="text-lg font-bold text-foreground">No matching listings found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try broadening your wilaya, price range, or category filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ads.map((ad) => (
              <AdCard key={ad.id} ad={ad} initialFavorited={favSet.has(ad.id)} />
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
