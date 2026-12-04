import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — MEGA Marketplace" },
      {
        name: "description",
        content: "Manage your MEGA Marketplace security and password settings.",
      },
      { property: "og:title", content: "Settings — MEGA Marketplace" },
      { property: "og:description", content: "Account settings for MEGA Marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

interface PasswordChange {
  password: string;
  current_password?: string;
}

function SettingsPage(): React.JSX.Element {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handlePasswordChange(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    setSaving(true);
    const changes: PasswordChange = { password: newPassword };
    if (currentPassword !== "") {
      changes.current_password = currentPassword;
    }
    const { error } = await supabase.auth.updateUser(changes);
    setSaving(false);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    toast.success("Password updated successfully");
  }

  return (
    <DashboardShell>
      <div className="max-w-xl space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Account Settings</h1>
        <form
          onSubmit={(e) => void handlePasswordChange(e)}
          className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-card space-y-4"
        >
          <h2 className="text-lg font-bold">Change Password</h2>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Current password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
              }}
              className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">New password</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
              }}
              className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 h-11 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold disabled:opacity-60"
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
