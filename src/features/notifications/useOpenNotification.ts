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
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import type { ApiError } from "@/lib/axios";
import { useOrganizationStore } from "@/store/organizationStore";
import { NotificationAudience } from "./constants";
import { useMarkNotificationRead } from "./mutations";
import type { Notification } from "./types";
import { getNotificationHref } from "./utils";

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
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: markRead } = useMarkNotificationRead();

  return async (notification: Notification) => {
    if (!notification.isRead) markRead(notification.id);

    const openId = ++lastOpenId;
    const href = getNotificationHref(notification);
    if (!href) return;

    const { audience, organizationId } = notification;
    const { selectedOrganizationId, setSelectedOrganizationId } =
      useOrganizationStore.getState();

    const startUrl = window.location.href;
    const isOutdated = () =>
      openId !== lastOpenId ||
      window.location.href !== startUrl ||
      useOrganizationStore.getState().selectedOrganizationId !==
        selectedOrganizationId;

    if (audience === NotificationAudience.Tenant) {
      await refreshTenancyIfNotTenant(queryClient);
      if (isOutdated()) return;
    } else if (organizationId && organizationId !== selectedOrganizationId) {
      let user: AuthUser;
      try {
        user = await authApi.getMe();
      } catch (error) {
        if (!isOutdated()) {
          toast.error(localizeApiError(error as ApiError).message);
        }
        return;
      }
      if (isOutdated()) return;
      queryClient.setQueryData(authKeys.me(), user);

      const isMember = user.organizations.some(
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
