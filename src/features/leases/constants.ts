export const LeaseStatus = {
  Draft: "draft",
  Active: "active",
  Expired: "expired",
  Terminated: "terminated",
} as const;

export type LeaseStatus = (typeof LeaseStatus)[keyof typeof LeaseStatus];

export const MAX_LEASE_TENANTS = 20;

export const LEASE_CODE_MAX_LENGTH = 50;

export const TERMINATION_REASON_MAX_LENGTH = 1000;

export const LeaseOrigin = {
  Room: "room",
} as const;

export type LeaseOrigin = (typeof LeaseOrigin)[keyof typeof LeaseOrigin];
