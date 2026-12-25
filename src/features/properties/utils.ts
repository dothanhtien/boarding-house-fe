import type { AppTranslator } from "@/i18n/translator";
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
) {
  if (!property.lateFeeType || property.lateFeeValue == null) return "—";
  const value =
    property.lateFeeType === "percent"
      ? `${property.lateFeeValue}%`
      : property.lateFeeValue.toLocaleString();
  return property.lateFeeGraceDays != null
    ? t("billingSettings.lateFeeWithGrace", {
        fee: value,
        days: property.lateFeeGraceDays,
      })
    : value;
}
