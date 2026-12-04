import { DEFAULT_SITE_NAME, isValidLogoUrl, readLogo, usePlatformSettings } from "@/lib/platform";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  variant?: "default" | "white";
}

export function Logo({ className, variant = "default" }: LogoProps): React.JSX.Element {
  const { data: settings } = usePlatformSettings();
  const siteName = settings?.site_name.trim() ?? "";
  const customName = siteName !== "" && siteName !== DEFAULT_SITE_NAME ? siteName : null;
  const logoUrl = readLogo(settings).url;
  const titleClass = cn(
    "text-xl font-extrabold tracking-tight",
    variant === "white" ? "text-primary-foreground" : "text-brand-gradient",
  );

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 select-none font-extrabold tracking-tight",
        className,
      )}
    >
      {logoUrl !== "" && isValidLogoUrl(logoUrl) ? (
        <img src={logoUrl} alt="" className="h-9 w-9 rounded-xl object-contain" />
      ) : (
        <span
          className={cn(
            "inline-flex h-9 w-9 items-center justify-center rounded-xl text-lg font-black shadow-card",
            variant === "white"
              ? "bg-white/15 text-primary-foreground"
              : "bg-brand-gradient text-primary-foreground",
          )}
        >
          {(customName ?? DEFAULT_SITE_NAME).slice(0, 1).toUpperCase()}
        </span>
      )}
      {customName === null ? (
        <span className="flex flex-col leading-none">
          <span className={titleClass}>MEGA</span>
          <span
            className={cn(
              "text-[10px] font-semibold uppercase tracking-widest",
              variant === "white" ? "text-primary-foreground/65" : "text-muted-foreground",
            )}
          >
            Marketplace DZ
          </span>
        </span>
      ) : (
        <span className={cn(titleClass, "max-w-40 truncate")}>{customName}</span>
      )}
    </span>
  );
}
