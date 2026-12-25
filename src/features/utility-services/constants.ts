import {
  CircleEllipsis,
  Droplet,
  SquareParking,
  Trash2,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const UtilityType = {
  Electricity: "electricity",
  Water: "water",
  Internet: "internet",
  Parking: "parking",
  Garbage: "garbage",
  Other: "other",
} as const;

export type UtilityType = (typeof UtilityType)[keyof typeof UtilityType];

export const UtilityBillingMethod = {
  Metered: "metered",
  Fixed: "fixed",
  PerTenant: "perTenant",
} as const;

export type UtilityBillingMethod =
  (typeof UtilityBillingMethod)[keyof typeof UtilityBillingMethod];

export const UTILITY_SERVICE_NAME_MAX_LENGTH = 100;

export const UTILITY_SERVICE_UNIT_MAX_LENGTH = 30;

export const UTILITY_TYPE_ICONS: Record<UtilityType, LucideIcon> = {
  [UtilityType.Electricity]: Zap,
  [UtilityType.Water]: Droplet,
  [UtilityType.Internet]: Wifi,
  [UtilityType.Parking]: SquareParking,
  [UtilityType.Garbage]: Trash2,
  [UtilityType.Other]: CircleEllipsis,
};

export type UtilityServicePreset = { type: UtilityType };

export const UTILITY_SERVICE_PRESETS: UtilityServicePreset[] = [
  { type: UtilityType.Electricity },
  { type: UtilityType.Water },
  { type: UtilityType.Internet },
  { type: UtilityType.Garbage },
];
