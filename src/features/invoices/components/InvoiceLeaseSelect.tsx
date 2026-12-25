"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import type { AppTranslator } from "@/i18n/translator";
import { SearchableSelect } from "@/components/form/SearchableSelect";
import { LeaseStatus } from "@/features/leases/constants";
import { leasesApi } from "@/features/leases/api";
import { leaseKeys, useLease } from "@/features/leases/queries";
import type { GetLeasesParams, Lease } from "@/features/leases/types";

const BILLABLE_LEASE_STATUSES = [
  LeaseStatus.Active,
  LeaseStatus.Expired,
  LeaseStatus.Terminated,
];

const LEASES_PER_STATUS = 20;

export const formatLeaseOption = (lease: Lease, t: AppTranslator) =>
  lease.status === LeaseStatus.Active
    ? t("invoices.leaseOption", {
        lease: lease.leaseCode,
        room: lease.roomNumber,
      })
    : t("invoices.leaseOptionWithStatus", {
        lease: lease.leaseCode,
        room: lease.roomNumber,
        status: t(`leases.status.${lease.status}`),
      });

interface InvoiceLeaseSelectProps {
  id?: string;
  value: string;
  onChange: (leaseId: string) => void;
  error?: boolean;
}

export const InvoiceLeaseSelect: React.FC<InvoiceLeaseSelectProps> = ({
  id,
  value,
  onChange,
  error,
}) => {
  const t = useTranslations();
  const [search, setSearch] = useState("");
  const results = useQueries({
    queries: BILLABLE_LEASE_STATUSES.map((status) => {
      const params: GetLeasesParams = {
        status,
        search: search || undefined,
        pageSize: LEASES_PER_STATUS,
        sortBy: "startDate",
        sortOrder: "desc",
      };
      return {
        queryKey: leaseKeys.list(params),
        queryFn: ({ signal }: { signal: AbortSignal }) =>
          leasesApi.getLeases(params, signal),
        placeholderData: keepPreviousData,
      };
    }),
  });
  const isFetching = results.some((result) => result.isFetching);
  const { data: selectedLease } = useLease(value, { enabled: !!value });

  const options = results
    .flatMap((result) => result.data?.items ?? [])
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .map((lease) => ({ value: lease.id, label: formatLeaseOption(lease, t) }));

  return (
    <SearchableSelect
      id={id}
      options={options}
      value={value}
      valueLabel={
        selectedLease ? formatLeaseOption(selectedLease, t) : undefined
      }
      onChange={onChange}
      onSearchChange={setSearch}
      placeholder={t("invoices.selectLease")}
      searchPlaceholder={t("invoices.searchLease")}
      isLoading={isFetching}
      emptyMessage={t("invoices.noBillableLeases")}
      error={error}
    />
  );
};
