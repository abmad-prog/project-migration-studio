import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { z } from "zod";
import { fetchPlatformSettings } from "./marketplace";
import type { PlatformSettingsRow } from "./marketplace";

export const DEFAULT_SITE_NAME = "MEGA Marketplace";

const logoSchema = z.object({ logo_url: z.string().nullable() });

export function usePlatformSettings(): UseQueryResult<PlatformSettingsRow | null> {
  return useQuery({ queryKey: ["platform-settings"], queryFn: fetchPlatformSettings });
}

/**
 * `logo_url` is not in the generated types yet, so read it only if the row has it.
 *
 * @param row - The settings row, if loaded.
 * @returns Whether the column exists, and its value.
 */
export function readLogo(row: PlatformSettingsRow | null | undefined): {
  hasColumn: boolean;
  url: string;
} {
  const parsed = logoSchema.safeParse(row);
  return parsed.success
    ? { hasColumn: true, url: parsed.data.logo_url ?? "" }
    : { hasColumn: false, url: "" };
}

export function isValidLogoUrl(value: string): boolean {
  return value === "" || /^https:\/\/\S+$/u.test(value) || /^\/(?!\/)\S*$/u.test(value);
}
