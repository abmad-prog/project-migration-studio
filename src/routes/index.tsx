import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { AdCard } from "@/components/AdCard";
import { CategoryCard } from "@/components/CategoryCard";
import { HeroCarousel } from "@/components/HeroCarousel";
import { PublicShell } from "@/components/PublicShell";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fetchAds, fetchCategories, fetchFavoriteAdIds } from "@/lib/marketplace";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MEGA Marketplace — Buy, Sell & Connect Across Algeria's 69 Wilayas" },
      {
        name: "description",
        content:
          "Discover cars, real estate, phones, electronics, fashion, and jobs across all 69 Algerian Wilayas in DZD (DA). Post free ads and connect via chat, phone, or WhatsApp.",
      },
      { property: "og:title", content: "MEGA Marketplace — Algeria's 69 Wilayas Classifieds" },
      {
        property: "og:description",
        content:
          "Buy and sell locally in DZD with Cash on Delivery, BaridiMob, and instant WhatsApp/chat.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage(): React.JSX.Element {
  const { t } = useI18n();
  const { userId } = useAuth();

  const { data: categories = [], isLoading: loadingCats } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data: ads = [], isLoading: loadingAds } = useQuery({
    queryKey: ["ads", "home"],
    queryFn: () => fetchAds({ sort: "newest" }),
  });

  const { data: favoriteIds = [] } = useQuery({
    queryKey: ["favorite-ids", userId],
    queryFn: () => (userId === null ? Promise.resolve([]) : fetchFavoriteAdIds(userId)),
    enabled: userId !== null,
  });

  const favSet = new Set(favoriteIds);
  const featuredAds = ads.filter((ad) => ad.is_featured).slice(0, 4);
  const latestAds = ads.slice(0, 12);

  return (
    <PublicShell>
      <HeroCarousel />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-7">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            {t("browseByCategory")}
          </h2>
          <Link
            to="/search"
            search={{}}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-pink hover:underline"
          >
            {t("viewAll")} <ArrowRight size={16} />
          </Link>
        </div>

        {loadingCats ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-5">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-5">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        )}
      </section>

      {featuredAds.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-foreground inline-flex items-center gap-2">
              <Sparkles size={22} className="text-brand-pink" />
              {t("featuredListings")}
            </h2>
            <Link
              to="/search"
              search={{ sort: "popular" }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-pink hover:underline"
            >
              {t("viewAll")} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredAds.map((ad) => (
              <AdCard key={ad.id} ad={ad} initialFavorited={favSet.has(ad.id)} />
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            {t("latestListings")}
          </h2>
          <Link
            to="/search"
            search={{}}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-pink hover:underline"
          >
            {t("viewAll")} <ArrowRight size={16} />
          </Link>
        </div>

        {loadingAds ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : latestAds.length === 0 ? (
          <div className="bg-card border border-border rounded-3xl p-10 text-center shadow-card">
            <h3 className="text-xl font-bold text-foreground">{t("noListingsYet")}</h3>
            <p className="text-sm text-muted-foreground mt-2">{t("beFirstToPost")}</p>
            <Link
              to={userId === null ? "/signup" : "/dashboard/create"}
              className="mt-5 inline-flex items-center gap-2 bg-brand-gradient text-primary-foreground px-6 py-3 rounded-xl text-sm font-semibold shadow-card hover:opacity-95"
            >
              <Plus size={18} /> {t("postAd")}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {latestAds.map((ad) => (
              <AdCard key={ad.id} ad={ad} initialFavorited={favSet.has(ad.id)} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-4">
        <div className="rounded-3xl bg-brand-gradient p-8 sm:p-12 text-primary-foreground shadow-card-hover flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold">{t("sellCtaTitle")}</h2>
            <p className="text-sm sm:text-base text-primary-foreground/85 mt-2">
              {t("sellCtaSub")}
            </p>
          </div>
          <Link
            to={userId === null ? "/signup" : "/dashboard/create"}
            className="shrink-0 inline-flex items-center gap-2 bg-card text-brand-pink px-6 py-3.5 rounded-xl font-bold text-sm shadow-card hover:scale-[1.02] transition-transform"
          >
            <Plus size={18} /> {t("postAd")}
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
