export interface PriceRange {
  min: number | undefined;
  max: number | undefined;
}

function toPrice(raw: string): number | undefined {
  const value = Number(raw);
  return raw.trim() !== "" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

/**
 * Reads the two price boxes: ignores bad input and swaps a reversed range.
 *
 * @param rawMin - Text of the minimum box.
 * @param rawMax - Text of the maximum box.
 * @returns The usable range.
 */
export function parsePriceRange(rawMin: string, rawMax: string): PriceRange {
  const min = toPrice(rawMin);
  const max = toPrice(rawMax);
  if (min !== undefined && max !== undefined && min > max) {
    return { min: max, max: min };
  }
  return { min, max };
}
