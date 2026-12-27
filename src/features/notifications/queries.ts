import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { ApiError } from "@/lib/axios";
import { notificationsApi } from "./api";
import type {
  GetNotificationsParams,
  GetNotificationsResponse,
  UnreadNotificationCount,
} from "./types";

export const notificationKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationKeys.all, "list"] as const,
  list: (params: GetNotificationsParams) =>
    [...notificationKeys.lists(), params] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
};

export function useNotifications(params: GetNotificationsParams) {
  return useQuery<GetNotificationsResponse, ApiError>({
    queryKey: notificationKeys.list(params),
    queryFn: ({ signal }) => notificationsApi.getNotifications(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}

export function useUnreadNotificationCount(
  refetchInterval: UseQueryOptions<
    UnreadNotificationCount,
    ApiError
  >["refetchInterval"] = false,
) {
  return useQuery<UnreadNotificationCount, ApiError>({
    queryKey: notificationKeys.unreadCount(),
    queryFn: ({ signal }) => notificationsApi.getUnreadCount(signal),
    staleTime: 0,
    refetchInterval,
  });
}
