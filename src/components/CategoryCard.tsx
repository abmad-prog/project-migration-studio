import { Link } from "@tanstack/react-router";
import {
  Armchair,
  BookOpen,
  Briefcase,
  Car,
  Dumbbell,
  GraduationCap,
  Home,
  Laptop,
  PawPrint,
  Shirt,
  Smartphone,
  Tag,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getLocalizedCategoryName } from "@/lib/marketplace";
import type { CategoryWithCount } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";

const ICON_MAP = new Map<string, LucideIcon>(
  Object.entries({
    Car,
    Home,
    Smartphone,
    Laptop,
    Armchair,
    Shirt,
    Briefcase,
    Wrench,
    PawPrint,
    GraduationCap,
    Dumbbell,
    BookOpen,
    Tag,
  }),
);

export function CategoryCard({ category }: { category: CategoryWithCount }): React.JSX.Element {
  const { lang } = useI18n();
  const Icon = ICON_MAP.get(category.icon) ?? Tag;
  const label = getLocalizedCategoryName(category, lang);

  return (
    <Link
      to="/search"
      search={{ category: category.slug }}
      className="group flex flex-col items-center gap-2.5 text-center"
    >
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-brand-gradient text-primary-foreground shadow-card flex items-center justify-center transition-all duration-200 group-hover:scale-105 group-hover:shadow-card-hover">
        <Icon size={28} />
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground leading-tight">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{category.adCount}</p>
      </div>
    </Link>
  );
}
