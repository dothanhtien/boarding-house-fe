import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useFormatDate } from "@/hooks/useFormatDate";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import { ROUTES } from "@/config/routeDefinition";
import { InvoiceStatus } from "@/features/invoices/constants";
import type { Invoice } from "@/features/invoices/types";
import {
  formatBillingMonth,
  isInvoiceAwaitingSend,
  isInvoiceOverdue,
} from "@/features/invoices/utils";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";

interface InvoicesTableProps {
  invoices: Invoice[];
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  emptyMessage?: string;
}

const Amount: React.FC<{ invoice: Invoice; value: number }> = ({
  invoice,
  value,
}) => {
  const isCancelled = invoice.status === InvoiceStatus.Cancelled;

  return (
    <span className={isCancelled ? "text-gray-400 line-through" : ""}>
      {formatCurrency(value)}
    </span>
  );
};

const NotSentNote: React.FC<{ invoice: Invoice }> = ({ invoice }) => {
  const t = useTranslations("invoices.send");
  if (!isInvoiceAwaitingSend(invoice)) return null;

  return (
    <p className="text-theme-xs font-normal text-gray-500 dark:text-gray-400">
      {t("notSent")}
    </p>
  );
};

const InvoiceCard: React.FC<{ invoice: Invoice }> = ({ invoice }) => {
  const t = useTranslations("invoices");
  const formatDate = useFormatDate();

  return (
    <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={ROUTES.invoiceDetail(invoice.id)}
            className="text-brand-500 hover:text-brand-600 font-medium"
          >
            {invoice.invoiceNumber}
          </Link>
          <NotSentNote invoice={invoice} />
          <p className="text-theme-xs truncate">
            {t("roomAt", {
              room: invoice.roomNumber,
              property: invoice.propertyName,
            })}
          </p>
        </div>
        <InvoiceStatusBadge status={invoice.status} />
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-theme-xs">{t("remaining")}</p>
          <p className="font-medium text-gray-800 dark:text-white/90">
            <Amount invoice={invoice} value={invoice.remainingAmount} />
          </p>
          <p className="text-theme-xs">
            {t("of")} <Amount invoice={invoice} value={invoice.totalAmount} />
          </p>
        </div>
        <div className="text-right">
          <p className="text-theme-xs">
            {formatBillingMonth(invoice.billingMonth)}
          </p>
          <p
            className={
              isInvoiceOverdue(invoice) ? "text-error-500 font-medium" : ""
            }
          >
            {t("dueOn", { date: formatDate(invoice.dueDate, DateStyle.Date) })}
          </p>
          <Link
            href={ROUTES.leaseDetail(invoice.leaseId)}
            className="text-theme-xs text-brand-500 hover:text-brand-600"
          >
            {invoice.leaseCode}
          </Link>
        </div>
      </div>
    </div>
  );
};

export function InvoicesTable({
  invoices,
  isLoading,
  isFetching = false,
  hasError = false,
  sortBy,
  sortOrder,
  onSortChange,
  emptyMessage,
}: InvoicesTableProps) {
  const t = useTranslations();
  const formatDate = useFormatDate();

  const columns: SortableColumn<Invoice>[] = [
    {
      label: t("invoices.invoiceNumber"),
      field: "invoiceNumber",
      cellClassName:
        "text-theme-sm px-5 py-4 text-start font-medium text-gray-800 sm:px-6 dark:text-white/90",
      render: (invoice) => (
        <>
          <Link
            href={ROUTES.invoiceDetail(invoice.id)}
            className="text-brand-500 hover:text-brand-600"
          >
            {invoice.invoiceNumber}
          </Link>
          <NotSentNote invoice={invoice} />
        </>
      ),
    },
    {
      label: t("invoices.month"),
      field: "billingMonth",
      render: (invoice) => formatBillingMonth(invoice.billingMonth),
    },
    {
      label: t("common.fields.room"),
      render: (invoice) => (
        <div>
          <p className="text-gray-800 dark:text-white/90">
            {t("common.roomNumber", { number: invoice.roomNumber })}
          </p>
          <p className="text-theme-xs">{invoice.propertyName}</p>
        </div>
      ),
    },
    {
      label: t("common.fields.lease"),
      render: (invoice) => (
        <Link
          href={ROUTES.leaseDetail(invoice.leaseId)}
          className="text-brand-500 hover:text-brand-600"
        >
          {invoice.leaseCode}
        </Link>
      ),
    },
    {
      label: t("invoices.dueDate"),
      field: "dueDate",
      render: (invoice) => (
        <span
          className={
            isInvoiceOverdue(invoice) ? "text-error-500 font-medium" : ""
          }
        >
          {formatDate(invoice.dueDate, DateStyle.Date)}
        </span>
      ),
    },
    {
      label: t("invoices.totals.total"),
      field: "totalAmount",
      render: (invoice) => (
        <Amount invoice={invoice} value={invoice.totalAmount} />
      ),
    },
    {
      label: t("invoices.remaining"),
      render: (invoice) => (
        <Amount invoice={invoice} value={invoice.remainingAmount} />
      ),
    },
    {
      label: t("common.fields.status"),
      render: (invoice) => <InvoiceStatusBadge status={invoice.status} />,
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={invoices}
      rowKey={(invoice) => invoice.id}
      isLoading={isLoading}
      isFetching={isFetching}
      hasError={hasError}
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      emptyMessage={emptyMessage ?? t("invoices.notFound")}
      minWidthClassName="min-w-[1000px]"
      renderMobileCard={(invoice) => <InvoiceCard invoice={invoice} />}
    />
  );
}
