import { supabase } from "@/integrations/supabase/client";
import type { Enums, Tables } from "@/integrations/supabase/types";
import type { Language } from "./i18n";

export type CategoryRow = Tables<"categories">;
export type AdRow = Tables<"ads">;
export type ProfileRow = Tables<"profiles">;
export type SavedSearchRow = Tables<"saved_searches">;
export type NotificationRow = Tables<"notifications">;
export type ReportRow = Tables<"reports">;
export type AdCondition = Enums<"ad_condition">;
export type AdStatus = Enums<"ad_status">;
export type ReportReason = Enums<"report_reason">;
export type ReportStatus = Enums<"report_status">;

export interface AdWithRelations extends AdRow {
  categories: Pick<CategoryRow, "id" | "name" | "name_fr" | "name_ar" | "slug" | "icon"> | null;
  profiles: Pick<
    ProfileRow,
    "id" | "name" | "avatar" | "is_verified" | "wilaya" | "commune" | "phone" | "whatsapp" | "created_at"
  > | null;
}

export interface CategoryWithCount extends CategoryRow {
  adCount: number;
}

export interface AdSearchFilters {
  q?: string;
  category?: string;
  wilaya?: string;
  commune?: string;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  negotiable?: boolean;
  delivery?: string;
  payment?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
}

export function getLocalizedCategoryName(
  cat: Pick<CategoryRow, "name" | "name_fr" | "name_ar">,
  lang: Language,
): string {
  if (lang === "ar") {
    return cat.name_ar;
  }
  if (lang === "fr") {
    return cat.name_fr;
  }
  return cat.name;
}

export async function fetchCategories(): Promise<CategoryWithCount[]> {
  const [catsRes, adsRes] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase.from("ads").select("category_id").eq("status", "ACTIVE"),
  ]);

  if (catsRes.error !== null) {
    throw new Error(catsRes.error.message);
  }

  const counts = new Map<string, number>();
  for (const row of adsRes.data ?? []) {
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }

  return (catsRes.data ?? []).map((cat) => ({
    ...cat,
    adCount: counts.get(cat.id) ?? 0,
  }));
}

export async function fetchAds(filters: AdSearchFilters = {}): Promise<AdWithRelations[]> {
  let query = supabase
    .from("ads")
    .select(
      "*, categories(id, name, name_fr, name_ar, slug, icon), profiles(id, name, avatar, is_verified, wilaya, commune, phone, whatsapp, created_at)",
    )
    .eq("status", "ACTIVE");

  if (filters.q !== undefined && filters.q.trim() !== "") {
    const term = filters.q.trim();
    query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,wilaya.ilike.%${term}%,commune.ilike.%${term}%`);
  }
  if (filters.wilaya !== undefined && filters.wilaya !== "") {
    query = query.eq("wilaya", filters.wilaya);
  }
  if (filters.commune !== undefined && filters.commune !== "") {
    query = query.eq("commune", filters.commune);
  }
  if (
    filters.condition === "NEW" ||
    filters.condition === "USED" ||
    filters.condition === "REFURBISHED"
  ) {
    query = query.eq("condition", filters.condition);
  }
  if (filters.minPrice !== undefined && Number.isFinite(filters.minPrice)) {
    query = query.gte("price", filters.minPrice);
  }
  if (filters.maxPrice !== undefined && Number.isFinite(filters.maxPrice)) {
    query = query.lte("price", filters.maxPrice);
  }
  if (filters.negotiable === true) {
    query = query.eq("negotiable", true);
  }
  if (filters.delivery !== undefined && filters.delivery !== "") {
    query = query.contains("delivery_options", [filters.delivery]);
  }
  if (filters.payment !== undefined && filters.payment !== "") {
    query = query.contains("payment_options", [filters.payment]);
  }

  if (filters.sort === "price_asc") {
    query = query.order("price", { ascending: true });
  } else if (filters.sort === "price_desc") {
    query = query.order("price", { ascending: false });
  } else if (filters.sort === "popular") {
    query = query.order("views", { ascending: false });
  } else {
    query = query.order("is_featured", { ascending: false }).order("created_at", { ascending: false });
  }

  const { data, error } = await query.limit(60);
  if (error !== null) {
    throw new Error(error.message);
  }

  const rows: AdWithRelations[] = data ?? [];
  if (filters.category !== undefined && filters.category !== "") {
    return rows.filter((ad) => ad.categories?.slug === filters.category);
  }
  return rows;
}

export async function fetchAdById(id: string): Promise<AdWithRelations | null> {
  const { data, error } = await supabase
    .from("ads")
    .select(
      "*, categories(id, name, name_fr, name_ar, slug, icon), profiles(id, name, avatar, is_verified, wilaya, commune, phone, whatsapp, created_at)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error !== null) {
    throw new Error(error.message);
  }
  return data ?? null;
}

export async function uploadMarketplaceFile(userId: string, file: File, folder: string): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const safeExt = ext.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8) || "jpg";
  const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error } = await supabase.storage.from("marketplace-media").upload(path, file, {
    contentType: file.type || "image/jpeg",
    upsert: false,
  });
  if (error !== null) {
    throw new Error(error.message);
  }

  return `/api/public/media?path=${encodeURIComponent(path)}`;
}

export async function fetchFavoriteAdIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase.from("favorites").select("ad_id").eq("user_id", userId);
  if (error !== null) {
    throw new Error(error.message);
  }
  return (data ?? []).map((f) => f.ad_id);
}

export async function toggleFavoriteAd(userId: string, adId: string, currentlyFavorited: boolean): Promise<boolean> {
  if (currentlyFavorited) {
    const { error } = await supabase.from("favorites").delete().eq("user_id", userId).eq("ad_id", adId);
    if (error !== null) {
      throw new Error(error.message);
    }
    return false;
  }
  const { error } = await supabase.from("favorites").insert({ user_id: userId, ad_id: adId });
  if (error !== null) {
    throw new Error(error.message);
  }
  return true;
}