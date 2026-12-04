import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { formatDzd } from "@/lib/algeria-locations";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";
import { fetchDeliveryCompanies, getLocalizedDeliveryName } from "@/lib/marketplace";
import type { DeliveryCompanyRow } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/admin/delivery")({
  head: () => ({
    meta: [
      { title: "Delivery Companies — MEGA Admin" },
      { name: "description", content: "Manage delivery companies on MEGA Marketplace." },
    ],
  }),
  component: AdminDeliveryPage,
});

interface CompanyForm {
  slug: string;
  name: string;
  name_fr: string;
  name_ar: string;
  base_fee_dzd: string;
  estimated_days: string;
  sort_order: string;
  website: string;
  phone: string;
  supports_cod: boolean;
  supports_stop_desk: boolean;
  supports_home_delivery: boolean;
  is_active: boolean;
}

const EMPTY_FORM: CompanyForm = {
  slug: "",
  name: "",
  name_fr: "",
  name_ar: "",
  base_fee_dzd: "0",
  estimated_days: "1-3 days",
  sort_order: "0",
  website: "",
  phone: "",
  supports_cod: true,
  supports_stop_desk: true,
  supports_home_delivery: true,
  is_active: true,
};

const TEXT_FIELDS: ReadonlyArray<{
  key: "name" | "name_fr" | "name_ar" | "estimated_days" | "website" | "phone";
  label: TranslationKey;
  required: boolean;
}> = [
  { key: "name", label: "nameEn", required: true },
  { key: "name_fr", label: "nameFr", required: true },
  { key: "name_ar", label: "nameAr", required: true },
  { key: "estimated_days", label: "estimatedDays", required: true },
  { key: "website", label: "website", required: false },
  { key: "phone", label: "phoneLabel", required: false },
];

const FLAGS: ReadonlyArray<{
  key: "supports_cod" | "supports_stop_desk" | "supports_home_delivery" | "is_active";
  label: TranslationKey;
}> = [
  { key: "supports_cod", label: "supportsCod" },
  { key: "supports_stop_desk", label: "supportsStopDesk" },
  { key: "supports_home_delivery", label: "supportsHome" },
  { key: "is_active", label: "activeLabel" },
];

function toForm(company: DeliveryCompanyRow): CompanyForm {
  return {
    slug: company.slug,
    name: company.name,
    name_fr: company.name_fr,
    name_ar: company.name_ar,
    base_fee_dzd: String(company.base_fee_dzd),
    estimated_days: company.estimated_days,
    sort_order: String(company.sort_order),
    website: company.website ?? "",
    phone: company.phone ?? "",
    supports_cod: company.supports_cod,
    supports_stop_desk: company.supports_stop_desk,
    supports_home_delivery: company.supports_home_delivery,
    is_active: company.is_active,
  };
}

const INPUT_CLASS =
  "w-full h-10 px-3 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink disabled:opacity-50";

function AdminDeliveryPage(): React.JSX.Element {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CompanyForm>(EMPTY_FORM);
  // null: adding a new company. Otherwise the id being edited.
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    data: companies = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["delivery-companies", "all"],
    queryFn: () => fetchDeliveryCompanies(true),
  });

  function reset(): void {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  async function refresh(): Promise<void> {
    await queryClient.invalidateQueries({ queryKey: ["delivery-companies"] });
  }

  async function handleSave(): Promise<void> {
    const slug = form.slug.trim();
    if (!/^[a-z0-9_]+$/u.test(slug)) {
      toast.error(t("slugInvalid"));
      return;
    }
    const values = {
      name: form.name.trim(),
      name_fr: form.name_fr.trim(),
      name_ar: form.name_ar.trim(),
      base_fee_dzd: Number(form.base_fee_dzd),
      estimated_days: form.estimated_days.trim(),
      sort_order: Math.trunc(Number(form.sort_order)),
      website: form.website.trim() === "" ? null : form.website.trim(),
      phone: form.phone.trim() === "" ? null : form.phone.trim(),
      supports_cod: form.supports_cod,
      supports_stop_desk: form.supports_stop_desk,
      supports_home_delivery: form.supports_home_delivery,
      is_active: form.is_active,
    };
    setSaving(true);
    const table = supabase.from("delivery_companies");
    const { data, error } =
      editingId === null
        ? await table.insert({ ...values, slug }).select("id")
        : await table
            .update({ ...values, updated_at: new Date().toISOString() })
            .eq("id", editingId)
            .select("id");
    setSaving(false);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    if (data.length === 0) {
      toast.error(t("notPermitted"));
      return;
    }
    toast.success(t("savedOk"));
    reset();
    await refresh();
  }

  async function handleDelete(id: string): Promise<void> {
    if (!window.confirm(t("confirmDelete"))) {
      return;
    }
    const { data, error } = await supabase
      .from("delivery_companies")
      .delete()
      .eq("id", id)
      .select("id");
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    if (data.length === 0) {
      toast.error(t("notPermitted"));
      return;
    }
    toast.success(t("deletedOk"));
    if (editingId === id) {
      reset();
    }
    await refresh();
  }

  return (
    <AdminShell requireSuperAdmin>
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">{t("adminDelivery")}</h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSave();
          }}
          className="bg-card border border-border rounded-3xl p-5 shadow-card space-y-4"
        >
          <h2 className="text-base font-bold">
            {editingId === null ? t("addCompany") : t("editCompany")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold">{t("slugLabel")}</span>
              <input
                required
                dir="ltr"
                disabled={editingId !== null}
                value={form.slug}
                onChange={(e) => {
                  setForm({ ...form, slug: e.target.value });
                }}
                className={INPUT_CLASS}
              />
            </label>
            {TEXT_FIELDS.map((field) => (
              <label key={field.key} className="block space-y-1">
                <span className="text-xs font-semibold">{t(field.label)}</span>
                <input
                  required={field.required}
                  dir="auto"
                  value={form[field.key]}
                  onChange={(e) => {
                    setForm({ ...form, [field.key]: e.target.value });
                  }}
                  className={INPUT_CLASS}
                />
              </label>
            ))}
            <label className="block space-y-1">
              <span className="text-xs font-semibold">{t("baseFee")}</span>
              <input
                type="number"
                required
                min={0}
                value={form.base_fee_dzd}
                onChange={(e) => {
                  setForm({ ...form, base_fee_dzd: e.target.value });
                }}
                className={INPUT_CLASS}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">{t("sortOrder")}</span>
              <input
                type="number"
                required
                step={1}
                value={form.sort_order}
                onChange={(e) => {
                  setForm({ ...form, sort_order: e.target.value });
                }}
                className={INPUT_CLASS}
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-4">
            {FLAGS.map((flag) => (
              <label
                key={flag.key}
                className="inline-flex items-center gap-2 text-sm cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={form[flag.key]}
                  onChange={(e) => {
                    setForm({ ...form, [flag.key]: e.target.checked });
                  }}
                />
                {t(flag.label)}
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {editingId === null && <Plus size={15} />}
              {editingId === null ? t("addCompany") : t("save")}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={reset}
                className="h-10 px-5 rounded-xl border border-border text-sm font-medium"
              >
                {t("cancel")}
              </button>
            )}
          </div>
        </form>

        {isLoading && <p className="text-sm text-muted-foreground">{t("loading")}</p>}
        {isError && <p className="text-sm text-status-error">{t("loadFailed")}</p>}
        {!isLoading && !isError && companies.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("noCompanies")}</p>
        )}

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((company) => (
            <li
              key={company.id}
              className="bg-card border border-border rounded-2xl p-4 shadow-card space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">
                    {getLocalizedDeliveryName(company, lang)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDzd(company.base_fee_dzd, lang)} ·{" "}
                    <span dir="ltr">{company.estimated_days}</span>
                  </p>
                </div>
                <span
                  className={
                    company.is_active
                      ? "text-xs font-semibold text-status-success"
                      : "text-xs font-semibold text-muted-foreground"
                  }
                >
                  {company.is_active ? t("activeLabel") : t("inactiveLabel")}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(company.id);
                    setForm(toForm(company));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="h-8 px-3 rounded-lg border border-border text-xs font-medium inline-flex items-center gap-1.5 hover:bg-muted"
                >
                  <Pencil size={13} /> {t("edit")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleDelete(company.id);
                  }}
                  className="h-8 px-3 rounded-lg border border-border text-xs font-medium text-status-error inline-flex items-center gap-1.5 hover:bg-muted"
                >
                  <Trash2 size={13} /> {t("deleteLabel")}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </AdminShell>
  );
}
