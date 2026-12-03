import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";

export function Footer(): React.JSX.Element {
  const { t } = useI18n();

  return (
    <footer className="bg-dark-surface text-primary-foreground mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <Logo variant="white" />
            <p className="text-sm text-primary-foreground/65 mt-3 max-w-xs">{t("brandTagline")}</p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary-foreground/75 mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              <li><Link to="/search" search={{}} className="hover:text-primary-foreground">{t("browseAds")}</Link></li>
              <li><Link to="/dashboard/create" className="hover:text-primary-foreground">{t("postAd")}</Link></li>
              <li><Link to="/search" search={{ sort: "popular" }} className="hover:text-primary-foreground">{t("featuredListings")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary-foreground/75 mb-3">Support</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              <li><Link to="/how-it-works" className="hover:text-primary-foreground">{t("howItWorks")}</Link></li>
              <li><Link to="/contact" className="hover:text-primary-foreground">{t("contactUs")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary-foreground/75 mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              <li><Link to="/legal" className="hover:text-primary-foreground">{t("legal")}</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-primary-foreground/55">
          <p>© 2026 MEGA Marketplace Algeria. All rights reserved.</p>
          <p>69 Wilayas · DZD (DA) · AR / FR / EN</p>
        </div>
      </div>
    </footer>
  );
}