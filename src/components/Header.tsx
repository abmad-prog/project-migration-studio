import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Globe,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Shield,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n, type Language } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { Logo } from "./Logo";

const LANGUAGES: readonly Array<{ code: Language; label: string }> = [
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
  { code: "ar", label: "عر" },
];

export function Header(): React.JSX.Element {
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { userId, profile, isAdmin, unreadNotifications, unreadMessages, signOut } = useAuth();
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  function submitSearch(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    setMobileOpen(false);
    const trimmed = query.trim();
    void navigate({ to: "/search", search: trimmed === "" ? {} : { q: trimmed } });
  }

  function handleSell(): void {
    if (userId === null) {
      void navigate({ to: "/login" });
    } else {
      void navigate({ to: "/dashboard/create" });
    }
  }

  const initials = (profile?.name ?? "U").slice(0, 2).toUpperCase();
  const hasAvatar = profile?.avatar !== null && profile?.avatar !== undefined;

  return (
    <header className="sticky top-0 z-50 h-[72px] w-full bg-card border-b border-border shadow-card">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        <form onSubmit={submitSearch} className="hidden md:block flex-1 max-w-md">
          <div className="relative">
            <Search size={18} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
              }}
              placeholder={t("searchPlaceholder")}
              className="w-full h-11 ps-10 pe-4 rounded-full bg-muted border border-border focus:bg-card focus:border-brand-pink outline-none text-sm transition-colors"
            />
          </div>
        </form>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t("lightMode") : t("darkMode")}
            title={theme === "dark" ? t("lightMode") : t("darkMode")}
            className="p-2.5 rounded-full border border-border bg-muted hover:bg-accent text-foreground/80 transition-colors"
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <div className="inline-flex items-center rounded-full border border-border bg-muted p-0.5 text-xs font-semibold">
            <Globe size={14} className="mx-1.5 text-muted-foreground" />
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  setLang(item.code);
                }}
                className={
                  lang === item.code
                    ? "px-2 py-1 rounded-full bg-brand-gradient text-primary-foreground"
                    : "px-2 py-1 rounded-full text-muted-foreground hover:text-foreground"
                }
              >
                {item.label}
              </button>
            ))}
          </div>

          {userId === null ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl border-2 border-brand-pink text-brand-pink text-sm font-semibold hover:bg-brand-gradient hover:text-primary-foreground hover:border-transparent transition-all"
              >
                {t("login")}
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl border-2 border-border text-foreground text-sm font-semibold hover:bg-muted transition-colors"
              >
                {t("signup")}
              </Link>
              <button
                type="button"
                onClick={handleSell}
                className="inline-flex items-center gap-1.5 bg-brand-gradient text-primary-foreground px-4 py-2.5 rounded-xl font-semibold text-sm hover:opacity-95 transition-opacity"
              >
                <Plus size={17} /> {t("sellNow")}
              </button>
            </>
          ) : (
            <>
              <Link to="/favorites" aria-label={t("favorites")} className="p-2.5 rounded-full hover:bg-muted text-foreground/75">
                <Heart size={20} />
              </Link>
              <Link to="/messages" aria-label={t("messages")} className="relative p-2.5 rounded-full hover:bg-muted text-foreground/75">
                <MessageCircle size={20} />
                {unreadMessages > 0 && (
                  <span className="absolute top-1 end-1 min-w-4 h-4 px-1 rounded-full bg-brand-pink text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {unreadMessages > 9 ? "9+" : unreadMessages}
                  </span>
                )}
              </Link>
              <Link to="/notifications" aria-label={t("notifications")} className="relative p-2.5 rounded-full hover:bg-muted text-foreground/75">
                <Bell size={20} />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 end-1 min-w-4 h-4 px-1 rounded-full bg-status-error text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifications > 9 ? "9+" : unreadNotifications}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={handleSell}
                className="inline-flex items-center gap-1.5 bg-brand-gradient text-primary-foreground px-4 py-2.5 rounded-xl font-semibold text-sm hover:opacity-95 transition-opacity"
              >
                <Plus size={17} /> {t("sellNow")}
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((o) => !o);
                  }}
                  aria-label="Account menu"
                  className="w-10 h-10 rounded-full bg-brand-gradient text-primary-foreground text-xs font-bold flex items-center justify-center overflow-hidden"
                >
                  {hasAvatar ? (
                    <img src={profile.avatar ?? ""} alt={profile.name} className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </button>
                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => {
                        setMenuOpen(false);
                      }}
                    />
                    <div className="absolute end-0 mt-2 w-56 bg-card rounded-2xl shadow-card-hover border border-border py-2 z-20">
                      <div className="px-4 py-2 border-b border-border">
                        <p className="text-sm font-semibold truncate">{profile?.name ?? "Member"}</p>
                        <p className="text-xs text-muted-foreground truncate">{profile?.email}</p>
                      </div>
                      <Link
                        to="/dashboard"
                        onClick={() => {
                          setMenuOpen(false);
                        }}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-muted"
                      >
                        <LayoutDashboard size={16} /> {t("dashboard")}
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => {
                            setMenuOpen(false);
                          }}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-muted"
                        >
                          <Shield size={16} /> {t("adminPanel")}
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          void signOut();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-status-error hover:bg-muted"
                      >
                        <LogOut size={16} /> {t("logout")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t("lightMode") : t("darkMode")}
            className="p-2 rounded-lg hover:bg-muted text-foreground/80"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            onClick={handleSell}
            className="inline-flex items-center gap-1 bg-brand-gradient text-primary-foreground px-3 py-2 rounded-xl text-xs font-semibold"
          >
            <Plus size={15} /> {t("sellNow")}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen((o) => !o);
            }}
            aria-label="Toggle menu"
            className="p-2 rounded-lg hover:bg-muted"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-card border-b border-border px-4 py-4 space-y-3 shadow-card-hover">
          <form onSubmit={submitSearch}>
            <div className="relative">
              <Search size={17} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                }}
                placeholder={t("searchPlaceholder")}
                className="w-full h-11 ps-10 pe-4 rounded-full bg-muted border border-border outline-none text-sm"
              />
            </div>
          </form>

          <div className="flex items-center gap-1.5">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  setLang(item.code);
                }}
                className={
                  lang === item.code
                    ? "px-3 py-1 rounded-full bg-brand-gradient text-primary-foreground text-xs font-semibold"
                    : "px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs font-semibold"
                }
              >
                {item.label}
              </button>
            ))}
          </div>

          {userId === null ? (
            <div className="flex gap-2">
              <Link
                to="/login"
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="flex-1 text-center py-2.5 rounded-xl border-2 border-brand-pink text-brand-pink text-sm font-semibold"
              >
                {t("login")}
              </Link>
              <Link
                to="/signup"
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="flex-1 text-center py-2.5 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold"
              >
                {t("signup")}
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <Link
                to="/dashboard"
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="py-2 text-sm font-medium"
              >
                {t("dashboard")}
              </Link>
              <Link
                to="/messages"
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="py-2 text-sm font-medium flex items-center justify-between"
              >
                <span>{t("messages")}</span>
                {unreadMessages > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-brand-pink text-primary-foreground text-xs font-bold inline-flex items-center justify-center">
                    {unreadMessages > 9 ? "9+" : unreadMessages}
                  </span>
                )}
              </Link>
              <Link
                to="/favorites"
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="py-2 text-sm font-medium"
              >
                {t("favorites")}
              </Link>
              <Link
                to="/notifications"
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="py-2 text-sm font-medium flex items-center justify-between"
              >
                <span>{t("notifications")}</span>
                {unreadNotifications > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-status-error text-primary-foreground text-xs font-bold inline-flex items-center justify-center">
                    {unreadNotifications > 9 ? "9+" : unreadNotifications}
                  </span>
                )}
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => {
                    setMobileOpen(false);
                  }}
                  className="py-2 text-sm font-medium"
                >
                  {t("adminPanel")}
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  void signOut();
                }}
                className="py-2 text-sm font-medium text-status-error text-start"
              >
                {t("logout")}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}