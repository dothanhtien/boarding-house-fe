"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { PageTitle } from "@/components/common/PageTitle";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import Button from "@/components/ui/button/Button";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { HttpStatus } from "@/enums/httpStatus";
import { usePropertyFilter } from "@/features/properties/usePropertyFilter";
import {
  ANY_STAY_STATUS,
  TenantStayStatus,
} from "@/features/tenants/constants";
import { useTenants } from "@/features/tenants/queries";
import {
  isTenantStayStatus,
  parseTenantListQuery,
} from "@/features/tenants/utils";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { TenantsTable } from "./TenantsTable";

const PAGE_SIZE = 20;

export const TenantsView: React.FC = () => {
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
  } = useListPageState({ sortBy: "fullName", sortOrder: "asc" });
  const [{ propertyId: urlPropertyId, status }, updateFilters] = useUrlFilters({
    parse: parseTenantListQuery,
    toHref: (filters) =>
      ROUTES.tenants({
        propertyId: filters.propertyId,
        status:
          filters.status === TenantStayStatus.Current
            ? undefined
            : (filters.status ?? ANY_STAY_STATUS),
      }),
  });

  const { properties, propertyId } = usePropertyFilter(urlPropertyId);
  const {
    data: loadedData,
    isLoading,
    isFetching,
    error,
  } = useTenants({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    propertyId: propertyId || undefined,
    status,
    sortBy,
    sortOrder,
  });

  // A failed refetch keeps the rows loaded before it: hide them once access is refused
  const data = error?.status === HttpStatus.Forbidden ? undefined : loadedData;
  useClampPage(page, isFetching ? undefined : data?.totalPages);
  const isEmpty = !!data && !error && data.items.length === 0;
  const hasNoTenants = !search && !propertyId && !status;

  const getEmptyMessage = () => {
    if (hasNoTenants) return t("tenants.none");
    if (!search && status === TenantStayStatus.Current)
      return t("tenants.noneCurrent");
    return t("tenants.noMatch");
  };

  return (
    <div>
      <PageTitle title={t("tenants.title")} />

      <div className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
          <SearchInput
            className="w-full lg:max-w-xs"
            placeholder={t("tenants.searchPlaceholder")}
            value={search}
            onSearchChange={setSearch}
          />
          <Label htmlFor="tenantPropertyFilter" className="sr-only">
            {t("common.fields.property")}
          </Label>
          <Select
            id="tenantPropertyFilter"
            className="lg:w-52"
            options={properties.map((property) => ({
              value: property.id,
              label: property.name,
            }))}
            placeholder={t("common.allProperties")}
            value={propertyId}
            onChange={(value) => updateFilters({ propertyId: value })}
          />
          <Label htmlFor="tenantStatusFilter" className="sr-only">
            {t("tenants.stayStatusLabel")}
          </Label>
          <Select
            id="tenantStatusFilter"
            className="lg:w-44"
            options={[
              ...Object.values(TenantStayStatus).map((value) => ({
                value,
                label: t(`tenants.stayStatus.${value}`),
              })),
              { value: ANY_STAY_STATUS, label: t("tenants.anyStatus") },
            ]}
            value={status ?? ANY_STAY_STATUS}
            onChange={(value) =>
              updateFilters({
                status: isTenantStayStatus(value)
                  ? value
                  : value === ANY_STAY_STATUS
                    ? undefined
                    : TenantStayStatus.Current,
              })
            }
          />
        </div>

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <TenantsTable
          tenants={data?.items ?? []}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          emptyMessage={getEmptyMessage()}
        />

        {isEmpty && (status || hasNoTenants) && (
          <div className="flex justify-center">
            {status ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => updateFilters({ status: undefined })}
              >
                {t(
                  search ? "tenants.searchAnyStatus" : "tenants.viewAnyStatus",
                )}
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => router.push(ROUTES.createLease())}
              >
                {t("tenants.createLease")}
              </Button>
            )}
          </div>
        )}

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
    </div>
  );
};
