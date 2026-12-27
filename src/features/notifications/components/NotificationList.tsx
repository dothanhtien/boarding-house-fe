import React from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/button/Button";
import { SkeletonList } from "@/components/ui/skeleton";
import type { Notification } from "@/features/notifications/types";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import type { ApiError } from "@/lib/axios";
import { NotificationItem } from "./NotificationItem";

interface NotificationListProps {
  notifications: Notification[] | undefined;
  error: ApiError | null;
  isFetching: boolean;
  onRetry: () => void;
  onOpen: (notification: Notification) => void;
  emptyMessage: string;
  expandWithoutLink?: boolean;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  error,
  isFetching,
  onRetry,
  onOpen,
  emptyMessage,
  expandWithoutLink,
}) => {
  const t = useTranslations("common.actions");
  const localizeApiError = useLocalizeApiError();

  return (
    <>
      {error && (
        <div className="flex flex-col items-center gap-3 px-3 py-4 text-center">
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isFetching}
            onClick={onRetry}
          >
            {isFetching ? t("retrying") : t("retry")}
          </Button>
        </div>
      )}

      {!notifications && !error && (
        <div className="px-3">
          <SkeletonList rows={4} variant="divided" />
        </div>
      )}

      {notifications?.length === 0 && !error && (
        <p className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
          {emptyMessage}
        </p>
      )}

      {!!notifications?.length && (
        <ul className="divide-y divide-gray-100 dark:divide-white/5">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <NotificationItem
                notification={notification}
                onOpen={onOpen}
                expandWithoutLink={expandWithoutLink}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
};
