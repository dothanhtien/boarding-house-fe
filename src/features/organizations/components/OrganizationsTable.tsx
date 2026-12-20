import React from "react";
import Link from "next/link";
import { Eye, SquarePen, Trash2 } from "lucide-react";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import Badge from "@/components/ui/badge/Badge";
import {
  MobileCardActions,
  mobileCardActionClassName,
} from "@/components/ui/table/MobileCardActions";
import type { Organization } from "@/features/organizations/types";
import { formatDate } from "@/utils/date";

interface OrganizationsTableProps {
  organizations: Organization[];
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  onDelete?: (organization: Organization) => void;
}

function formatAddress(org: Organization) {
  return (
    [org.address, org.ward, org.district, org.province]
      .filter(Boolean)
      .join(", ") || "—"
  );
}

const StatusBadge: React.FC<{ org: Organization }> = ({ org }) => (
  <Badge size="sm" color={org.isActive ? "success" : "error"}>
    {org.isActive ? "Active" : "Inactive"}
  </Badge>
);

interface OrganizationCardProps {
  org: Organization;
  onDelete?: (organization: Organization) => void;
}

const OrganizationCard: React.FC<OrganizationCardProps> = ({
  org,
  onDelete,
}) => {
  const contacts = [org.phone, org.email].filter(Boolean);

  return (
    <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-gray-800 dark:text-white/90">
            {org.name}
          </p>
          {contacts.length > 0 && (
            <p className="text-theme-xs break-all">{contacts.join(" · ")}</p>
          )}
        </div>
        <StatusBadge org={org} />
      </div>

      <p className="text-theme-xs">{formatAddress(org)}</p>

      <MobileCardActions>
        <Link
          href={`/organizations/${org.id}`}
          aria-label={`${onDelete ? "Edit" : "View"} organization ${org.name}`}
          className={mobileCardActionClassName("primary")}
        >
          {onDelete ? (
            <SquarePen className="h-4 w-4" aria-hidden />
          ) : (
            <Eye className="h-4 w-4" aria-hidden />
          )}
          {onDelete ? "Edit" : "View"}
        </Link>
        {onDelete && (
          <button
            type="button"
            aria-label={`Delete organization ${org.name}`}
            onClick={() => onDelete(org)}
            className={mobileCardActionClassName("danger")}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            Delete
          </button>
        )}
      </MobileCardActions>
    </div>
  );
};

export function OrganizationsTable({
  organizations,
  isLoading,
  isFetching = false,
  hasError = false,
  sortBy,
  sortOrder,
  onSortChange,
  onDelete,
}: OrganizationsTableProps) {
  const columns: SortableColumn<Organization>[] = [
    {
      label: "Name",
      field: "name",
      cellClassName:
        "text-theme-sm px-5 py-4 text-start font-medium text-gray-800 sm:px-6 dark:text-white/90",
      render: (org) => org.name,
    },
    { label: "Phone", render: (org) => (org.phone ? org.phone : "—") },
    {
      label: "Email",
      field: "email",
      render: (org) => (org.email ? org.email : "—"),
    },
    { label: "Address", render: formatAddress },
    {
      label: "Status",
      render: (org) => <StatusBadge org={org} />,
    },
    {
      label: "Created at",
      field: "createdAt",
      render: (org) => formatDate(org.createdAt),
    },
    {
      label: "Actions",
      render: (org) => (
        <div className="flex items-center gap-3">
          <Link
            href={`/organizations/${org.id}`}
            aria-label={onDelete ? "Edit organization" : "View organization"}
            className="text-brand-500 hover:text-brand-600 cursor-pointer"
          >
            {onDelete ? (
              <SquarePen className="h-5 w-5" aria-hidden />
            ) : (
              <Eye className="h-5 w-5" aria-hidden />
            )}
          </Link>
          {onDelete && (
            <button
              type="button"
              aria-label="Delete organization"
              onClick={() => onDelete(org)}
              className="text-error-500 hover:text-error-600 cursor-pointer"
            >
              <Trash2 className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={organizations}
      rowKey={(org) => org.id}
      isLoading={isLoading}
      isFetching={isFetching}
      hasError={hasError}
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      emptyMessage="No organizations found."
      minWidthClassName="min-w-[1000px]"
      renderMobileCard={(org) => (
        <OrganizationCard org={org} onDelete={onDelete} />
      )}
    />
  );
}
