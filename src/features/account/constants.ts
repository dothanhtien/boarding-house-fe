export const AccountVariant = {
  Manage: "manage",
  Tenant: "tenant",
} as const;

export type AccountVariant =
  (typeof AccountVariant)[keyof typeof AccountVariant];
