export const EXPIRING_LEASE_WINDOW_DAYS = 30;

export const EXPIRING_LEASE_WARNING_DAYS = 7;

export const DASHBOARD_MONTH_LOOKBACK = 24;

export const REVENUE_RANGE_OPTIONS = [3, 6, 12] as const;

export type RevenueRange = (typeof REVENUE_RANGE_OPTIONS)[number];

export const DEFAULT_REVENUE_RANGE: RevenueRange = 6;
