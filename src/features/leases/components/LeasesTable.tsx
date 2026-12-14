import React from "react";
import Link from "next/link";
import { SquarePen, Trash2 } from "lucide-react";
import {
  MobileCardActions,
  mobileCardActionClassName,
} from "@/components/ui/table/MobileCardActions";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import { ROUTES } from "@/config/routeDefinition";
import type { Lease } from "@/features/leases/types";
import { formatLeaseTerm, isLeaseEditable } from "@/features/leases/utils";
import { formatCurrency } from "@/utils/currency";
import { formatDate } from "@/utils/date";
import { LeaseStatusBadge } from "./LeaseStatusBadge";
import { LeaseTenantsSummary } from "./LeaseTenantsSummary";
import { PropertyLookupItem } from "@/features/properties/types";

interface LeasesTableProps {
  leases: Lease[];
  properties: PropertyLookupItem[];
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  onDelete: (lease: Lease) => void;
}

const actionClassName = "disabled:cursor-not-allowed disabled:opacity-40";
const editActionClassName = `${actionClassName} text-brand-500 hover:text-brand-600 disabled:hover:text-brand-500`;
const deleteActionClassName = `${actionClassName} text-error-500 hover:text-error-600 disabled:hover:text-error-500`;

interface LeaseCardProps {
  lease: Lease;
  propertyName?: string;
  onDelete: (lease: Lease) => void;
}

const LeaseCard: React.FC<LeaseCardProps> = ({
  lease,
  propertyName,
  onDelete,
}) => (
  <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <Link
          href={ROUTES.leaseDetail(lease.id)}
          className="text-brand-500 hover:text-brand-600 font-medium"
        >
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
      <p>
        <span className="font-medium text-gray-800 dark:text-white/90">
          {formatCurrency(lease.monthlyRent)}
        </span>
        <span className="text-theme-xs"> / month</span>
      </p>
      <p className="text-theme-xs text-right">{formatLeaseTerm(lease)}</p>
    </div>

    {isLeaseEditable(lease) && (
      <MobileCardActions>
        <Link
          href={ROUTES.editLease(lease.id)}
          aria-label={`Edit lease ${lease.leaseCode}`}
          className={mobileCardActionClassName("primary")}
        >
          <SquarePen className="h-4 w-4" aria-hidden />
          Edit
        </Link>
        <button
          type="button"
          aria-label={`Delete lease ${lease.leaseCode}`}
          onClick={() => onDelete(lease)}
          className={mobileCardActionClassName("danger")}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          Delete
        </button>
      </MobileCardActions>
    )}
  </div>
);

export function LeasesTable({
  leases,
  properties,
  isLoading,
  isFetching = false,
  hasError = false,
  sortBy,
  sortOrder,
  onSortChange,
  onDelete,
}: LeasesTableProps) {
  const getPropertyName = (lease: Lease) =>
    properties.find((p) => p.id === lease.propertyId)?.name;

  const columns: SortableColumn<Lease>[] = [
    {
      label: "Lease code",
      field: "leaseCode",
      cellClassName:
        "text-theme-sm px-5 py-4 text-start font-medium text-gray-800 sm:px-6 dark:text-white/90",
      render: (lease) => (
        <Link
          href={ROUTES.leaseDetail(lease.id)}
          className="text-brand-500 hover:text-brand-600"
        >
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
      label: "Term",
      field: "startDate",
      render: (lease) => formatLeaseTerm(lease),
    },
    {
      label: "Monthly rent",
      render: (lease) => formatCurrency(lease.monthlyRent),
    },
    {
      label: "Status",
      render: (lease) => <LeaseStatusBadge status={lease.status} />,
    },
    {
      label: "Created at",
      field: "createdAt",
      render: (lease) => formatDate(lease.createdAt),
    },
    {
      label: "Actions",
      render: (lease) => {
        const editable = isLeaseEditable(lease);
        const disabledTitle = "Only draft leases can be changed";

        return (
          <div className="flex items-center gap-3">
            {editable ? (
              <Link
                href={ROUTES.editLease(lease.id)}
                aria-label={`Edit lease ${lease.leaseCode}`}
                className={editActionClassName}
              >
                <SquarePen className="h-5 w-5" aria-hidden />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                aria-label={`Edit lease ${lease.leaseCode}`}
                title={disabledTitle}
                className={editActionClassName}
              >
                <SquarePen className="h-5 w-5" aria-hidden />
              </button>
            )}
            <button
              type="button"
              disabled={!editable}
              aria-label={`Delete lease ${lease.leaseCode}`}
              title={editable ? undefined : disabledTitle}
              onClick={() => onDelete(lease)}
              className={`${deleteActionClassName} cursor-pointer`}
            >
              <Trash2 className="h-5 w-5" aria-hidden />
            </button>
          </div>
        );
      },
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
      emptyMessage="No leases found."
      minWidthClassName="min-w-[1000px]"
      renderMobileCard={(lease) => (
        <LeaseCard
          lease={lease}
          propertyName={getPropertyName(lease)}
          onDelete={onDelete}
        />
      )}
    />
  );
}
