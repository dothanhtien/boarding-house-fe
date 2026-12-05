import React from "react";
import Link from "next/link";
import { SquarePen, Trash2 } from "lucide-react";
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
        const foundProperty = properties.find((p) => p.id === lease.propertyId);

        return (
          <div>
            <p className="text-gray-800 dark:text-white/90">
              Room {lease.roomNumber}
            </p>
            {foundProperty && (
              <p className="text-theme-xs">{foundProperty.name}</p>
            )}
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
    />
  );
}
