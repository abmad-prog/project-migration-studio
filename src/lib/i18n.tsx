import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "en" | "fr" | "ar";

const TRANSLATIONS = {
  en: {
    brandTagline: "Buy. Sell. Connect across Algeria's 69 Wilayas.",
    searchPlaceholder: "Search cars, phones, real estate...",
    sellNow: "SELL NOW",
    login: "Log in",
    signup: "Sign up",
    logout: "Log out",
    dashboard: "Dashboard",
    adminPanel: "Admin Panel",
    favorites: "Favorites",
    messages: "Messages",
    notifications: "Notifications",
    profile: "Profile",
    settings: "Settings",
    myAds: "My Listings",
    postAd: "Post an Ad",
    overview: "Overview",
    browseByCategory: "Browse by Category",
    featuredListings: "Featured Listings",
    latestListings: "Latest Listings",
    viewAll: "View all",
    noListingsYet: "No listings yet",
    beFirstToPost: "Be the first to post an ad on MEGA Marketplace.",
    sellCtaTitle: "Ready to sell across all 69 Wilayas?",
    sellCtaSub: "Post your listing for free in under 60 seconds and connect with buyers by chat, phone, or WhatsApp.",
    negotiable: "Negotiable",
    featured: "Featured",
    conditionNew: "New",
    conditionUsed: "Used",
    conditionRefurbished: "Refurbished",
    allWilayas: "All 69 Wilayas",
    allCommunes: "All Communes",
    allCategories: "All Categories",
    allConditions: "Any Condition",
    minPrice: "Min (DA)",
    maxPrice: "Max (DA)",
    sortNewest: "Newest first",
    sortPriceAsc: "Price: Low to High",
    sortPriceDesc: "Price: High to Low",
    sortPopular: "Most viewed",
    filters: "Filters",
    resetFilters: "Reset",
    saveSearch: "Save this search",
    savedSearches: "Saved Searches",
    savedListings: "Saved Listings",
    callSeller: "Call Seller",
    whatsappSeller: "WhatsApp",
    chatWithSeller: "Chat in App",
    reportAd: "Report Listing",
    deliveryOptions: "Delivery Options",
    paymentOptions: "Payment Options",
    description: "Description",
    sellerInfo: "Seller",
    verifiedSeller: "Verified",
    similarListings: "Similar Listings",
    memberSince: "Member since",
    views: "views",
    howItWorks: "How It Works",
    contactUs: "Contact Us",
    legal: "Terms & Privacy",
    browseAds: "Browse Ads",
    darkMode: "Dark mode",
    lightMode: "Light mode",
    stepDetails: "Details",
    stepPricingLocation: "Price & Location",
    stepPhotosPublish: "Photos & Publish",
    nextStep: "Next",
    previousStep: "Back",
  },
  fr: {
    brandTagline: "Achetez. Vendez. Connectez-vous dans les 69 Wilayas d'Algérie.",
    searchPlaceholder: "Rechercher voitures, téléphones, immobilier...",
    sellNow: "VENDRE",
    login: "Connexion",
    signup: "Inscription",
    logout: "Déconnexion",
    dashboard: "Tableau de bord",
    adminPanel: "Administration",
    favorites: "Favoris",
    messages: "Messages",
    notifications: "Notifications",
    profile: "Profil",
    settings: "Paramètres",
    myAds: "Mes Annonces",
    postAd: "Publier une annonce",
    overview: "Aperçu",
    browseByCategory: "Parcourir par catégorie",
    featuredListings: "Annonces à la une",
    latestListings: "Dernières annonces",
    viewAll: "Voir tout",
    noListingsYet: "Aucune annonce pour le moment",
    beFirstToPost: "Soyez le premier à publier une annonce sur MEGA Marketplace.",
    sellCtaTitle: "Prêt à vendre dans les 69 Wilayas ?",
    sellCtaSub: "Publiez gratuitement en moins de 60 secondes et échangez par chat, téléphone ou WhatsApp.",
    negotiable: "Négociable",
    featured: "À la une",
    conditionNew: "Neuf",
    conditionUsed: "Occasion",
    conditionRefurbished: "Reconditionné",
    allWilayas: "Toutes les 69 Wilayas",
    allCommunes: "Toutes les communes",
    allCategories: "Toutes catégories",
    allConditions: "Tout état",
    minPrice: "Min (DA)",
    maxPrice: "Max (DA)",
    sortNewest: "Plus récentes",
    sortPriceAsc: "Prix croissant",
    sortPriceDesc: "Prix décroissant",
    sortPopular: "Plus vues",
    filters: "Filtres",
    resetFilters: "Réinitialiser",
    saveSearch: "Sauvegarder la recherche",
    savedSearches: "Recherches sauvegardées",
    savedListings: "Annonces favorites",
    callSeller: "Appeler",
    whatsappSeller: "WhatsApp",
    chatWithSeller: "Discuter",
    reportAd: "Signaler l'annonce",
    deliveryOptions: "Options de livraison",
    paymentOptions: "Moyens de paiement",
    description: "Description",
    sellerInfo: "Vendeur",
    verifiedSeller: "Vérifié",
    similarListings: "Annonces similaires",
    memberSince: "Membre depuis",
    views: "vues",
    howItWorks: "Comment ça marche",
    contactUs: "Contactez-nous",
    legal: "Conditions & Confidentialité",
    browseAds: "Parcourir les annonces",
    darkMode: "Mode sombre",
    lightMode: "Mode clair",
    stepDetails: "Détails",
    stepPricingLocation: "Prix & Localisation",
    stepPhotosPublish: "Photos & Publication",
    nextStep: "Suivant",
    previousStep: "Précédent",
  },
  ar: {
    brandTagline: "اشترِ، بع وتواصل عبر 69 ولاية في الجزائر.",
    searchPlaceholder: "ابحث عن سيارات، هواتف، عقارات...",
    sellNow: "أضف إعلاناً",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    logout: "تسجيل الخروج",
    dashboard: "لوحة التحكم",
    adminPanel: "لوحة الإدارة",
    favorites: "المفضلة",
    messages: "الرسائل",
    notifications: "الإشعارات",
    profile: "الملف الشخصي",
    settings: "الإعدادات",
    myAds: "إعلاناتي",
    postAd: "نشر إعلان",
    overview: "نظرة عامة",
    browseByCategory: "تصفح حسب الفئة",
    featuredListings: "إعلانات مميزة",
    latestListings: "أحدث الإعلانات",
    viewAll: "عرض الكل",
    noListingsYet: "لا توجد إعلانات بعد",
    beFirstToPost: "كن أول من ينشر إعلاناً على ميغا ماركت.",
    sellCtaTitle: "مستعد للبيع عبر 69 ولاية؟",
    sellCtaSub: "انشر إعلانك مجاناً في أقل من دقيقة وتواصل مع المشترين عبر الدردشة أو الهاتف أو واتساب.",
    negotiable: "قابل للتفاوض",
    featured: "مميز",
    conditionNew: "جديد",
    conditionUsed: "مستعمل",
    conditionRefurbished: "مجدد",
    allWilayas: "كل الولايات (69)",
    allCommunes: "كل البلديات",
    allCategories: "كل الفئات",
    allConditions: "كل الحالات",
    minPrice: "الأدنى (د.ج)",
    maxPrice: "الأقصى (د.ج)",
    sortNewest: "الأحدث",
    sortPriceAsc: "السعر: من الأقل للأعلى",
    sortPriceDesc: "السعر: من الأعلى للأقل",
    sortPopular: "الأكثر مشاهدة",
    filters: "الفلاتر",
    resetFilters: "إعادة ضبط",
    saveSearch: "حفظ البحث",
    savedSearches: "عمليات البحث المحفوظة",
    savedListings: "الإعلانات المفضلة",
    callSeller: "اتصال بالبائع",
    whatsappSeller: "واتساب",
    chatWithSeller: "محادثة فورية",
    reportAd: "الإبلاغ عن الإعلان",
    deliveryOptions: "خيارات التوصيل",
    paymentOptions: "وسائل الدفع",
    description: "الوصف",
    sellerInfo: "البائع",
    verifiedSeller: "موثق",
    similarListings: "إعلانات مشابهة",
    memberSince: "عضو منذ",
    views: "مشاهدة",
    howItWorks: "كيف يعمل الموقع",
    contactUs: "اتصل بنا",
    legal: "الشروط والخصوصية",
    browseAds: "تصفح الإعلانات",
    darkMode: "الوضع الليلي",
    lightMode: "الوضع النهاري",
    stepDetails: "التفاصيل",
    stepPricingLocation: "السعر والموقع",
    stepPhotosPublish: "الصور والنشر",
    nextStep: "التالي",
    previousStep: "السابق",
  },
} as const;

export type TranslationKey = keyof (typeof TRANSLATIONS)["en"];

interface I18nContextValue {
  lang: Language;
  isRtl: boolean;
  setLang: (next: Language) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = "mega_marketplace_lang";

export function I18nProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "fr" || saved === "ar") {
      setLangState(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  function setLang(next: Language): void {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  function t(key: TranslationKey): string {
    return TRANSLATIONS[lang][key];
  }

  return (
    <I18nContext.Provider value={{ lang, isRtl: lang === "ar", setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (ctx === null) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return ctx;
}