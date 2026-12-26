import type { Locale } from "@/i18n/config";
import type { AppTranslator } from "@/i18n/translator";
import { formatCurrency } from "@/utils/currency";
import { formatPercent } from "@/utils/number";
import type { Property } from "./types";

export function formatPropertyAddress(
  property: Pick<Property, "address" | "ward" | "district" | "province">,
) {
  return (
    [property.address, property.ward, property.district, property.province]
      .filter(Boolean)
      .join(", ") || "—"
  );
}

export function formatPropertyLateFee(
  property: Pick<Property, "lateFeeType" | "lateFeeValue" | "lateFeeGraceDays">,
  t: AppTranslator,
  locale: Locale,
) {
  if (!property.lateFeeType || property.lateFeeValue == null) return "—";
  const value =
    property.lateFeeType === "percent"
      ? formatPercent(property.lateFeeValue / 100, locale, 2)
      : formatCurrency(property.lateFeeValue);
  return property.lateFeeGraceDays != null
    ? t("billingSettings.lateFeeWithGrace", {
        fee: value,
        days: property.lateFeeGraceDays,
      })
    : value;
}
