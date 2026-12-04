import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { parsePriceRange } from "@/lib/price-range";

interface PriceRangeFilterProps {
  min: number | undefined;
  max: number | undefined;
  onApply: (min: number | undefined, max: number | undefined) => void;
}

const INPUT_CLASS =
  "h-10 w-32 flex-1 sm:flex-none px-3 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink";

export function PriceRangeFilter({ min, max, onApply }: PriceRangeFilterProps): React.JSX.Element {
  const { t } = useI18n();
  const [rawMin, setRawMin] = useState(min === undefined ? "" : String(min));
  const [rawMax, setRawMax] = useState(max === undefined ? "" : String(max));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const range = parsePriceRange(rawMin, rawMax);
        onApply(range.min, range.max);
      }}
      className="flex flex-wrap items-center gap-2"
    >
      <span className="text-sm font-semibold">{t("priceRange")}</span>
      <input
        type="number"
        min={0}
        aria-label={t("minPrice")}
        placeholder={t("minPrice")}
        value={rawMin}
        onChange={(e) => {
          setRawMin(e.target.value);
        }}
        className={INPUT_CLASS}
      />
      <span aria-hidden="true">–</span>
      <input
        type="number"
        min={0}
        aria-label={t("maxPrice")}
        placeholder={t("maxPrice")}
        value={rawMax}
        onChange={(e) => {
          setRawMax(e.target.value);
        }}
        className={INPUT_CLASS}
      />
      <button
        type="submit"
        className="h-10 px-4 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold"
      >
        {t("applyPrice")}
      </button>
    </form>
  );
}
