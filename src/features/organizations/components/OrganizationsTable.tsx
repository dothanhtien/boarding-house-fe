import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Eye, SquarePen, Trash2 } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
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

const StatusBadge: React.FC<{ org: Organization }> = ({ org }) => {
  const t = useTranslations("common");

  return (
    <Badge size="sm" color={org.isActive ? "success" : "error"}>
      {org.isActive ? t("active") : t("inactive")}
    </Badge>
  );
};

interface OrganizationCardProps {
  org: Organization;
  onDelete?: (organization: Organization) => void;
}

const OrganizationCard: React.FC<OrganizationCardProps> = ({
  org,
  onDelete,
}) => {
  const t = useTranslations();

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
          aria-label={
            onDelete
              ? t("organizations.editItem", { name: org.name })
              : t("organizations.viewItem", { name: org.name })
          }
          className={mobileCardActionClassName("primary")}
        >
          {onDelete ? (
            <SquarePen className="h-4 w-4" aria-hidden />
          ) : (
            <Eye className="h-4 w-4" aria-hidden />
          )}
          {onDelete ? t("common.actions.edit") : t("common.actions.view")}
        </Link>
        {onDelete && (
          <button
            type="button"
            aria-label={t("organizations.deleteItem", { name: org.name })}
            onClick={() => onDelete(org)}
            className={mobileCardActionClassName("danger")}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            {t("common.actions.delete")}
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
  const t = useTranslations();
  const formatDate = useFormatDate();

  const columns: SortableColumn<Organization>[] = [
    {
      label: t("common.fields.name"),
      field: "name",
      cellClassName:
        "text-theme-sm px-5 py-4 text-start font-medium text-gray-800 sm:px-6 dark:text-white/90",
      render: (org) => org.name,
    },
    {
      label: t("common.fields.phone"),
      render: (org) => (org.phone ? org.phone : "—"),
    },
    {
      label: t("common.fields.email"),
      field: "email",
      render: (org) => (org.email ? org.email : "—"),
    },
    { label: t("common.fields.address"), render: formatAddress },
    {
      label: t("common.fields.status"),
      render: (org) => <StatusBadge org={org} />,
    },
    {
      label: t("common.fields.createdAt"),
      field: "createdAt",
      render: (org) => formatDate(org.createdAt),
    },
    {
      label: t("common.fields.actions"),
      render: (org) => (
        <div className="flex items-center gap-3">
          <Link
            href={`/organizations/${org.id}`}
            aria-label={
              onDelete ? t("organizations.edit") : t("organizations.view")
            }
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
              aria-label={t("organizations.delete")}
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
      emptyMessage={t("organizations.notFound")}
      minWidthClassName="min-w-[1000px]"
      renderMobileCard={(org) => (
        <OrganizationCard org={org} onDelete={onDelete} />
      )}
    />
  );
}
