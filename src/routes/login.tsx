import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { SocialAuthButtons } from "@/components/SocialAuthButtons";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log In — MEGA Marketplace Algeria" },
      {
        name: "description",
        content:
          "Sign in to your MEGA Marketplace account to post ads, chat with buyers, and manage your listings.",
      },
      { property: "og:title", content: "Log In — MEGA Marketplace" },
      { property: "og:description", content: "Sign in to MEGA Marketplace Algeria." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage(): React.JSX.Element {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function handleLogin(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    toast.success("Welcome back!");
    void navigate({ to: "/dashboard" });
  }

  async function handleForgot(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (email.trim() === "") {
      toast.error("Please enter your email address");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSubmitting(false);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    setResetSent(true);
    toast.success("Password reset link sent to your email");
  }

  return (
    <div className="min-h-screen bg-surface-soft flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-3xl shadow-card p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="text-2xl font-extrabold text-foreground">
            {forgotMode ? "Reset your password" : "Welcome back"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {forgotMode
              ? "Enter your email and we will send you a password reset link."
              : "Sign in to post ads, manage favorites, and chat in real time."}
          </p>
        </div>

        {forgotMode ? (
          resetSent ? (
            <div className="rounded-2xl bg-secondary p-4 text-center space-y-3">
              <p className="text-sm font-semibold text-foreground">Check your inbox</p>
              <p className="text-xs text-muted-foreground">
                We sent a password reset link to <strong>{email}</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setForgotMode(false);
                  setResetSent(false);
                }}
                className="text-xs font-semibold text-brand-pink hover:underline"
              >
                Back to log in
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleForgot(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                  }}
                  placeholder="you@example.com"
                  className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold hover:opacity-95 disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Send Reset Link"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setForgotMode(false);
                }}
                className="w-full text-xs text-muted-foreground hover:text-foreground"
              >
                Back to log in
              </button>
            </form>
          )
        ) : (
          <>
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                  }}
                  placeholder="you@example.com"
                  className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                    }}
                    className="text-xs font-semibold text-brand-pink hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                  }}
                  placeholder="••••••••"
                  className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold hover:opacity-95 disabled:opacity-60"
              >
                {submitting ? "Signing in..." : "Log In"}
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
          New to MEGA Marketplace?{" "}
          <Link to="/signup" className="font-semibold text-brand-pink hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
