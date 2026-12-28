import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import Badge from "@/components/ui/badge/Badge";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import { ROUTES } from "@/config/routeDefinition";
import { TenantStayStatus } from "@/features/tenants/constants";
import type { TenantListItem, TenantStay } from "@/features/tenants/types";
import { isNeverMovedIn } from "@/features/tenants/utils";
import { useFormatDate } from "@/hooks/useFormatDate";
import { DateStyle } from "@/utils/date";
import { TenantStayStatusBadge } from "./TenantStayStatusBadge";

const cellClassName =
  "text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400";
const linkClassName = "text-brand-500 hover:text-brand-600 font-medium";

interface TenantProps {
  tenant: TenantListItem;
}

const TenantName: React.FC<TenantProps> = ({ tenant }) => {
  const t = useTranslations("tenants");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={ROUTES.tenantDetail(tenant.id)}
        className={`${linkClassName} min-w-0 [overflow-wrap:anywhere]`}
      >
        {tenant.fullName}
      </Link>
      {!tenant.isActive && (
        <Badge size="sm" color="error">
          {t("locked")}
        </Badge>
      )}
    </div>
  );
};

const TenantContact: React.FC<TenantProps> = ({ tenant }) => (
  <div>
    {tenant.phone && (
      <p>
        <a href={`tel:${tenant.phone}`} className="hover:underline">
          {tenant.phone}
        </a>
      </p>
    )}
    {tenant.email && <p className="text-theme-xs break-all">{tenant.email}</p>}
  </div>
);

interface StayDatesProps {
  stay: TenantStay;
  status: TenantStayStatus;
}

const StayDates: React.FC<StayDatesProps> = ({ stay, status }) => {
  const t = useTranslations("tenants");
  const formatDate = useFormatDate();
  const joined = formatDate(stay.joinedDate, DateStyle.Date);

  if (status !== TenantStayStatus.Past || !stay.leftDate) return <>{joined}</>;
  if (isNeverMovedIn(stay)) return <>{t("neverMovedIn")}</>;

  return (
    <>
      {joined} – {formatDate(stay.leftDate, DateStyle.Date)}
    </>
  );
};

interface TenantStaysProps extends TenantProps {
  showDates: boolean;
}

const TenantStays: React.FC<TenantStaysProps> = ({ tenant, showDates }) => {
  const t = useTranslations();

  return (
    <ul className="space-y-2">
      {tenant.stays.map((stay) => (
        <li key={stay.leaseTenantId}>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-gray-800 dark:text-white/90">
              {t("common.roomNumber", { number: stay.roomNumber })}
            </span>
            {stay.isRepresentative && (
              <Badge size="sm" color="light">
                {t("leases.representative")}
              </Badge>
            )}
          </div>
          <p className="text-theme-xs [overflow-wrap:anywhere]">
            {stay.propertyName} ·{" "}
            <Link
              href={ROUTES.leaseDetail(stay.leaseId)}
              className={linkClassName}
            >
              {stay.leaseCode}
            </Link>
          </p>
          {showDates && (
            <p className="text-theme-xs">
              {tenant.status !== TenantStayStatus.Past &&
                `${t("tenants.joinedDate")}: `}
              <StayDates stay={stay} status={tenant.status} />
            </p>
          )}
        </li>
      ))}
    </ul>
  );
};

const TenantCard: React.FC<TenantProps> = ({ tenant }) => (
  <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <TenantName tenant={tenant} />
      </div>
      <div className="shrink-0">
        <TenantStayStatusBadge status={tenant.status} />
      </div>
    </div>
    <TenantContact tenant={tenant} />
    <TenantStays tenant={tenant} showDates />
  </div>
);

interface TenantsTableProps {
  tenants: TenantListItem[];
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  emptyMessage: string;
}

export const TenantsTable: React.FC<TenantsTableProps> = ({
  tenants,
  ...tableProps
}) => {
  const t = useTranslations();

  const columns: SortableColumn<TenantListItem>[] = [
    {
      label: t("tenants.tenant"),
      field: "fullName",
      cellClassName: `${cellClassName} min-w-48`,
      render: (tenant) => <TenantName tenant={tenant} />,
    },
    {
      label: t("tenants.contact"),
      cellClassName: `${cellClassName} min-w-48`,
      render: (tenant) => <TenantContact tenant={tenant} />,
    },
    {
      label: t("common.fields.room"),
      cellClassName: `${cellClassName} min-w-60`,
      render: (tenant) => (
        <TenantStays tenant={tenant} showDates={tenant.stays.length > 1} />
      ),
    },
    {
      label: t("tenants.joinedDate"),
      render: ({ stays, status }) => {
        // Newest first: with several rooms, show when the first one started
        const firstStay = stays.at(-1);
        return firstStay && <StayDates stay={firstStay} status={status} />;
      },
    },
    {
      label: t("tenants.stayStatusLabel"),
      cellClassName: `${cellClassName} whitespace-nowrap`,
      render: (tenant) => <TenantStayStatusBadge status={tenant.status} />,
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={tenants}
      rowKey={(tenant) => tenant.id}
      renderMobileCard={(tenant) => <TenantCard tenant={tenant} />}
      {...tableProps}
    />
  );
};
