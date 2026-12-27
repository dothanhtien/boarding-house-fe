"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useMarkAllNotificationsRead } from "@/features/notifications/mutations";
import { useUnreadNotificationCount } from "@/features/notifications/queries";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";

export const MarkAllReadButton: React.FC = () => {
  const t = useTranslations("notifications");
  const localizeApiError = useLocalizeApiError();
  const { data: unread } = useUnreadNotificationCount();
  const { mutate: markAllRead, isPending } = useMarkAllNotificationsRead();

  return (
    <button
      type="button"
      disabled={isPending || unread?.count === 0}
      onClick={() =>
        markAllRead(undefined, {
          onError: (error) => toast.error(localizeApiError(error).message),
        })
      }
      className="text-brand-500 hover:text-brand-600 dark:text-brand-400 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
    >
      {t("markAllRead")}
    </button>
  );
};
