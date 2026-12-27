"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import DatePicker from "@/components/form/DatePicker";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { PaymentMethod, PaymentStatus } from "@/features/payments/constants";
import { usePayments } from "@/features/payments/queries";
import {
  isDateRangeValid,
  parsePaymentListQuery,
} from "@/features/payments/utils";
import { usePropertyFilter } from "@/features/properties/usePropertyFilter";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { PaymentsTable } from "./PaymentsTable";

const PAGE_SIZE = 20;

export const PaymentsView: React.FC = () => {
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
  const [
    { propertyId: urlPropertyId, method, status, from, to },
    updateFilters,
  ] = useUrlFilters({ parse: parsePaymentListQuery, toHref: ROUTES.payments });
  const isRangeValid = isDateRangeValid(from, to);

  const { properties, propertyId } = usePropertyFilter(urlPropertyId);
  const { data, isLoading, isFetching, error } = usePayments(
    {
      page,
      pageSize: PAGE_SIZE,
      search: search || undefined,
      propertyId: propertyId || undefined,
      method: method || undefined,
      status: status || undefined,
      from: from || undefined,
      to: to || undefined,
      sortBy,
      sortOrder,
    },
    { enabled: isRangeValid },
  );
  useClampPage(page, isFetching ? undefined : data?.totalPages);
  const payments = data?.items ?? [];

  const hasFilters = !!(propertyId || method || status || from || to || search);

  return (
    <div>
      <PageTitle title={t("payments.title")} />

      <div className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
          <SearchInput
            className="w-full lg:max-w-xs"
            placeholder={t("payments.searchPlaceholder")}
            value={search}
            onSearchChange={setSearch}
          />
          <Label htmlFor="paymentPropertyFilter" className="sr-only">
            {t("common.fields.property")}
          </Label>
          <Select
            id="paymentPropertyFilter"
            className="lg:w-52"
            options={properties.map((property) => ({
              value: property.id,
              label: property.name,
            }))}
            placeholder={t("common.allProperties")}
            value={propertyId}
            onChange={(value) => updateFilters({ propertyId: value })}
          />
          <Label htmlFor="paymentMethodFilter" className="sr-only">
            {t("payments.methodLabel")}
          </Label>
          <Select
            id="paymentMethodFilter"
            className="lg:w-40"
            options={Object.values(PaymentMethod).map((value) => ({
              value,
              label: t(`payments.method.${value}`),
            }))}
            placeholder={t("payments.allMethods")}
            value={method}
            onChange={(value) =>
              updateFilters({ method: value as PaymentMethod | "" })
            }
          />
          <Label htmlFor="paymentStatusFilter" className="sr-only">
            {t("common.fields.status")}
          </Label>
          <Select
            id="paymentStatusFilter"
            className="lg:w-40"
            options={Object.values(PaymentStatus).map((value) => ({
              value,
              label: t(`payments.status.${value}`),
            }))}
            placeholder={t("common.allStatuses")}
            value={status}
            onChange={(value) =>
              updateFilters({ status: value as PaymentStatus | "" })
            }
          />
          <div className="flex gap-3 lg:w-[22rem]">
            <div className="flex-1">
              <DatePicker
                id="paymentFrom"
                placeholder={t("payments.from")}
                value={from}
                clearable
                onChange={(_, dateStr) => updateFilters({ from: dateStr })}
              />
            </div>
            <div className="flex-1">
              <DatePicker
                id="paymentTo"
                placeholder={t("payments.to")}
                value={to}
                clearable
                error={!isRangeValid}
                hint={isRangeValid ? undefined : t("payments.rangeInvalid")}
                onChange={(_, dateStr) => updateFilters({ to: dateStr })}
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <PaymentsTable
          payments={isRangeValid ? payments : []}
          isLoading={isLoading && isRangeValid}
          isFetching={isFetching}
          hasError={!!error}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          emptyMessage={
            !isRangeValid
              ? t("payments.fixRange")
              : hasFilters
                ? t("payments.noMatch")
                : t("payments.none")
          }
        />

        {isRangeValid && data && data.totalPages > 1 && (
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
