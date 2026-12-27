"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bell } from "lucide-react";
import { Dropdown } from "@/components/ui/dropdown/Dropdown";
import { ROUTES } from "@/config/routeDefinition";
import { isTenantPortalPath } from "@/features/auth/workspace";
import {
  CONNECTED_REFETCH_INTERVAL_MS,
  MAX_DISPLAYED_UNREAD_COUNT,
  NOTIFICATION_DROPDOWN_SIZE,
  UNREAD_COUNT_REFETCH_INTERVAL_MS,
} from "@/features/notifications/constants";
import {
  useNotifications,
  useUnreadNotificationCount,
} from "@/features/notifications/queries";
import { useNotificationsRealtime } from "@/features/notifications/useNotificationsRealtime";
import { useOpenNotification } from "@/features/notifications/useOpenNotification";
import { MarkAllReadButton } from "./MarkAllReadButton";
import { NotificationList } from "./NotificationList";

interface NotificationPanelProps {
  onClose: () => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ onClose }) => {
  const t = useTranslations("notifications");
  const pathname = usePathname();
  const openNotification = useOpenNotification();
  const { data, error, isFetching, refetch } = useNotifications({
    page: 1,
    pageSize: NOTIFICATION_DROPDOWN_SIZE,
  });

  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-3 pt-1 pb-3 dark:border-gray-800">
        <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">
          {t("title")}
        </h2>
        <MarkAllReadButton />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        <NotificationList
          notifications={data?.items}
          error={error}
          isFetching={isFetching}
          onRetry={() => refetch()}
          onOpen={(notification) => {
            onClose();
            void openNotification(notification);
          }}
          emptyMessage={t("empty")}
        />
      </div>

      <Link
        href={
          isTenantPortalPath(pathname)
            ? ROUTES.tenantPortalNotifications()
            : ROUTES.notifications()
        }
        onClick={onClose}
        className="block rounded-lg border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-white/5"
      >
        {t("viewAll")}
      </Link>
    </>
  );
};

export const NotificationBell: React.FC = () => {
  const t = useTranslations("notifications");
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isRealtime = useNotificationsRealtime();
  const { data, isError } = useUnreadNotificationCount(({ state }) =>
    isRealtime && state.status === "success" && !state.isInvalidated
      ? CONNECTED_REFETCH_INTERVAL_MS
      : UNREAD_COUNT_REFETCH_INTERVAL_MS,
  );
  const unreadCount = isError ? 0 : (data?.count ?? 0);

  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <div className="lg:relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0
            ? t("bellWithUnread", { count: unreadCount })
            : t("title")
        }
        aria-expanded={isOpen}
        className="dropdown-toggle relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
      >
        <Bell className="h-5 w-5" aria-hidden />
        {unreadCount > 0 && (
          <span
            aria-hidden
            className="bg-error-500 absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] leading-none font-semibold text-white"
          >
            {unreadCount > MAX_DISPLAYED_UNREAD_COUNT
              ? `${MAX_DISPLAYED_UNREAD_COUNT}+`
              : unreadCount}
          </span>
        )}
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={close}
        className="flex max-h-[min(520px,70dvh)] flex-col p-3 max-lg:top-full max-lg:right-3 max-lg:left-3 lg:w-96"
      >
        <NotificationPanel onClose={close} />
      </Dropdown>
    </div>
  );
};
