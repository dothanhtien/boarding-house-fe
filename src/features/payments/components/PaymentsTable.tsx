import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useFormatDate } from "@/hooks/useFormatDate";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import { ROUTES } from "@/config/routeDefinition";
import { PaymentStatus } from "@/features/payments/constants";
import type { Payment } from "@/features/payments/types";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import { PaymentMethodIcon } from "./PaymentMethodIcon";
import { PaymentStatusBadge } from "./PaymentStatusBadge";

interface PaymentsTableProps {
  payments: Payment[];
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  emptyMessage: string;
}

const PaymentAmount: React.FC<{ payment: Payment }> = ({ payment }) => (
  <span
    className={`tabular-nums ${
      payment.status === PaymentStatus.Voided
        ? "text-gray-400 line-through"
        : "font-medium text-gray-800 dark:text-white/90"
    }`}
  >
    {formatCurrency(payment.amount)}
  </span>
);

const PaymentCard: React.FC<{ payment: Payment }> = ({ payment }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  return (
    <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={ROUTES.invoiceDetail(payment.invoiceId)}
            className="text-brand-500 hover:text-brand-600 font-medium"
          >
            {payment.invoiceNumber}
          </Link>
          <p className="text-theme-xs truncate">
            {t("invoices.roomAt", {
              room: payment.roomNumber,
              property: payment.propertyName,
            })}
          </p>
        </div>
        <PaymentStatusBadge status={payment.status} />
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p>
            <PaymentAmount payment={payment} />
          </p>
          <p className="text-theme-xs inline-flex items-center gap-1.5">
            <PaymentMethodIcon method={payment.method} size="sm" />
            {t(`payments.method.${payment.method}`)}
          </p>
          {payment.transactionReference && (
            <p className="text-theme-xs truncate">
              {t("payments.referenceValue", {
                reference: payment.transactionReference,
              })}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p>{formatDate(payment.paymentDate, DateStyle.Date)}</p>
          {payment.payerName && (
            <p className="text-theme-xs">{payment.payerName}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export const PaymentsTable: React.FC<PaymentsTableProps> = ({
  payments,
  isLoading,
  isFetching = false,
  hasError = false,
  sortBy,
  sortOrder,
  onSortChange,
  emptyMessage,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  const columns: SortableColumn<Payment>[] = [
    {
      label: t("payments.receivedOn"),
      field: "paymentDate",
      render: (payment) => formatDate(payment.paymentDate, DateStyle.Date),
    },
    {
      label: t("invoices.invoiceNumber"),
      cellClassName:
        "text-theme-sm px-5 py-4 text-start font-medium text-gray-800 sm:px-6 dark:text-white/90",
      render: (payment) => (
        <Link
          href={ROUTES.invoiceDetail(payment.invoiceId)}
          className="text-brand-500 hover:text-brand-600"
        >
          {payment.invoiceNumber}
        </Link>
      ),
    },
    {
      label: t("common.fields.room"),
      render: (payment) => (
        <div>
          <p className="text-gray-800 dark:text-white/90">
            {t("common.roomNumber", { number: payment.roomNumber })}
          </p>
          <p className="text-theme-xs">{payment.propertyName}</p>
        </div>
      ),
    },
    {
      label: t("payments.payer"),
      render: (payment) => payment.payerName ?? "—",
    },
    {
      label: t("payments.methodLabel"),
      render: (payment) => (
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <PaymentMethodIcon method={payment.method} size="sm" />
          {t(`payments.method.${payment.method}`)}
        </span>
      ),
    },
    {
      label: t("payments.reference"),
      render: (payment) => payment.transactionReference ?? "—",
    },
    {
      label: t("payments.amount"),
      field: "amount",
      render: (payment) => <PaymentAmount payment={payment} />,
    },
    {
      label: t("common.fields.status"),
      render: (payment) => <PaymentStatusBadge status={payment.status} />,
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={payments}
      rowKey={(payment) => payment.id}
      isLoading={isLoading}
      isFetching={isFetching}
      hasError={hasError}
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      emptyMessage={emptyMessage}
      minWidthClassName="min-w-[1100px]"
      renderMobileCard={(payment) => <PaymentCard payment={payment} />}
    />
  );
};
