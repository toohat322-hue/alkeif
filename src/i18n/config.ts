/**
 * The site is English-only. Pages live under the internal `[locale]` route
 * segment (locale "en"), but public URLs carry no prefix: next.config.ts
 * rewrites `/menu` to `/en/menu`, permanently redirects old `/en/…` and
 * `/ar/…` URLs to the clean path.
 */
export const locales = ["en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
