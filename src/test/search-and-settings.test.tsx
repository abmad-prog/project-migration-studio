import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PriceRangeFilter } from "@/components/PriceRangeFilter";
import { I18nProvider } from "@/lib/i18n";
import { isValidLogoUrl } from "@/lib/platform";
import { parsePriceRange } from "@/lib/price-range";

describe("price range", () => {
  it("ignores empty and negative values and swaps a reversed range", () => {
    expect(parsePriceRange("", "-5")).toEqual({ min: undefined, max: undefined });
    expect(parsePriceRange("5000", "1000")).toEqual({ min: 1000, max: 5000 });
    expect(parsePriceRange("0", "")).toEqual({ min: 0, max: undefined });
  });

  it("applies the typed range only when submitted", () => {
    const onApply = vi.fn<(min: number | undefined, max: number | undefined) => void>();
    render(
      <I18nProvider>
        <PriceRangeFilter min={undefined} max={undefined} onApply={onApply} />
      </I18nProvider>,
    );

    fireEvent.change(screen.getByLabelText("Min (DA)"), { target: { value: "2000" } });
    expect(onApply).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply).toHaveBeenCalledWith(2000, undefined);
  });
});

describe("logo URL", () => {
  it("accepts https and local paths only", () => {
    expect(isValidLogoUrl("https://example.com/logo.png")).toBe(true);
    expect(isValidLogoUrl("/favicon.svg")).toBe(true);
    expect(isValidLogoUrl("//example.com/logo.png")).toBe(false);
    expect(isValidLogoUrl("javascript:alert(1)")).toBe(false);
  });
});
