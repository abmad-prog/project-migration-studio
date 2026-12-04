import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  BadgeCheck,
  CreditCard,
  Eye,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { AdCard } from "@/components/AdCard";
import { ImageLightbox } from "@/components/ImageLightbox";
import { PublicShell } from "@/components/PublicShell";
import { supabase } from "@/integrations/supabase/client";
import {
  DELIVERY_OPTIONS,
  formatDzd,
  formatWhatsAppNumber,
  PAYMENT_OPTIONS,
} from "@/lib/algeria-locations";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  fetchAdById,
  fetchAds,
  fetchDeliveryCompanies,
  fetchFavoriteAdIds,
  getLocalizedCategoryName,
  getLocalizedDeliveryName,
  toggleFavoriteAd,
} from "@/lib/marketplace";
import type { ReportReason } from "@/lib/marketplace";

export const Route = createFileRoute("/ads/$id")({
  head: () => ({
    meta: [
      { title: "Listing Details — MEGA Marketplace Algeria" },
      {
        name: "description",
        content:
          "View listing photos, price in DZD, wilaya location, delivery & payment options, and contact the seller directly.",
      },
      { property: "og:title", content: "Listing Details — MEGA Marketplace" },
      { property: "og:description", content: "Buy safely on MEGA Marketplace Algeria." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdDetailPage,
});

function AdDetailPage(): React.JSX.Element {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { lang, t } = useI18n();
  const { userId } = useAuth();
  const [activeImg, setActiveImg] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>("SPAM");
  const [reportDesc, setReportDesc] = useState("");
  const [startingChat, setStartingChat] = useState(false);

  const { data: ad, isLoading } = useQuery({
    queryKey: ["ad", id],
    queryFn: () => fetchAdById(id),
  });

  const { data: favoriteIds = [], refetch: refetchFavs } = useQuery({
    queryKey: ["favorite-ids", userId],
    queryFn: () => (userId === null ? Promise.resolve([]) : fetchFavoriteAdIds(userId)),
    enabled: userId !== null,
  });

  const { data: deliveryCompanies = [] } = useQuery({
    queryKey: ["delivery-companies"],
    queryFn: () => fetchDeliveryCompanies(false),
  });

  const { data: similarAds = [] } = useQuery({
    queryKey: ["ads", "similar", ad?.categories?.slug],
    queryFn: () =>
      fetchAds(ad?.categories?.slug === undefined ? {} : { category: ad.categories.slug }),
    enabled: ad?.categories?.slug !== undefined,
  });

  useEffect(() => {
    if (ad !== null && ad !== undefined) {
      void supabase.rpc("increment_ad_views", { _ad_id: ad.id });
    }
  }, [ad]);

  const isFavorited = favoriteIds.includes(id);

  async function handleToggleFavorite(): Promise<void> {
    if (userId === null) {
      toast.info("Please log in to save favorites");
      void navigate({ to: "/login" });
      return;
    }
    try {
      await toggleFavoriteAd(userId, id, isFavorited);
      await refetchFavs();
      toast.success(isFavorited ? "Removed from favorites" : "Added to favorites");
    } catch {
      toast.error("Could not update favorite");
    }
  }

  async function handleStartChat(): Promise<void> {
    if (ad === null || ad === undefined) {
      return;
    }
    if (userId === null) {
      toast.info("Please log in to message the seller");
      void navigate({ to: "/login" });
      return;
    }
    if (userId === ad.user_id) {
      toast.info("This is your own listing");
      return;
    }
    setStartingChat(true);
    const { data: convId, error } = await supabase.rpc("start_or_get_conversation", {
      _other_user_id: ad.user_id,
      _ad_id: ad.id,
    });
    setStartingChat(false);
    if (error !== null || convId === null) {
      toast.error(error?.message ?? "Could not start conversation");
      return;
    }
    void navigate({ to: "/messages", search: { conversationId: convId } });
  }

  async function handleReport(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (userId === null) {
      toast.info("Please log in to report a listing");
      void navigate({ to: "/login" });
      return;
    }
    const { error } = await supabase.from("reports").insert({
      ad_id: id,
      reported_by_id: userId,
      reason: reportReason,
      description: reportDesc.trim() === "" ? null : reportDesc.trim(),
    });
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    toast.success("Report submitted. Our moderation team will review it.");
    setReportOpen(false);
    setReportDesc("");
  }

  if (isLoading) {
    return (
      <PublicShell>
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="h-96 rounded-3xl bg-muted animate-pulse" />
        </div>
      </PublicShell>
    );
  }

  if (ad === null || ad === undefined) {
    return (
      <PublicShell>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Listing not found</h1>
          <Link
            to="/search"
            search={{}}
            className="mt-4 inline-block text-brand-pink font-semibold hover:underline"
          >
            Browse all listings
          </Link>
        </div>
      </PublicShell>
    );
  }

  const phoneNumber = ad.phone;
  const whatsappRaw = ad.whatsapp ?? phoneNumber;
  const whatsappFormatted = whatsappRaw === null ? null : formatWhatsAppNumber(whatsappRaw);
  const currentPhoto = ad.images[activeImg] ?? ad.images[0];

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-card">
              <div className="aspect-[16/10] bg-muted flex items-center justify-center overflow-hidden">
                {currentPhoto === undefined ? (
                  <span className="text-muted-foreground text-sm">No photos uploaded</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxOpen(true);
                    }}
                    aria-label={t("openGallery")}
                    className="w-full h-full cursor-zoom-in"
                  >
                    <img src={currentPhoto} alt={ad.title} className="w-full h-full object-cover" />
                  </button>
                )}
              </div>
              {ad.images.length > 1 && (
                <div className="p-3 flex gap-2 overflow-x-auto border-t border-border">
                  {ad.images.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => {
                        setActiveImg(idx);
                      }}
                      className={
                        idx === activeImg
                          ? "w-20 h-14 rounded-xl overflow-hidden border-2 border-brand-pink shrink-0"
                          : "w-20 h-14 rounded-xl overflow-hidden border border-border opacity-70 hover:opacity-100 shrink-0"
                      }
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-card rounded-3xl border border-border p-6 shadow-card space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-2">
                    {ad.categories !== null && (
                      <Link
                        to="/search"
                        search={{ category: ad.categories.slug }}
                        className="px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-semibold"
                      >
                        {getLocalizedCategoryName(ad.categories, lang)}
                      </Link>
                    )}
                    <span className="px-2.5 py-1 rounded-full bg-muted font-medium">
                      {ad.condition}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye size={13} /> {ad.views} {t("views")}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                    {ad.title}
                  </h1>
                </div>
                <div className="text-end">
                  <p className="text-2xl sm:text-3xl font-extrabold text-brand-gradient">
                    {formatDzd(ad.price, lang)}
                  </p>
                  {ad.negotiable && (
                    <span className="text-xs font-semibold text-status-success">
                      {t("negotiable")}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin size={16} className="text-brand-pink shrink-0" />
                <span>
                  {ad.wilaya}
                  {ad.commune === "" ? "" : ` — ${ad.commune}`}
                </span>
              </div>

              <div className="pt-4 border-t border-border">
                <h2 className="text-base font-bold mb-2">{t("description")}</h2>
                <p className="text-sm text-foreground/85 whitespace-pre-wrap leading-relaxed">
                  {ad.description}
                </p>
              </div>

              {ad.delivery_options.length > 0 && (
                <div className="pt-4 border-t border-border">
                  <h3 className="text-sm font-bold mb-2.5 inline-flex items-center gap-1.5">
                    <Truck size={15} className="text-brand-pink" /> {t("deliveryOptions")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {ad.delivery_options.map((optId) => {
                      const company = deliveryCompanies.find((c) => c.slug === optId);
                      const found = DELIVERY_OPTIONS.find((d) => d.id === optId);
                      const fallback = found === undefined ? optId : found[lang];
                      return (
                        <span
                          key={optId}
                          className="px-3 py-1.5 rounded-full bg-muted text-xs font-medium"
                        >
                          {company === undefined
                            ? fallback
                            : getLocalizedDeliveryName(company, lang)}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {ad.payment_options.length > 0 && (
                <div className="pt-4 border-t border-border">
                  <h3 className="text-sm font-bold mb-2.5 inline-flex items-center gap-1.5">
                    <CreditCard size={15} className="text-brand-pink" /> {t("paymentOptions")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {ad.payment_options.map((optId) => {
                      const found = PAYMENT_OPTIONS.find((p) => p.id === optId);
                      return (
                        <span
                          key={optId}
                          className="px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold"
                        >
                          {found === undefined ? optId : found[lang]}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="bg-card rounded-3xl border border-border p-6 shadow-card space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {t("sellerInfo")}
              </h2>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-brand-gradient text-primary-foreground font-bold flex items-center justify-center overflow-hidden shrink-0">
                  {ad.profiles?.avatar !== null && ad.profiles?.avatar !== undefined ? (
                    <img
                      src={ad.profiles.avatar}
                      alt={ad.profiles.name ?? ""}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (ad.profiles?.name ?? "S").slice(0, 2).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-foreground inline-flex items-center gap-1 truncate">
                    {ad.profiles?.name ?? "Seller"}
                    {ad.profiles?.is_verified === true && (
                      <BadgeCheck size={16} className="text-status-info shrink-0" />
                    )}
                  </p>
                  {ad.profiles !== null && ad.profiles.created_at !== null && (
                    <p className="text-xs text-muted-foreground">
                      {t("memberSince")} {format(new Date(ad.profiles.created_at), "MMM yyyy")}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  disabled={startingChat}
                  onClick={() => void handleStartChat()}
                  className="w-full h-11 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
                >
                  <MessageCircle size={17} /> {t("chatWithSeller")}
                </button>

                {phoneNumber !== null && phoneNumber !== "" && (
                  <a
                    href={`tel:${phoneNumber}`}
                    className="w-full h-11 rounded-xl border-2 border-brand-pink text-brand-pink text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-secondary transition-colors"
                  >
                    <Phone size={17} /> {t("callSeller")}: {phoneNumber}
                  </a>
                )}

                {whatsappFormatted !== null && (
                  <a
                    href={`https://wa.me/${whatsappFormatted}?text=${encodeURIComponent(`Salam, is "${ad.title}" still available on MEGA Marketplace?`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 rounded-xl bg-status-success text-primary-foreground text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95"
                  >
                    <MessageCircle size={17} /> {t("whatsappSeller")}
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => void handleToggleFavorite()}
                  className="w-full h-10 rounded-xl border border-border bg-muted hover:bg-accent text-sm font-medium inline-flex items-center justify-center gap-2"
                >
                  <Heart
                    size={16}
                    className={isFavorited ? "fill-brand-pink text-brand-pink" : ""}
                  />
                  {isFavorited ? "Saved in Favorites" : t("favorites")}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReportOpen((o) => !o);
                  }}
                  className="w-full py-2 text-xs text-muted-foreground hover:text-status-error inline-flex items-center justify-center gap-1.5"
                >
                  <Flag size={13} /> {t("reportAd")}
                </button>
              </div>

              {reportOpen && (
                <form
                  onSubmit={(e) => void handleReport(e)}
                  className="pt-3 border-t border-border space-y-3"
                >
                  <select
                    value={reportReason}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (
                        val === "SPAM" ||
                        val === "FRAUD" ||
                        val === "INAPPROPRIATE" ||
                        val === "FAKE_LISTING" ||
                        val === "HARASSMENT" ||
                        val === "OTHER"
                      ) {
                        setReportReason(val);
                      }
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border text-sm"
                  >
                    <option value="SPAM">Spam</option>
                    <option value="FRAUD">Fraud / Scam</option>
                    <option value="FAKE_LISTING">Fake Listing</option>
                    <option value="INAPPROPRIATE">Inappropriate Content</option>
                    <option value="HARASSMENT">Harassment</option>
                    <option value="OTHER">Other</option>
                  </select>
                  <textarea
                    rows={3}
                    value={reportDesc}
                    onChange={(e) => {
                      setReportDesc(e.target.value);
                    }}
                    placeholder="Describe the issue..."
                    className="w-full p-3 rounded-xl bg-muted border border-border text-sm outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full h-10 rounded-xl bg-status-error text-primary-foreground text-sm font-semibold"
                  >
                    Submit Report
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>

        {similarAds.some((item) => item.id !== ad.id) && (
          <section className="mt-12">
            <h2 className="text-xl font-extrabold mb-5">{t("similarListings")}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similarAds
                .filter((item) => item.id !== ad.id)
                .slice(0, 4)
                .map((item) => (
                  <AdCard
                    key={item.id}
                    ad={item}
                    initialFavorited={favoriteIds.includes(item.id)}
                  />
                ))}
            </div>
          </section>
        )}
      </div>
      <ImageLightbox
        images={ad.images}
        index={ad.images[activeImg] === undefined ? 0 : activeImg}
        title={ad.title}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        onIndexChange={setActiveImg}
      />
    </PublicShell>
  );
}
