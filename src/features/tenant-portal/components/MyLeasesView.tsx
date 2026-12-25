"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SkeletonList } from "@/components/ui/skeleton";
import { LeaseStatus } from "@/features/leases/constants";
import { useMyLeases } from "../queries";
import { MyLeaseCard } from "./MyLeaseCard";
import { PortalList } from "./ui/PortalList";
import { PortalErrorMessage } from "./ui/PortalErrorMessage";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";

const PAGE_SIZE = 10;

const FILTER_STATUSES = [
  LeaseStatus.Active,
  LeaseStatus.Expired,
  LeaseStatus.Terminated,
];

export const MyLeasesView: React.FC = () => {
  const t = useTranslations();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<LeaseStatus | "">("");
  const { data, isLoading, error } = useMyLeases({
    page,
    pageSize: PAGE_SIZE,
    status: status || undefined,
  });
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
              onChange={(value) => {
                setStatus(value as LeaseStatus | "");
                setPage(1);
              }}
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
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};
