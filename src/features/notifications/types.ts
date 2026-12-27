import type { PagedResult } from "@/types";
import type { NotificationAudience } from "./constants";

export type Notification = {
  id: string;
  organizationId: string | null;
  audience: NotificationAudience;
  title: string;
  content: string | null;
  /** A `NotificationEntityType`, or a newer type this version doesn't know. */
  entityType: string | null;
  entityId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};

export type GetNotificationsParams = {
  unreadOnly?: boolean;
  page?: number;
  pageSize?: number;
};

export type GetNotificationsResponse = PagedResult<Notification>;

export type UnreadNotificationCount = {
  count: number;
};
