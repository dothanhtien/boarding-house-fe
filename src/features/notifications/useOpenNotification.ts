"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "@/features/auth/api";
import { authKeys } from "@/features/auth/queries";
import type { AuthUser } from "@/features/auth/types";
import { removeOrganizationScopedQueries } from "@/features/organizations/organizationScopedCache";
import { useOrganizationStore } from "@/store/organizationStore";
import { NotificationAudience } from "./constants";
import { useMarkNotificationRead } from "./mutations";
import type { Notification } from "./types";
import { getNotificationHref } from "./utils";

async function getLatestUser(queryClient: QueryClient) {
  try {
    const user = await authApi.getMe();
    queryClient.setQueryData(authKeys.me(), user);
    return user;
  } catch {
    return queryClient.getQueryData<AuthUser>(authKeys.me());
  }
}

async function selectOrganization(
  queryClient: QueryClient,
  organizationId: string,
) {
  const { selectedOrganizationId, setSelectedOrganizationId } =
    useOrganizationStore.getState();
  if (organizationId === selectedOrganizationId) return true;

  const user = await getLatestUser(queryClient);
  const isMember = user?.organizations.some(
    (organization) => organization.organizationId === organizationId,
  );
  if (!isMember) return false;

  setSelectedOrganizationId(organizationId);
  removeOrganizationScopedQueries(queryClient);
  return true;
}

export function useOpenNotification() {
  const t = useTranslations("notifications");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: markRead } = useMarkNotificationRead();

  return async (notification: Notification) => {
    if (!notification.isRead) markRead(notification.id);

    const href = getNotificationHref(notification);
    if (!href) return;

    const { audience, organizationId } = notification;
    if (
      audience === NotificationAudience.Manage &&
      organizationId &&
      !(await selectOrganization(queryClient, organizationId))
    ) {
      toast.error(t("organizationAccessLost"));
      return;
    }

    router.push(href);
  };
}
