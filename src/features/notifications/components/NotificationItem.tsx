import React from "react";
import { useTranslations } from "next-intl";
import type { Notification } from "@/features/notifications/types";
import { useFormatDate } from "@/hooks/useFormatDate";
import { DateStyle } from "@/utils/date";

interface NotificationItemProps {
  notification: Notification;
  onOpen: (notification: Notification) => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onOpen,
}) => {
  const t = useTranslations("notifications");
  const formatDate = useFormatDate();
  const { title, content, isRead, createdAt } = notification;

  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className="flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left hover:bg-gray-100 dark:hover:bg-white/5"
    >
      <span
        aria-hidden
        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
          isRead ? "" : "bg-brand-500"
        }`}
      />
      <span className="min-w-0 flex-1">
        {!isRead && <span className="sr-only">{t("unread")}</span>}
        <span
          className={`block text-sm break-words ${
            isRead
              ? "text-gray-700 dark:text-gray-400"
              : "font-semibold text-gray-800 dark:text-white/90"
          }`}
        >
          {title}
        </span>
        {content && (
          <span className="mt-0.5 line-clamp-2 text-sm break-words text-gray-500 dark:text-gray-400">
            {content}
          </span>
        )}
        <span className="text-theme-xs mt-1 block text-gray-500 dark:text-gray-400">
          {formatDate(createdAt, DateStyle.DateTime)}
        </span>
      </span>
    </button>
  );
};
