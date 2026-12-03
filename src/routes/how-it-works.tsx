import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, MessageCircle, PlusCircle, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — MEGA Marketplace Algeria" },
      { name: "description", content: "Learn how to buy and sell safely across Algeria's 69 Wilayas on MEGA Marketplace." },
      { property: "og:title", content: "How It Works — MEGA Marketplace" },
      { property: "og:description", content: "Post ads, chat with sellers, and pay safely in DZD." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowItWorksPage,
});

function HowItWorksPage(): React.JSX.Element {
  return (
    <PublicShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold">How MEGA Marketplace Works</h1>
          <p className="text-muted-foreground mt-3">
            Fast, local classifieds built for all 69 Wilayas of Algeria with DZD pricing, WhatsApp contact, and BaridiMob / Cash on Delivery options.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: PlusCircle, title: "1. Post Your Ad Free", desc: "Upload photos, set your price in DA, choose your Wilaya & Commune, and pick delivery and payment options." },
            { icon: MessageCircle, title: "2. Connect Instantly", desc: "Buyers reach you via real-time in-app chat, direct Algerian phone call, or WhatsApp." },
            { icon: CheckCircle2, title: "3. Close the Deal Safely", desc: "Meet in person, ship via Yalidine / ZR Express with Cash on Delivery, or accept BaridiMob / CCP." },
          ].map((step) => (
            <div key={step.title} className="bg-card border border-border rounded-3xl p-6 shadow-card space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-gradient text-primary-foreground flex items-center justify-center">
                <step.icon size={24} />
              </div>
              <h2 className="text-lg font-bold">{step.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck size={28} className="text-brand-pink shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold">Safety Tips for Buyers & Sellers</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Inspect items in person before paying, prefer Cash on Delivery or verified BaridiMob receipts, and report suspicious listings directly on any ad page.
              </p>
            </div>
          </div>
          <Link to="/dashboard/create" className="shrink-0 px-5 py-3 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold">
            Post an Ad
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}