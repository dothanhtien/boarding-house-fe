import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useFormatDate } from "@/hooks/useFormatDate";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import { ROUTES } from "@/config/routeDefinition";
import { DepositReturnStatus } from "@/features/deposit-returns/constants";
import type { DepositReturn } from "@/features/deposit-returns/types";
import { getAmountToReturn } from "@/features/deposit-returns/utils";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import { DepositReturnStatusBadge } from "./DepositReturnStatusBadge";

interface DepositReturnsTableProps {
  depositReturns: DepositReturn[];
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  emptyMessage: string;
}

const linkClassName = "text-brand-500 hover:text-brand-600 font-medium";

const AmountToReturn: React.FC<{ depositReturn: DepositReturn }> = ({
  depositReturn,
}) => (
  <span
    className={`tabular-nums ${
      depositReturn.status === DepositReturnStatus.Cancelled
        ? "text-gray-400 line-through"
        : "font-medium text-gray-800 dark:text-white/90"
    }`}
  >
    {formatCurrency(getAmountToReturn(depositReturn))}
  </span>
);

const formatDeduction = (depositReturn: DepositReturn) =>
  depositReturn.deductionAmount > 0
    ? `-${formatCurrency(depositReturn.deductionAmount)}`
    : "—";

const DepositReturnCard: React.FC<{ depositReturn: DepositReturn }> = ({
  depositReturn,
}) => {
  const t = useTranslations("depositReturns");
  const formatDate = useFormatDate();

  return (
    <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={ROUTES.leaseDetail(depositReturn.leaseId)}
            className={linkClassName}
          >
            {depositReturn.leaseCode}
          </Link>
          <p className="text-theme-xs truncate">
            {t("roomAtProperty", {
              room: depositReturn.roomNumber,
              property: depositReturn.propertyName,
            })}
          </p>
        </div>
        <DepositReturnStatusBadge status={depositReturn.status} />
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p>
            <AmountToReturn depositReturn={depositReturn} />
          </p>
          <p className="text-theme-xs">
            {depositReturn.deductionAmount > 0
              ? t("amountCollectedDeducted", {
                  amount: formatCurrency(depositReturn.depositOriginal),
                  deduction: formatDeduction(depositReturn),
                })
              : t("amountCollected", {
                  amount: formatCurrency(depositReturn.depositOriginal),
                })}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p>
            {depositReturn.returnedAt
              ? formatDate(depositReturn.returnedAt, DateStyle.Date)
              : formatDate(depositReturn.createdAt, DateStyle.Date)}
          </p>
          <p className="text-theme-xs">
            {depositReturn.returnedAt ? t("returned") : t("created")}
          </p>
        </div>
      </div>
    </div>
  );
};

export const DepositReturnsTable: React.FC<DepositReturnsTableProps> = ({
  depositReturns,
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

  const columns: SortableColumn<DepositReturn>[] = [
    {
      label: t("common.fields.lease"),
      cellClassName:
        "text-theme-sm px-5 py-4 text-start font-medium text-gray-800 sm:px-6 dark:text-white/90",
      render: (depositReturn) => (
        <Link
          href={ROUTES.leaseDetail(depositReturn.leaseId)}
          className={linkClassName}
        >
          {depositReturn.leaseCode}
        </Link>
      ),
    },
    {
      label: t("common.fields.room"),
      render: (depositReturn) => (
        <div>
          <p className="text-gray-800 dark:text-white/90">
            {t("common.roomNumber", { number: depositReturn.roomNumber })}
          </p>
          <p className="text-theme-xs">{depositReturn.propertyName}</p>
        </div>
      ),
    },
    {
      label: t("common.fields.status"),
      render: (depositReturn) => (
        <DepositReturnStatusBadge status={depositReturn.status} />
      ),
    },
    {
      label: t("depositReturns.collected"),
      field: "depositOriginal",
      render: (depositReturn) => (
        <span className="tabular-nums">
          {formatCurrency(depositReturn.depositOriginal)}
        </span>
      ),
    },
    {
      label: t("depositReturns.deduction"),
      render: (depositReturn) => (
        <div className="max-w-[220px]">
          <p className="tabular-nums">{formatDeduction(depositReturn)}</p>
          {depositReturn.deductionReason && (
            <p className="text-theme-xs truncate">
              {depositReturn.deductionReason}
            </p>
          )}
        </div>
      ),
    },
    {
      label: t("depositReturns.toReturnOrReturned"),
      render: (depositReturn) => (
        <AmountToReturn depositReturn={depositReturn} />
      ),
    },
    {
      label: t("depositReturns.returnedAt"),
      field: "returnedAt",
      render: (depositReturn) =>
        formatDate(depositReturn.returnedAt, DateStyle.Date),
    },
    {
      label: t("common.fields.createdAt"),
      field: "createdAt",
      render: (depositReturn) =>
        formatDate(depositReturn.createdAt, DateStyle.Date),
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={depositReturns}
      rowKey={(depositReturn) => depositReturn.id}
      isLoading={isLoading}
      isFetching={isFetching}
      hasError={hasError}
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      emptyMessage={emptyMessage}
      minWidthClassName="min-w-[1100px]"
      renderMobileCard={(depositReturn) => (
        <DepositReturnCard depositReturn={depositReturn} />
      )}
    />
  );
};
