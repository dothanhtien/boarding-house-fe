"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "@/features/auth/api";
import { authKeys } from "@/features/auth/queries";
import type { AuthUser } from "@/features/auth/types";
import { isTenant } from "@/features/auth/workspace";
import { removeOrganizationScopedQueries } from "@/features/organizations/organizationScopedCache";
import { tenancyQueryOptions } from "@/features/tenant-portal/queries";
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

async function refreshTenancyIfNotTenant(queryClient: QueryClient) {
  const tenancy = queryClient.getQueryData(tenancyQueryOptions.queryKey);
  if (!tenancy || isTenant(tenancy)) return;

  await queryClient
    .fetchQuery({ ...tenancyQueryOptions, staleTime: 0 })
    .catch(() => undefined);
}

let lastOpenId = 0;

export function useOpenNotification() {
  const t = useTranslations("notifications");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: markRead } = useMarkNotificationRead();

  return async (notification: Notification) => {
    if (!notification.isRead) markRead(notification.id);

    const openId = ++lastOpenId;
    const href = getNotificationHref(notification);
    if (!href) return;

    const startUrl = window.location.href;
    const isOutdated = () =>
      openId !== lastOpenId || window.location.href !== startUrl;

    const { audience, organizationId } = notification;
    const { selectedOrganizationId, setSelectedOrganizationId } =
      useOrganizationStore.getState();

    if (audience === NotificationAudience.Tenant) {
      await refreshTenancyIfNotTenant(queryClient);
      if (isOutdated()) return;
    } else if (organizationId && organizationId !== selectedOrganizationId) {
      const user = await getLatestUser(queryClient);
      if (isOutdated()) return;

      const isMember = user?.organizations.some(
        (organization) => organization.organizationId === organizationId,
      );
      if (!isMember) {
        toast.error(t("organizationAccessLost"));
        return;
      }
      setSelectedOrganizationId(organizationId);
      removeOrganizationScopedQueries(queryClient);
    }

    router.push(href);
  };
}
