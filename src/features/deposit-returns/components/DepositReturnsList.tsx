"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { DepositReturnStatus } from "@/features/deposit-returns/constants";
import { useDepositReturns } from "@/features/deposit-returns/queries";
import {
  ALL_STATUSES,
  isDepositReturnStatus,
  parseDepositReturnListQuery,
} from "@/features/deposit-returns/utils";
import { usePropertyLookup } from "@/features/properties/queries";
import { useListPageState } from "@/hooks/useListPageState";
import { useSearchParamsChange } from "@/hooks/useSearchParamsChange";
import { DepositReturnsTable } from "./DepositReturnsTable";

const PAGE_SIZE = 20;

export const DepositReturnsList: React.FC = () => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const {
    page,
    search,
    sortBy,
    sortOrder,
    setSearch,
    handleSortChange,
    handlePageChange,
    resetPage,
  } = useListPageState();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState(() =>
    parseDepositReturnListQuery(searchParams),
  );
  const { propertyId, status } = filters;

  useSearchParamsChange((query) => {
    const next = parseDepositReturnListQuery(query);
    if (next.propertyId === propertyId && next.status === status) return;
    setFilters(next);
    resetPage();
  });

  const updateFilters = (
    changes: Partial<Pick<typeof filters, "propertyId" | "status">>,
  ) => {
    const next = { ...filters, ...changes };
    setFilters(next);
    resetPage();
    router.replace(
      ROUTES.depositReturns({
        propertyId: next.propertyId,
        status:
          next.status === DepositReturnStatus.Pending
            ? undefined
            : next.status || ALL_STATUSES,
      }),
      { scroll: false },
    );
  };

  const { data: properties = [] } = usePropertyLookup();
  const { data, isLoading, isFetching, error } = useDepositReturns({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    propertyId: propertyId || undefined,
    status: status || undefined,
    sortBy,
    sortOrder,
  });
  const statusFilterOptions = [
    ...Object.values(DepositReturnStatus).map((value) => ({
      value,
      label: t(`depositReturns.status.${value}`),
    })),
    { value: ALL_STATUSES, label: t("common.allStatuses") },
  ];
  const depositReturns = data?.items ?? [];
  const hasFilters = !!(propertyId || status || search);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
        <SearchInput
          className="w-full lg:max-w-xs"
          placeholder={t("depositReturns.searchPlaceholder")}
          onSearchChange={setSearch}
        />
        <Label htmlFor="depositReturnPropertyFilter" className="sr-only">
          {t("common.fields.property")}
        </Label>
        <Select
          id="depositReturnPropertyFilter"
          className="lg:w-52"
          options={properties.map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          placeholder={t("common.allProperties")}
          value={propertyId}
          onChange={(value) => updateFilters({ propertyId: value })}
        />
        <Label htmlFor="depositReturnStatusFilter" className="sr-only">
          {t("common.fields.status")}
        </Label>
        <Select
          id="depositReturnStatusFilter"
          className="lg:w-40"
          options={statusFilterOptions}
          value={status || ALL_STATUSES}
          onChange={(value) =>
            updateFilters({
              status: isDepositReturnStatus(value)
                ? value
                : value === ALL_STATUSES
                  ? ""
                  : DepositReturnStatus.Pending,
            })
          }
        />
      </div>

      {error && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      <DepositReturnsTable
        depositReturns={depositReturns}
        isLoading={isLoading}
        isFetching={isFetching}
        hasError={!!error}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        emptyMessage={
          hasFilters ? t("depositReturns.noMatch") : t("depositReturns.none")
        }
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
  );
};
