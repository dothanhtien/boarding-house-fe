import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useFormatDate } from "@/hooks/useFormatDate";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import { ROUTES } from "@/config/routeDefinition";
import { getLeaseEndedOn } from "@/features/deposit-returns/utils";
import { LeaseStatusBadge } from "@/features/leases/components/LeaseStatusBadge";
import { LeaseTenantsSummary } from "@/features/leases/components/LeaseTenantsSummary";
import type { Lease } from "@/features/leases/types";
import type { PropertyLookupItem } from "@/features/properties/types";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";

interface AwaitingDepositReturnsTableProps {
  leases: Lease[];
  properties: PropertyLookupItem[];
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  emptyMessage: string;
}

const linkClassName = "text-brand-500 hover:text-brand-600 font-medium";

interface AwaitingLeaseCardProps {
  lease: Lease;
  propertyName?: string;
}

const AwaitingLeaseCard: React.FC<AwaitingLeaseCardProps> = ({
  lease,
  propertyName,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  return (
    <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={ROUTES.leaseDetail(lease.id)} className={linkClassName}>
            {lease.leaseCode}
          </Link>
          <p className="text-theme-xs truncate">
            {propertyName
              ? t("depositReturns.roomAtProperty", {
                  room: lease.roomNumber,
                  property: propertyName,
                })
              : t("common.roomNumber", { number: lease.roomNumber })}
          </p>
        </div>
        <LeaseStatusBadge status={lease.status} />
      </div>

      <div className="text-gray-800 dark:text-white/90">
        <LeaseTenantsSummary tenants={lease.tenants} />
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-medium text-gray-800 tabular-nums dark:text-white/90">
            {formatCurrency(lease.depositAmount)}
          </p>
          <p className="text-theme-xs">{t("depositReturns.agreedDeposit")}</p>
        </div>
        <div className="text-right">
          <p>{formatDate(getLeaseEndedOn(lease), DateStyle.Date)}</p>
          <p className="text-theme-xs">{t("depositReturns.awaiting.ended")}</p>
        </div>
      </div>
    </div>
  );
};

export const AwaitingDepositReturnsTable: React.FC<
  AwaitingDepositReturnsTableProps
> = ({
  leases,
  properties,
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

  const getPropertyName = (lease: Lease) =>
    properties.find((property) => property.id === lease.propertyId)?.name;

  const columns: SortableColumn<Lease>[] = [
    {
      label: t("common.fields.lease"),
      field: "leaseCode",
      cellClassName:
        "text-theme-sm px-5 py-4 text-start font-medium text-gray-800 sm:px-6 dark:text-white/90",
      render: (lease) => (
        <Link href={ROUTES.leaseDetail(lease.id)} className={linkClassName}>
          {lease.leaseCode}
        </Link>
      ),
    },
    {
      label: t("common.fields.room"),
      render: (lease) => {
        const propertyName = getPropertyName(lease);

        return (
          <div>
            <p className="text-gray-800 dark:text-white/90">
              {t("common.roomNumber", { number: lease.roomNumber })}
            </p>
            {propertyName && <p className="text-theme-xs">{propertyName}</p>}
          </div>
        );
      },
    },
    {
      label: t("depositReturns.awaiting.tenants"),
      render: (lease) => <LeaseTenantsSummary tenants={lease.tenants} />,
    },
    {
      label: t("common.fields.status"),
      render: (lease) => <LeaseStatusBadge status={lease.status} />,
    },
    {
      label: t("depositReturns.awaiting.endedOn"),
      render: (lease) => formatDate(getLeaseEndedOn(lease), DateStyle.Date),
    },
    {
      label: t("depositReturns.agreedDeposit"),
      render: (lease) => (
        <span className="tabular-nums">
          {formatCurrency(lease.depositAmount)}
        </span>
      ),
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={leases}
      rowKey={(lease) => lease.id}
      isLoading={isLoading}
      isFetching={isFetching}
      hasError={hasError}
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      emptyMessage={emptyMessage}
      minWidthClassName="min-w-[900px]"
      renderMobileCard={(lease) => (
        <AwaitingLeaseCard
          lease={lease}
          propertyName={getPropertyName(lease)}
        />
      )}
    />
  );
};
