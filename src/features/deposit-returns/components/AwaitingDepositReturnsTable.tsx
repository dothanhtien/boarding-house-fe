import React from "react";
import Link from "next/link";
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
import { DateFormat, formatDate } from "@/utils/date";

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

const formatEndedOn = (lease: Lease) =>
  formatDate(getLeaseEndedOn(lease), DateFormat.Date);

interface AwaitingLeaseCardProps {
  lease: Lease;
  propertyName?: string;
}

const AwaitingLeaseCard: React.FC<AwaitingLeaseCardProps> = ({
  lease,
  propertyName,
}) => (
  <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <Link href={ROUTES.leaseDetail(lease.id)} className={linkClassName}>
          {lease.leaseCode}
        </Link>
        <p className="text-theme-xs truncate">
          Room {lease.roomNumber}
          {propertyName && ` · ${propertyName}`}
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
        <p className="text-theme-xs">Agreed deposit</p>
      </div>
      <div className="text-right">
        <p>{formatEndedOn(lease)}</p>
        <p className="text-theme-xs">Ended</p>
      </div>
    </div>
  </div>
);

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
  const getPropertyName = (lease: Lease) =>
    properties.find((property) => property.id === lease.propertyId)?.name;

  const columns: SortableColumn<Lease>[] = [
    {
      label: "Lease",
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
      label: "Room",
      render: (lease) => {
        const propertyName = getPropertyName(lease);

        return (
          <div>
            <p className="text-gray-800 dark:text-white/90">
              Room {lease.roomNumber}
            </p>
            {propertyName && <p className="text-theme-xs">{propertyName}</p>}
          </div>
        );
      },
    },
    {
      label: "Tenants",
      render: (lease) => <LeaseTenantsSummary tenants={lease.tenants} />,
    },
    {
      label: "Status",
      render: (lease) => <LeaseStatusBadge status={lease.status} />,
    },
    {
      label: "Ended on",
      render: formatEndedOn,
    },
    {
      label: "Agreed deposit",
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
