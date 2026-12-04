import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import {
  ALGERIA_WILAYAS,
  getCommunesForWilaya,
  isValidAlgerianPhone,
} from "@/lib/algeria-locations";
import { useAuth } from "@/lib/auth";
import { uploadMarketplaceFile } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile — MEGA Marketplace" },
      {
        name: "description",
        content: "Manage your seller profile, avatar, Algerian phone number, and Wilaya.",
      },
      { property: "og:title", content: "Profile — MEGA Marketplace" },
      { property: "og:description", content: "Edit your MEGA Marketplace profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage(): React.JSX.Element {
  const { userId, profile, refreshProfile } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [wilaya, setWilaya] = useState("Algiers");
  const [commune, setCommune] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile !== null) {
      setName(profile.name);
      setPhone(profile.phone ?? "");
      setWhatsapp(profile.whatsapp ?? "");
      setWilaya(profile.wilaya ?? "Algiers");
      setCommune(profile.commune ?? "");
      setBio(profile.bio ?? "");
      setAvatar(profile.avatar);
    }
  }, [profile]);

  const communes = getCommunesForWilaya(wilaya);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (userId === null || file === undefined) {
      return;
    }
    try {
      const url = await uploadMarketplaceFile(userId, file, "avatars");
      setAvatar(url);
      toast.success("Avatar uploaded — click Save Profile to apply");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      e.target.value = "";
    }
  }

  async function handleSave(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (userId === null) {
      return;
    }
    if (phone.trim() !== "" && !isValidAlgerianPhone(phone.trim())) {
      toast.error("Please enter a valid Algerian phone number");
      return;
    }
    if (whatsapp.trim() !== "" && !isValidAlgerianPhone(whatsapp.trim())) {
      toast.error("Please enter a valid Algerian WhatsApp number");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        name: name.trim(),
        phone: phone.trim() === "" ? null : phone.trim(),
        whatsapp: whatsapp.trim() === "" ? null : whatsapp.trim(),
        wilaya,
        commune: commune === "" ? null : commune,
        bio: bio.trim() === "" ? null : bio.trim(),
        avatar,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);
    setSaving(false);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    await refreshProfile();
    toast.success("Profile updated!");
  }

  return (
    <DashboardShell>
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Seller Profile</h1>
        <form
          onSubmit={(e) => void handleSave(e)}
          className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-card space-y-5"
        >
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-brand-gradient text-primary-foreground text-xl font-bold flex items-center justify-center overflow-hidden">
              {avatar === null ? (
                (name || "U").slice(0, 2).toUpperCase()
              ) : (
                <img src={avatar} alt={name} className="w-full h-full object-cover" />
              )}
            </div>
            <label className="px-4 py-2 rounded-xl border border-border bg-muted hover:bg-accent text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Camera size={15} /> Change Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleAvatarUpload(e)}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Full name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                }}
                className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Phone (Algeria)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                }}
                placeholder="0550 12 34 56"
                className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">WhatsApp</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => {
                  setWhatsapp(e.target.value);
                }}
                placeholder="0550 12 34 56"
                className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Wilaya</label>
              <select
                value={wilaya}
                onChange={(e) => {
                  setWilaya(e.target.value);
                  setCommune("");
                }}
                className="w-full h-11 px-3 rounded-xl bg-muted border border-border text-sm outline-none"
              >
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={w.code} value={w.name}>
                    {w.code} - {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Commune</label>
              <select
                value={commune}
                onChange={(e) => {
                  setCommune(e.target.value);
                }}
                className="w-full h-11 px-3 rounded-xl bg-muted border border-border text-sm outline-none"
              >
                <option value="">Select commune</option>
                {communes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                }}
                className="w-full p-4 rounded-xl bg-muted border border-border text-sm outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 h-11 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
