"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import {
  DEPOSIT_RETURN_STATUS_OPTIONS,
  DepositReturnStatus,
} from "@/features/deposit-returns/constants";
import { useDepositReturns } from "@/features/deposit-returns/queries";
import {
  ALL_STATUSES,
  parseDepositReturnListQuery,
} from "@/features/deposit-returns/utils";
import { usePropertyLookup } from "@/features/properties/queries";
import { useListPageState } from "@/hooks/useListPageState";
import { useSearchParamsChange } from "@/hooks/useSearchParamsChange";
import { DepositReturnsTable } from "./DepositReturnsTable";

const PAGE_SIZE = 20;

const STATUS_FILTER_OPTIONS = [
  ...DEPOSIT_RETURN_STATUS_OPTIONS,
  { value: ALL_STATUSES, label: "All statuses" },
];

export const DepositReturnsList: React.FC = () => {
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
  const searchParams = useSearchParamsChange(() => resetPage());
  const { propertyId, status } = parseDepositReturnListQuery(searchParams);

  const updateFilters = (next: { propertyId?: string; status?: string }) => {
    const nextStatus = next.status ?? (status || ALL_STATUSES);
    router.replace(
      ROUTES.depositReturns({
        propertyId: next.propertyId ?? propertyId,
        status:
          nextStatus === DepositReturnStatus.Pending ? undefined : nextStatus,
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
  const depositReturns = data?.items ?? [];
  const hasFilters = !!(propertyId || status || search);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
        <SearchInput
          className="w-full lg:max-w-xs"
          placeholder="Search by lease code or room number"
          onSearchChange={setSearch}
        />
        <Label htmlFor="depositReturnPropertyFilter" className="sr-only">
          Property
        </Label>
        <Select
          id="depositReturnPropertyFilter"
          className="lg:w-52"
          options={properties.map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          placeholder="All properties"
          value={propertyId}
          onChange={(value) => updateFilters({ propertyId: value })}
        />
        <Label htmlFor="depositReturnStatusFilter" className="sr-only">
          Status
        </Label>
        <Select
          id="depositReturnStatusFilter"
          className="lg:w-40"
          options={STATUS_FILTER_OPTIONS}
          value={status || ALL_STATUSES}
          onChange={(value) => updateFilters({ status: value })}
        />
      </div>

      {error && <p className="text-error-500 text-sm">{error.message}</p>}

      <DepositReturnsTable
        depositReturns={depositReturns}
        isLoading={isLoading}
        isFetching={isFetching}
        hasError={!!error}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        emptyMessage={
          hasFilters
            ? "No deposit returns match these filters."
            : "No deposit returns yet."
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
