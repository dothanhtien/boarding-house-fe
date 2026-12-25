"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { ROUTES } from "@/config/routeDefinition";
import { INVOICE_FILTER_MONTH_LOOKBACK } from "@/features/invoices/constants";
import { useInvoiceGenerationRuns } from "@/features/invoices/queries";
import { parseGenerationRunListQuery } from "@/features/invoices/utils";
import { usePropertyLookup } from "@/features/properties/queries";
import { ChevronLeftIcon } from "@/icons";
import { toBillingMonth } from "@/utils/month";
import { GenerationRunsTable } from "./GenerationRunsTable";
import { InvoiceMonthSelect } from "./InvoiceMonthSelect";

const PAGE_SIZE = 20;

export const GenerationRunsView: React.FC = () => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const { propertyId, month, page } =
    parseGenerationRunListQuery(useSearchParams());

  const updateQuery = (next: {
    propertyId?: string;
    month?: string;
    page?: number;
  }) => {
    const nextPage = next.page ?? 1;
    router.replace(
      ROUTES.invoiceGenerationRuns({
        propertyId: next.propertyId ?? propertyId,
        month: next.month ?? month,
        page: nextPage > 1 ? nextPage : undefined,
      }),
      { scroll: false },
    );
  };

  const { data: properties, isLoading: isLoadingProperties } =
    usePropertyLookup();
  const { data, isLoading, isFetching, error } = useInvoiceGenerationRuns({
    page,
    pageSize: PAGE_SIZE,
    propertyId: propertyId || undefined,
    billingMonth: month ? toBillingMonth(month) : undefined,
  });

  const getPropertyName = (id: string | null) => {
    if (!id) return t("common.allProperties");
    const name = properties?.find((property) => property.id === id)?.name;
    return (
      name ?? (isLoadingProperties ? "…" : t("invoices.runs.unknownProperty"))
    );
  };

  return (
    <div>
      <PageTitle title={t("invoices.runs.title")} />

      <Link
        href={ROUTES.invoices()}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {t("invoices.backToInvoices")}
      </Link>

      <div className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Label htmlFor="generationRunPropertyFilter" className="sr-only">
            {t("common.fields.property")}
          </Label>
          <Select
            id="generationRunPropertyFilter"
            className="lg:w-52"
            options={(properties ?? []).map((property) => ({
              value: property.id,
              label: property.name,
            }))}
            placeholder={t("common.allProperties")}
            value={propertyId}
            onChange={(value) => updateQuery({ propertyId: value })}
          />
          <Label htmlFor="generationRunMonthFilter" className="sr-only">
            {t("invoices.billingMonth")}
          </Label>
          <InvoiceMonthSelect
            id="generationRunMonthFilter"
            className="lg:w-40"
            placeholder={t("invoices.allMonths")}
            allowEmpty
            lookback={INVOICE_FILTER_MONTH_LOOKBACK}
            value={month}
            onChange={(value) => updateQuery({ month: value })}
          />
        </div>

        {propertyId && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("invoices.runs.automaticHidden")}
          </p>
        )}

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <GenerationRunsTable
          runs={data?.items ?? []}
          getPropertyName={getPropertyName}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
          emptyMessage={
            propertyId || month
              ? t("invoices.runs.noMatch")
              : t("invoices.runs.noneYet")
          }
        />

        {data && data.totalPages > 1 && (
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={(nextPage) =>
              updateQuery({
                page: Math.min(Math.max(nextPage, 1), data.totalPages),
              })
            }
          />
        )}
      </div>
    </div>
  );
};
