"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SkeletonList } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatus } from "@/features/leases/constants";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { useMyLeases } from "../queries";
import { MyLeaseCard } from "./MyLeaseCard";
import { PortalList } from "./ui/PortalList";
import { PortalErrorMessage } from "./ui/PortalErrorMessage";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";

const PAGE_SIZE = 10;

const FILTER_STATUSES: LeaseStatus[] = [
  LeaseStatus.Active,
  LeaseStatus.Expired,
  LeaseStatus.Terminated,
];

const parseMyLeaseListQuery = (
  query: URLSearchParams,
): { status: LeaseStatus | "" } => ({
  status:
    FILTER_STATUSES.find((status) => status === query.get("status")) ?? "",
});

export const MyLeasesView: React.FC = () => {
  const t = useTranslations();
  const { page, handlePageChange } = useListPageState();
  const [{ status }, updateFilters] = useUrlFilters({
    parse: parseMyLeaseListQuery,
    toHref: ROUTES.tenantPortalLeases,
  });
  const { data, isLoading, isFetching, error } = useMyLeases({
    page,
    pageSize: PAGE_SIZE,
    status: status || undefined,
  });
  useClampPage(page, isFetching ? undefined : data?.totalPages);
  const leases = data?.items ?? [];

  return (
    <div>
      <PortalPageHeader
        title={t("tenantPortal.leases.title")}
        aside={
          <div className="w-full sm:w-44">
            <Label htmlFor="myLeaseStatusFilter" className="sr-only">
              {t("tenantPortal.status")}
            </Label>
            <Select
              id="myLeaseStatusFilter"
              options={FILTER_STATUSES.map((value) => ({
                value,
                label: t(`leases.status.${value}`),
              }))}
              placeholder={t("tenantPortal.allStatuses")}
              value={status}
              onChange={(value) =>
                updateFilters({ status: value as LeaseStatus | "" })
              }
            />
          </div>
        }
      />

      {isLoading && <SkeletonList rows={4} variant="cards" />}
      {error && <PortalErrorMessage error={error} />}
      {data && leases.length === 0 && (
        <PortalMessage>
          {status
            ? t("tenantPortal.leases.emptyFiltered")
            : t("tenantPortal.leases.empty")}
        </PortalMessage>
      )}

      {leases.length > 0 && (
        <PortalList>
          {leases.map((lease) => (
            <MyLeaseCard key={lease.id} lease={lease} />
          ))}
        </PortalList>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={(nextPage) =>
              handlePageChange(nextPage, data.totalPages)
            }
          />
        </div>
      )}
    </div>
  );
};
