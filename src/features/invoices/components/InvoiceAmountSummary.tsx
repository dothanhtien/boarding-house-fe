import React from "react";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/hooks/useFormatDate";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import { InvoiceStatus } from "../constants";
import { isInvoiceOverdue } from "../utils";
import { InvoiceDetail } from "../types";

const SummaryItem: React.FC<{
  label: string;
  children: React.ReactNode;
  className?: string;
  isPrimary?: boolean;
}> = ({
  label,
  children,
  className = "text-gray-800 dark:text-white/90",
  isPrimary = false,
}) => (
  <div className={isPrimary ? "col-span-full xl:col-span-1" : undefined}>
    <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
    <dd
      className={`mt-1 font-medium tabular-nums ${isPrimary ? "text-2xl" : "text-sm sm:text-base"} ${className}`}
    >
      {children}
    </dd>
  </div>
);

export const InvoiceAmountSummary: React.FC<{ invoice: InvoiceDetail }> = ({
  invoice,
}) => {
  const t = useTranslations("invoices");
  const formatDate = useFormatDate();

  const isOverdue = isInvoiceOverdue(invoice);
  const overdueClassName = "text-error-500";
  const cancelledClassName =
    invoice.status === InvoiceStatus.Cancelled
      ? "text-gray-400 line-through"
      : undefined;

  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-4">
      <SummaryItem
        label={t("remaining")}
        isPrimary
        className={
          isOverdue && invoice.remainingAmount > 0
            ? overdueClassName
            : cancelledClassName
        }
      >
        {formatCurrency(invoice.remainingAmount)}
      </SummaryItem>
      <SummaryItem label={t("totals.total")} className={cancelledClassName}>
        {formatCurrency(invoice.totalAmount)}
      </SummaryItem>
      <SummaryItem label={t("paid")}>
        {formatCurrency(invoice.paidAmount)}
      </SummaryItem>
      <SummaryItem
        label={t("dueDate")}
        className={isOverdue ? overdueClassName : undefined}
      >
        {formatDate(invoice.dueDate, DateStyle.Date)}
      </SummaryItem>
    </dl>
  );
};
