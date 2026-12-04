import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Wrench } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { usePlatformSettings } from "@/lib/platform";

/** Pages that stay open so an admin can sign in during maintenance. */
const OPEN_PATHS: ReadonlySet<string> = new Set(["/login", "/reset-password"]);

export function MaintenanceGate({ children }: { children: ReactNode }): ReactNode {
  const { data: settings } = usePlatformSettings();
  const { isAdmin, isLoading } = useAuth();
  const { t } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (settings?.maintenance_mode !== true || isAdmin || isLoading || OPEN_PATHS.has(pathname)) {
    return children;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-soft p-6">
      <div className="max-w-md bg-card border border-border rounded-3xl p-8 text-center shadow-card space-y-4">
        <Wrench size={36} className="mx-auto text-brand-pink" />
        <h1 className="text-xl font-extrabold">{t("maintenanceTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("maintenanceBody")}</p>
        <Link
          to="/login"
          className="inline-block text-sm font-semibold text-brand-pink hover:underline"
        >
          {t("login")}
        </Link>
      </div>
    </div>
  );
}
