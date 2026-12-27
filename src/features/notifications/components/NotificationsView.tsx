"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { PageTitle } from "@/components/common/PageTitle";
import Pagination from "@/components/tables/Pagination";
import { Tabs } from "@/components/ui/tabs/Tabs";
import { ROUTES } from "@/config/routeDefinition";
import { isTenantPortalPath } from "@/features/auth/workspace";
import { NotificationFilter } from "@/features/notifications/constants";
import { useNotifications } from "@/features/notifications/queries";
import { useOpenNotification } from "@/features/notifications/useOpenNotification";
import { parseNotificationListQuery } from "@/features/notifications/utils";
import { MarkAllReadButton } from "./MarkAllReadButton";
import { NotificationList } from "./NotificationList";

const PAGE_SIZE = 20;

export const NotificationsView: React.FC = () => {
  const t = useTranslations("notifications");
  const router = useRouter();
  const pathname = usePathname();
  const { unreadOnly, page } = parseNotificationListQuery(useSearchParams());
  const openNotification = useOpenNotification();
  const { data, error, isFetching, isPlaceholderData, refetch } =
    useNotifications({
      unreadOnly: unreadOnly || undefined,
      page,
      pageSize: PAGE_SIZE,
    });

  const getHref = isTenantPortalPath(pathname)
    ? ROUTES.tenantPortalNotifications
    : ROUTES.notifications;

  const lastPage = data && !isPlaceholderData ? data.totalPages : null;
  const overflowHref =
    lastPage && page > lastPage
      ? getHref({ unreadOnly, page: lastPage })
      : null;

  useEffect(() => {
    if (overflowHref) router.replace(overflowHref, { scroll: false });
  }, [overflowHref, router]);

  return (
    <div>
      <PageTitle title={t("title")} />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            ariaLabel={t("filterLabel")}
            tabs={[
              { value: NotificationFilter.All, label: t("filter.all") },
              { value: NotificationFilter.Unread, label: t("filter.unread") },
            ]}
            value={
              unreadOnly ? NotificationFilter.Unread : NotificationFilter.All
            }
            onChange={(filter) =>
              router.replace(
                getHref({ unreadOnly: filter === NotificationFilter.Unread }),
                { scroll: false },
              )
            }
          />
          <MarkAllReadButton />
        </div>

        <div
          aria-busy={isFetching}
          className={`rounded-2xl border border-gray-200 bg-white p-2 transition-opacity dark:border-gray-800 dark:bg-white/3 ${
            isPlaceholderData ? "opacity-60" : ""
          }`}
        >
          <NotificationList
            notifications={overflowHref ? undefined : data?.items}
            error={error}
            isFetching={isFetching}
            onRetry={() => refetch()}
            onOpen={(notification) => void openNotification(notification)}
            expandWithoutLink
            emptyMessage={t(unreadOnly ? "emptyUnread" : "empty")}
          />
        </div>

        {data && data.totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={data.totalPages}
            onPageChange={(nextPage) =>
              router.replace(
                getHref({
                  unreadOnly,
                  page: Math.min(Math.max(nextPage, 1), data.totalPages),
                }),
              )
            }
          />
        )}
      </div>
    </div>
  );
};
