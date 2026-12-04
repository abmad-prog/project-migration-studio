import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Heart, MapPin, Truck } from "lucide-react";
import { toast } from "sonner";
import { formatDzd } from "@/lib/algeria-locations";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { toggleFavoriteAd } from "@/lib/marketplace";
import type { AdWithRelations } from "@/lib/marketplace";
import { cn } from "@/lib/utils";

interface AdCardProps {
  ad: AdWithRelations;
  initialFavorited?: boolean;
  onFavoriteChange?: (adId: string, favorited: boolean) => void;
}

export function AdCard({
  ad,
  initialFavorited = false,
  onFavoriteChange,
}: AdCardProps): React.JSX.Element {
  const [favorited, setFavorited] = useState(initialFavorited);
  const { userId } = useAuth();
  const { lang, t } = useI18n();
  const navigate = useNavigate();

  const firstImage = ad.images[0];
  const conditionLabel =
    ad.condition === "NEW"
      ? t("conditionNew")
      : ad.condition === "REFURBISHED"
        ? t("conditionRefurbished")
        : t("conditionUsed");

  async function handleFavorite(e: React.MouseEvent): Promise<void> {
    e.preventDefault();
    e.stopPropagation();
    if (userId === null) {
      toast.info("Please log in to save favorites");
      void navigate({ to: "/login" });
      return;
    }
    const prev = favorited;
    setFavorited(!prev);
    try {
      const next = await toggleFavoriteAd(userId, ad.id, prev);
      onFavoriteChange?.(ad.id, next);
    } catch {
      setFavorited(prev);
      toast.error("Could not update favorite");
    }
  }

  return (
    <Link to="/ads/$id" params={{ id: ad.id }} className="group block">
      <div className="bg-card rounded-2xl shadow-card border border-border overflow-hidden transition-all duration-200 group-hover:shadow-card-hover group-hover:-translate-y-0.5">
        <div className="relative aspect-[16/10] bg-muted overflow-hidden">
          {firstImage === undefined ? (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
              No photo
            </div>
          ) : (
            <img
              src={firstImage}
              alt={ad.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}

          {ad.is_featured && (
            <span className="absolute top-3 start-3 rounded-full bg-brand-gradient px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-card">
              {t("featured")}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => void handleFavorite(e)}
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            className="absolute top-3 end-3 w-9 h-9 rounded-full bg-card/95 flex items-center justify-center shadow-card hover:scale-105 transition-transform"
          >
            <Heart
              size={18}
              className={cn(
                favorited ? "fill-brand-pink text-brand-pink" : "text-muted-foreground",
              )}
            />
          </button>

          <span className="absolute bottom-3 start-3 rounded-full bg-dark-surface/80 px-2.5 py-0.5 text-[11px] font-medium text-primary-foreground">
            {conditionLabel}
          </span>
        </div>

        <div className="p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-extrabold text-brand-gradient">
              {formatDzd(ad.price, lang)}
            </p>
            {ad.negotiable && (
              <span className="text-[11px] font-medium text-muted-foreground">
                {t("negotiable")}
              </span>
            )}
          </div>
          <h3 className="text-sm font-semibold text-foreground mt-1 line-clamp-1">{ad.title}</h3>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mt-2.5">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin size={13} className="shrink-0" />
              <span className="truncate">
                {ad.wilaya}
                {ad.commune === "" ? "" : `, ${ad.commune}`}
              </span>
            </span>
            <span className="shrink-0 whitespace-nowrap">
              {formatDistanceToNow(new Date(ad.created_at), { addSuffix: true })}
            </span>
          </div>
          {ad.delivery_options.length > 0 && (
            <div className="mt-2.5 pt-2.5 border-t border-border flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Truck size={12} className="text-brand-pink shrink-0" />
              <span className="truncate">{ad.delivery_options.length} delivery option(s)</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
