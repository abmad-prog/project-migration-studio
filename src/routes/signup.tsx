import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { SocialAuthButtons } from "@/components/SocialAuthButtons";
import { supabase } from "@/integrations/supabase/client";
import { ALGERIA_WILAYAS, isValidAlgerianPhone } from "@/lib/algeria-locations";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create Account — MEGA Marketplace Algeria" },
      {
        name: "description",
        content: "Join MEGA Marketplace Algeria to post free ads in DZD across all 69 Wilayas.",
      },
      { property: "og:title", content: "Create Account — MEGA Marketplace" },
      { property: "og:description", content: "Sign up free on MEGA Marketplace Algeria." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignupPage,
});

function SignupPage(): React.JSX.Element {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState("Algiers");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSignup(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Please enter your full name");
      return;
    }
    if (phone.trim() !== "" && !isValidAlgerianPhone(phone.trim())) {
      toast.error("Enter a valid Algerian phone number (e.g. 0550 12 34 56 or +213...)");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          name: name.trim(),
          phone: phone.trim() === "" ? null : phone.trim(),
          wilaya,
        },
      },
    });
    setSubmitting(false);

    if (error !== null) {
      toast.error(error.message);
      return;
    }
    setDone(true);
  }

  return (
    <div className="min-h-screen bg-surface-soft flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-3xl shadow-card p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="text-2xl font-extrabold text-foreground">Create your account</h1>
          <p className="text-sm text-muted-foreground">
            Buy and sell across all 69 Algerian Wilayas in DZD.
          </p>
        </div>

        {done ? (
          <div className="rounded-2xl bg-secondary p-5 text-center space-y-3">
            <p className="text-base font-bold text-foreground">Check your email to confirm</p>
            <p className="text-sm text-muted-foreground">
              We sent a confirmation link to <strong>{email}</strong>. Click it to activate your
              account, then log in.
            </p>
            <Link
              to="/login"
              className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold"
            >
              Go to Log In
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={(e) => void handleSignup(e)} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Full name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  placeholder="Amine Benali"
                  className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                  }}
                  placeholder="amine@example.dz"
                  className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone (Algeria)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                    }}
                    placeholder="0550 12 34 56"
                    className="w-full h-11 px-3.5 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Wilaya</label>
                  <select
                    value={wilaya}
                    onChange={(e) => {
                      setWilaya(e.target.value);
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
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                  }}
                  placeholder="At least 8 characters"
                  className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold hover:opacity-95 disabled:opacity-60"
              >
                {submitting ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-card px-3 text-xs text-muted-foreground">or continue with</span>
              </div>
            </div>

            <SocialAuthButtons mode="continue" />
          </>
        )}

        <p className="text-center text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-pink hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
