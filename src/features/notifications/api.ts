import { api } from "@/lib/axios";
import type {
  GetNotificationsParams,
  GetNotificationsResponse,
  UnreadNotificationCount,
} from "./types";

export const notificationsApi = {
  async getNotifications(
    params: GetNotificationsParams,
    signal?: AbortSignal,
  ): Promise<GetNotificationsResponse> {
    const res = await api.get<GetNotificationsResponse>("/me/notifications", {
      params,
      signal,
    });
    return res.data;
  },

  async getUnreadCount(signal?: AbortSignal): Promise<UnreadNotificationCount> {
    const res = await api.get<UnreadNotificationCount>(
      "/me/notifications/unread-count",
      { signal },
    );
    return res.data;
  },

  async markRead(id: string): Promise<void> {
    await api.post(`/me/notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    await api.post("/me/notifications/read-all");
  },
};
