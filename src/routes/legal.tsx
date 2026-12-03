import { createFileRoute } from "@tanstack/react-router";
import { PublicShell } from "@/components/PublicShell";

export const Route = createFileRoute("/legal")({
  head: () => ({
    meta: [
      { title: "Terms & Privacy — MEGA Marketplace Algeria" },
      { name: "description", content: "Terms of use and privacy policy for MEGA Marketplace Algeria." },
      { property: "og:title", content: "Terms & Privacy — MEGA Marketplace" },
      { property: "og:description", content: "Read our terms of service and privacy guidelines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LegalPage,
});

function LegalPage(): React.JSX.Element {
  return (
    <PublicShell>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-card border border-border rounded-3xl p-7 sm:p-10 shadow-card space-y-6">
          <h1 className="text-3xl font-extrabold">Terms of Use & Privacy Policy</h1>
          <section className="space-y-2">
            <h2 className="text-lg font-bold">Marketplace Rules</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Listings must be accurate, legal in Algeria, and priced transparently in Algerian Dinars (DZD). Fraudulent, counterfeit, or prohibited items are removed by moderators.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-bold">Privacy & Data Protection</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We store your profile, listings, messages, and favorites securely. Your phone number and WhatsApp contact are shared only on listings where you choose to include them.
            </p>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}