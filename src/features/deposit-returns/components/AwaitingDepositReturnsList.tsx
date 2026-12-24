"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { DepositReturnsTab } from "@/features/deposit-returns/constants";
import { parseDepositReturnListQuery } from "@/features/deposit-returns/utils";
import { useLeases } from "@/features/leases/queries";
import { usePropertyLookup } from "@/features/properties/queries";
import { useListPageState } from "@/hooks/useListPageState";
import { useSearchParamsChange } from "@/hooks/useSearchParamsChange";
import { AwaitingDepositReturnsTable } from "./AwaitingDepositReturnsTable";

const PAGE_SIZE = 20;

export const AwaitingDepositReturnsList: React.FC = () => {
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
  const { propertyId } = parseDepositReturnListQuery(searchParams);

  const handlePropertyChange = (value: string) =>
    router.replace(
      ROUTES.depositReturns({
        view: DepositReturnsTab.Awaiting,
        propertyId: value,
      }),
      { scroll: false },
    );

  const { data: properties = [] } = usePropertyLookup();
  const { data, isLoading, isFetching, error } = useLeases({
    awaitingDepositReturn: true,
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    propertyId: propertyId || undefined,
    sortBy,
    sortOrder,
  });
  const leases = data?.items ?? [];
  const hasFilters = !!(propertyId || search);

  return (
    <div className="space-y-5">
      <p className="text-theme-sm text-gray-500 dark:text-gray-400">
        Ended leases with no deposit return yet. Open a lease to start its
        return.
      </p>

      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
        <SearchInput
          className="w-full lg:max-w-xs"
          placeholder="Search by lease code"
          onSearchChange={setSearch}
        />
        <Label
          htmlFor="awaitingDepositReturnPropertyFilter"
          className="sr-only"
        >
          Property
        </Label>
        <Select
          id="awaitingDepositReturnPropertyFilter"
          className="lg:w-52"
          options={properties.map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          placeholder="All properties"
          value={propertyId}
          onChange={handlePropertyChange}
        />
      </div>

      {error && <p className="text-error-500 text-sm">{error.message}</p>}

      <AwaitingDepositReturnsTable
        leases={leases}
        properties={properties}
        isLoading={isLoading}
        isFetching={isFetching}
        hasError={!!error}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        emptyMessage={
          hasFilters
            ? "No leases match these filters."
            : "No leases are waiting for a deposit return."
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
