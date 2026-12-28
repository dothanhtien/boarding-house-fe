export const TenantStayStatus = {
  Current: "current",
  Upcoming: "upcoming",
  Past: "past",
} as const;

export type TenantStayStatus =
  (typeof TenantStayStatus)[keyof typeof TenantStayStatus];

export const ANY_STAY_STATUS = "all";
