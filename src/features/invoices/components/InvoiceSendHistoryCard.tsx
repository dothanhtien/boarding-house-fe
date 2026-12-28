"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import { Card } from "@/components/ui/card";
import { SkeletonList } from "@/components/ui/skeleton";
import { useInvoiceReminders } from "@/features/invoices/queries";
import { groupReminders } from "@/features/invoices/utils";
import { useActorName } from "@/hooks/useActorName";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { DateStyle } from "@/utils/date";

interface InvoiceSendHistoryCardProps {
  invoiceId: string;
}

export const InvoiceSendHistoryCard: React.FC<InvoiceSendHistoryCardProps> = ({
  invoiceId,
}) => {
  const t = useTranslations("invoices.sendHistory");
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const actorName = useActorName();
  const { data: reminders, isLoading, error } = useInvoiceReminders(invoiceId);
  const sends = groupReminders(reminders ?? []);

  return (
    <Card>
      <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
        {t("title")}
      </h4>

      {isLoading && <SkeletonList rows={2} variant="divided" />}

      {error && !isLoading && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {reminders && !error && sends.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
      )}

      {sends.length > 0 && (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {sends.map((send) => (
            <li
              key={send.sentAt}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0"
            >
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {formatDate(send.sentAt, DateStyle.DateTime)} ·{" "}
                {actorName(send.sentBy)}
              </p>
              <div className="flex gap-2">
                {send.channels.map((channel) => (
                  <Badge key={channel} size="sm" color="light">
                    {t(`channel.${channel}`)}
                  </Badge>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};
