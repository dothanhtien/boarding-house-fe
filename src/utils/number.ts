import { INTL_LOCALES, type Locale } from "@/i18n/config";

/** `ratio` is a fraction: 0.125 → "12.5%" (en), "12,5%" (vi). */
export function formatPercent(
  ratio: number,
  locale: Locale,
  maximumFractionDigits = 1,
) {
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: "percent",
    maximumFractionDigits,
  }).format(ratio);
}

/** Short amount for chart axes: 1500000 → "1.5M" (en), "1,5 Tr" (vi). */
export function formatCompactAmount(amount: number, locale: Locale) {
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
}
