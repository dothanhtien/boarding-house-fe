"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { DepositReturnsTab } from "@/features/deposit-returns/constants";
import { parseDepositReturnListQuery } from "@/features/deposit-returns/utils";
import { useLeases } from "@/features/leases/queries";
import { usePropertyFilter } from "@/features/properties/usePropertyFilter";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { AwaitingDepositReturnsTable } from "./AwaitingDepositReturnsTable";

const PAGE_SIZE = 20;

export const AwaitingDepositReturnsList: React.FC = () => {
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
  } = useListPageState();
  const [{ propertyId: urlPropertyId }, updateFilters] = useUrlFilters({
    parse: parseDepositReturnListQuery,
    toHref: (filters) =>
      ROUTES.depositReturns({
        view: DepositReturnsTab.Awaiting,
        propertyId: filters.propertyId,
      }),
  });

  const { properties, propertyId } = usePropertyFilter(urlPropertyId);
  const { data, isLoading, isFetching, error } = useLeases({
    awaitingDepositReturn: true,
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    propertyId: propertyId || undefined,
    sortBy,
    sortOrder,
  });
  useClampPage(page, isFetching ? undefined : data?.totalPages);
  const leases = data?.items ?? [];
  const hasFilters = !!(propertyId || search);

  return (
    <div className="space-y-5">
      <p className="text-theme-sm text-gray-500 dark:text-gray-400">
        {t("depositReturns.awaiting.hint")}
      </p>

      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
        <SearchInput
          className="w-full lg:max-w-xs"
          placeholder={t("depositReturns.awaiting.searchPlaceholder")}
          value={search}
          onSearchChange={setSearch}
        />
        <Label
          htmlFor="awaitingDepositReturnPropertyFilter"
          className="sr-only"
        >
          {t("common.fields.property")}
        </Label>
        <Select
          id="awaitingDepositReturnPropertyFilter"
          className="lg:w-52"
          options={properties.map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          placeholder={t("common.allProperties")}
          value={propertyId}
          onChange={(value) => updateFilters({ propertyId: value })}
        />
      </div>

      {error && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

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
            ? t("depositReturns.awaiting.noMatch")
            : t("depositReturns.awaiting.none")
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
