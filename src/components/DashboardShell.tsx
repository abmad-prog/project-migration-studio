import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Heart,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageCircle,
  PlusCircle,
  Settings,
  Shield,
  User,
  X,
} from "lucide-react";
import { useUnreadMessages } from "@/hooks/use-unread-messages";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

export function DashboardShell({ children }: { children: ReactNode }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { profile, isAdmin, unreadNotifications, signOut } = useAuth();
  const { t } = useI18n();
  const unreadMessages = useUnreadMessages();

  const links: ReadonlyArray<{
    to:
      | "/dashboard"
      | "/dashboard/ads"
      | "/dashboard/create"
      | "/messages"
      | "/favorites"
      | "/notifications"
      | "/profile"
      | "/settings";
    label: string;
    icon: typeof LayoutDashboard;
    exact: boolean;
  }> = [
    { to: "/dashboard", label: t("overview"), icon: LayoutDashboard, exact: true },
    { to: "/dashboard/ads", label: t("myAds"), icon: ListChecks, exact: false },
    { to: "/dashboard/create", label: t("postAd"), icon: PlusCircle, exact: false },
    { to: "/messages", label: t("messages"), icon: MessageCircle, exact: false },
    { to: "/favorites", label: t("favorites"), icon: Heart, exact: false },
    { to: "/notifications", label: t("notifications"), icon: Bell, exact: false },
    { to: "/profile", label: t("profile"), icon: User, exact: false },
    { to: "/settings", label: t("settings"), icon: Settings, exact: false },
  ];

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-border">
        <Link
          to="/"
          onClick={() => {
            setOpen(false);
          }}
        >
          <Logo />
        </Link>
      </div>
      <div className="px-5 py-4 border-b border-border">
        <p className="text-sm font-bold truncate">{profile?.name ?? "Member"}</p>
        <p className="text-xs text-muted-foreground truncate">{profile?.email}</p>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map((item) => {
          const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => {
                setOpen(false);
              }}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "bg-brand-gradient text-primary-foreground shadow-card"
                  : "text-foreground/75 hover:bg-muted",
              )}
            >
              <item.icon size={18} />
              <span className="flex-1">{item.label}</span>
              {item.to === "/messages" && unreadMessages > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-status-error text-primary-foreground text-[10px] font-bold">
                  {unreadMessages}
                </span>
              )}
              {item.to === "/notifications" && unreadNotifications > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-status-error text-primary-foreground text-[10px] font-bold">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          );
        })}
        {isAdmin && (
          <Link
            to="/admin"
            onClick={() => {
              setOpen(false);
            }}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-brand-pink hover:bg-secondary"
          >
            <Shield size={18} />
            <span>{t("adminPanel")}</span>
          </Link>
        )}
      </nav>
      <div className="p-3 border-t border-border">
        <button
          type="button"
          onClick={() => void signOut()}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-status-error hover:bg-muted"
        >
          <LogOut size={18} /> {t("logout")}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-soft flex">
      <aside className="hidden lg:block w-64 bg-card border-e border-border sticky top-0 h-screen shrink-0">
        {navContent}
      </aside>
      {open && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-dark-surface/50"
            onClick={() => {
              setOpen(false);
            }}
          />
          <aside className="lg:hidden fixed inset-y-0 start-0 z-50 w-64 bg-card border-e border-border">
            {navContent}
          </aside>
        </>
      )}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-card border-b border-border px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setOpen(true);
            }}
            aria-label="Open navigation"
            className="p-2"
          >
            <Menu size={20} />
          </button>
          <Link to="/">
            <Logo />
          </Link>
          {open ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
              }}
              className="p-2"
            >
              <X size={20} />
            </button>
          ) : (
            <div className="w-8" />
          )}
        </header>
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</div>
      </div>
    </div>
  );
}
