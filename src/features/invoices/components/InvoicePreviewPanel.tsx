"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/hooks/useFormatDate";
import type { InvoicePreview } from "@/features/invoices/types";
import { DateStyle } from "@/utils/date";
import { fromBillingMonth } from "@/utils/month";
import { InvoiceIssuesList } from "./InvoiceIssuesList";
import { InvoiceLinesTable } from "./InvoiceLinesTable";
import { InvoiceTotals } from "./InvoiceTotals";

interface InvoicePreviewPanelProps {
  preview: InvoicePreview | undefined;
  isUpdating: boolean;
  error: string | null;
  isWaitingForInput: boolean;
}

export const InvoicePreviewPanel: React.FC<InvoicePreviewPanelProps> = ({
  preview,
  isUpdating,
  error,
  isWaitingForInput,
}) => {
  const t = useTranslations("invoices");
  const formatDate = useFormatDate();

  return (
    <div className="rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {t("preview.title")}
        </h4>
        {isUpdating && (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {t("preview.updating")}
          </span>
        )}
      </div>

      {error && <p className="text-error-500 mb-4 text-sm">{error}</p>}

      {!preview ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {isWaitingForInput
            ? t("preview.waiting")
            : !error && t("preview.loading")}
        </p>
      ) : (
        <div
          className={`flex flex-col gap-5 transition-opacity ${
            isUpdating ? "opacity-60" : ""
          }`}
        >
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("preview.summary", {
              room: preview.roomNumber,
              property: preview.propertyName,
              lease: preview.leaseCode,
            })}
          </p>

          <InvoiceIssuesList
            issues={preview.errors}
            variant="error"
            month={fromBillingMonth(preview.billingMonth)}
            propertyId={preview.propertyId}
          />
          <InvoiceIssuesList
            issues={preview.warnings}
            variant="warning"
            month={fromBillingMonth(preview.billingMonth)}
            propertyId={preview.propertyId}
          />

          <InvoiceLinesTable lines={preview.items} />

          <InvoiceTotals {...preview} />

          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t.rich("preview.dueDate", {
              date: formatDate(preview.dueDate, DateStyle.Date),
              b: (chunks) => (
                <span className="font-medium text-gray-800 dark:text-white/90">
                  {chunks}
                </span>
              ),
            })}
          </p>
        </div>
      )}
    </div>
  );
};
