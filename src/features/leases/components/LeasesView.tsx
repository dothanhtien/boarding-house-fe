"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import Button from "@/components/ui/button/Button";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatus } from "@/features/leases/constants";
import { useLeases } from "@/features/leases/queries";
import type { Lease } from "@/features/leases/types";
import { parseLeaseListQuery } from "@/features/leases/utils";
import { usePropertyLookup } from "@/features/properties/queries";
import { useListPageState } from "@/hooks/useListPageState";
import { useSearchParamsChange } from "@/hooks/useSearchParamsChange";
import { PlusIcon } from "@/icons";
import { DeleteLeaseDialog } from "./DeleteLeaseDialog";
import { LeasesTable } from "./LeasesTable";

const PAGE_SIZE = 20;

export const LeasesView = () => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const {
    page,
    search,
    sortBy,
    sortOrder,
    setSearch,
    handleSortChange,
    handlePageChange,
    handleItemDeleted,
    resetPage,
  } = useListPageState();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [initialFilters] = useState(() => parseLeaseListQuery(searchParams));
  const [status, setStatus] = useState<LeaseStatus | "">(initialFilters.status);
  const [propertyId, setPropertyId] = useState(initialFilters.propertyId);

  useSearchParamsChange((query) => {
    const filters = parseLeaseListQuery(query);
    setStatus(filters.status);
    setPropertyId(filters.propertyId);
    resetPage();
  });
  const [deletingLease, setDeletingLease] = useState<Lease | null>(null);

  const { data: properties = [] } = usePropertyLookup();
  const { data, isLoading, isFetching, error } = useLeases({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    status: status || undefined,
    propertyId: propertyId || undefined,
    sortBy,
    sortOrder,
  });

  return (
    <div>
      <PageTitle title={t("leases.title")} />

      <div className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchInput
              placeholder={t("leases.searchPlaceholder")}
              onSearchChange={setSearch}
            />
            <Select
              id="propertyFilter"
              className="sm:w-52"
              options={properties.map((property) => ({
                value: property.id,
                label: property.name,
              }))}
              placeholder={t("common.allProperties")}
              value={propertyId}
              onChange={(value) => {
                setPropertyId(value);
                resetPage();
              }}
            />
            <Select
              id="statusFilter"
              className="sm:w-40"
              options={Object.values(LeaseStatus).map((value) => ({
                value,
                label: t(`leases.status.${value}`),
              }))}
              placeholder={t("common.allStatuses")}
              value={status}
              onChange={(value) => {
                setStatus(value as LeaseStatus | "");
                resetPage();
              }}
            />
          </div>

          <Button
            size="sm"
            startIcon={<PlusIcon />}
            onClick={() => router.push(ROUTES.createLease())}
          >
            {t("leases.newLease")}
          </Button>
        </div>

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <LeasesTable
          leases={data?.items ?? []}
          properties={properties}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          onDelete={setDeletingLease}
        />

        {data && data.totalPages > 1 && (
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={(nextPage) =>
              handlePageChange(nextPage, data.totalPages)
            }
          />
        )}
      </div>

      {deletingLease && (
        <DeleteLeaseDialog
          lease={deletingLease}
          onClose={() => setDeletingLease(null)}
          onDeleted={() => handleItemDeleted(data?.items.length ?? 0)}
        />
      )}
    </div>
  );
};
