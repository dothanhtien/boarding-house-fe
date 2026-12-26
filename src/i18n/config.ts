export const LOCALES = ["en", "vi"] as const;

export type Locale = (typeof LOCALES)[number];

/** Tags for `Intl` formatters. */
export const INTL_LOCALES: Record<Locale, string> = {
  en: "en-US",
  vi: "vi-VN",
};

export const DEFAULT_LOCALE: Locale = "vi";

export const LOCALE_COOKIE = "locale";

export const TIME_ZONE = "Asia/Ho_Chi_Minh";

export const isLocale = (value: unknown): value is Locale =>
  (LOCALES as readonly unknown[]).includes(value);

/** Picks the supported locale the browser prefers most ("vi-VN,vi;q=0.9,en;q=0.8"). */
export function matchBrowserLocale(
  acceptLanguage: string | null,
): Locale | null {
  if (!acceptLanguage) return null;

  const preferred = acceptLanguage
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.trim().split(";");
      const quality = params
        .map((param) => param.trim())
        .find((param) => param.startsWith("q="));
      return {
        language: tag.toLowerCase().split("-")[0],
        quality: quality ? Number(quality.slice(2)) : 1,
      };
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const { language } of preferred) {
    if (isLocale(language)) return language;
  }
  return null;
}

interface ResolveLocaleInput {
  cookie: string | undefined;
  acceptLanguage: string | null;
}

export function resolveLocale({
  cookie,
  acceptLanguage,
}: ResolveLocaleInput): Locale {
  if (isLocale(cookie)) return cookie;
  return matchBrowserLocale(acceptLanguage) ?? DEFAULT_LOCALE;
}
