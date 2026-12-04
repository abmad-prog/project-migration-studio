import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminShell } from "@/components/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import type { PlatformSettingsRow } from "@/lib/marketplace";
import { isValidLogoUrl, readLogo, usePlatformSettings } from "@/lib/platform";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => ({
    meta: [
      { title: "Platform Settings — MEGA Admin" },
      { name: "description", content: "Platform name, logo and maintenance mode." },
    ],
  }),
  component: AdminSettingsPage,
});

function AdminSettingsPage(): React.JSX.Element {
  const { t } = useI18n();
  const { data: settings, isLoading, isError } = usePlatformSettings();

  return (
    <AdminShell requireSuperAdmin>
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">{t("adminSettings")}</h1>
        {isLoading && <p className="text-sm text-muted-foreground">{t("loading")}</p>}
        {(isError || settings === null) && (
          <p className="text-sm text-status-error">{t("loadFailed")}</p>
        )}
        {settings !== null && settings !== undefined && <SettingsForm settings={settings} />}
      </div>
    </AdminShell>
  );
}

/**
 * `logo_url` is missing from the generated types, so it is written through an untyped view of the
 * same client. Use the typed client once Lovable has added the column and regenerated the types.
 */
const untypedClient: SupabaseClient = supabase;

function SettingsForm({ settings }: { settings: PlatformSettingsRow }): React.JSX.Element {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const logo = readLogo(settings);
  const [siteName, setSiteName] = useState(settings.site_name);
  const [logoUrl, setLogoUrl] = useState(logo.url);
  const [maintenance, setMaintenance] = useState(settings.maintenance_mode);
  const [saving, setSaving] = useState(false);

  async function handleSave(): Promise<void> {
    const cleanLogo = logoUrl.trim();
    if (!isValidLogoUrl(cleanLogo)) {
      toast.error(t("logoUrlInvalid"));
      return;
    }
    const values = {
      site_name: siteName.trim(),
      maintenance_mode: maintenance,
      updated_at: new Date().toISOString(),
    };
    setSaving(true);
    // Row level security filters out rows silently, so ask for the updated row back.
    const { data, error } = logo.hasColumn
      ? await untypedClient
          .from("platform_settings")
          .update({ ...values, logo_url: cleanLogo === "" ? null : cleanLogo })
          .eq("id", 1)
          .select("id")
      : await supabase.from("platform_settings").update(values).eq("id", 1).select("id");
    setSaving(false);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    if (data === null || data.length === 0) {
      toast.error(t("notPermitted"));
      return;
    }
    toast.success(t("savedOk"));
    await queryClient.invalidateQueries({ queryKey: ["platform-settings"] });
  }

  const inputClass =
    "w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink disabled:opacity-50";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSave();
      }}
      className="max-w-xl bg-card border border-border rounded-3xl p-6 shadow-card space-y-5"
    >
      <label className="block space-y-1.5">
        <span className="text-xs font-semibold">{t("platformName")}</span>
        <input
          required
          maxLength={60}
          value={siteName}
          onChange={(e) => {
            setSiteName(e.target.value);
          }}
          className={inputClass}
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-semibold">{t("logoUrl")}</span>
        <input
          dir="ltr"
          disabled={!logo.hasColumn}
          value={logoUrl}
          onChange={(e) => {
            setLogoUrl(e.target.value);
          }}
          placeholder="https://"
          className={inputClass}
        />
        {!logo.hasColumn && (
          <span className="block text-xs text-muted-foreground">{t("logoColumnMissing")}</span>
        )}
      </label>
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={maintenance}
          onChange={(e) => {
            setMaintenance(e.target.checked);
          }}
          className="mt-1"
        />
        <span>
          <span className="block text-sm font-semibold">{t("maintenanceMode")}</span>
          <span className="block text-xs text-muted-foreground">{t("maintenanceHelp")}</span>
        </span>
      </label>
      <button
        type="submit"
        disabled={saving}
        className="h-11 px-8 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-bold disabled:opacity-60"
      >
        {saving ? t("saving") : t("save")}
      </button>
    </form>
  );
}
