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
) {
  if (!property.lateFeeType || property.lateFeeValue == null) return "—";
  const value =
    property.lateFeeType === "percent"
      ? `${property.lateFeeValue}%`
      : property.lateFeeValue.toLocaleString();
  return property.lateFeeGraceDays != null
    ? `${value} (${property.lateFeeGraceDays} grace days)`
    : value;
}
