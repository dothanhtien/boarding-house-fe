export const NotificationEntityType = {
  Invoice: "invoice",
  Lease: "lease",
  Task: "task",
} as const;

export type NotificationEntityType =
  (typeof NotificationEntityType)[keyof typeof NotificationEntityType];

export const NotificationAudience = {
  Manage: "manage",
  Tenant: "tenant",
} as const;

export type NotificationAudience =
  (typeof NotificationAudience)[keyof typeof NotificationAudience];

export const NotificationFilter = {
  All: "all",
  Unread: "unread",
} as const;

export type NotificationFilter =
  (typeof NotificationFilter)[keyof typeof NotificationFilter];

export const UNREAD_COUNT_REFETCH_INTERVAL_MS = 60 * 1000;
export const CONNECTED_REFETCH_INTERVAL_MS = 5 * 60 * 1000;
export const RECONNECT_DELAYS_MS = [2_000, 5_000, 15_000, 60_000];

export const MAX_DISPLAYED_UNREAD_COUNT = 99;

export const NOTIFICATION_DROPDOWN_SIZE = 10;
