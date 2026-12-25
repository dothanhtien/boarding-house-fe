"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import Button from "@/components/ui/button/Button";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import {
  INVOICE_FILTER_MONTH_LOOKBACK,
  InvoiceStatus,
} from "@/features/invoices/constants";
import { useInvoices } from "@/features/invoices/queries";
import { parseInvoiceListQuery } from "@/features/invoices/utils";
import { usePropertyLookup } from "@/features/properties/queries";
import { useModal } from "@/hooks/useModal";
import { useListPageState } from "@/hooks/useListPageState";
import { useSearchParamsChange } from "@/hooks/useSearchParamsChange";
import { PlusIcon } from "@/icons";
import { toBillingMonth } from "@/utils/month";
import { GenerateInvoicesModal } from "./GenerateInvoicesModal";
import { InvoiceMonthSelect } from "./InvoiceMonthSelect";
import { InvoicesTable } from "./InvoicesTable";

const PAGE_SIZE = 20;

export const InvoicesView: React.FC = () => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const searchParams = useSearchParams();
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
  const [searchInputKey, setSearchInputKey] = useState(0);
  const [initialFilters] = useState(() => parseInvoiceListQuery(searchParams));
  const [propertyId, setPropertyId] = useState(initialFilters.propertyId);
  const [status, setStatus] = useState<InvoiceStatus | "">(
    initialFilters.status,
  );
  const [month, setMonth] = useState(initialFilters.month);

  useSearchParamsChange((query) => {
    const filters = parseInvoiceListQuery(query);
    setPropertyId(filters.propertyId);
    setStatus(filters.status);
    setMonth(filters.month);
    resetPage();
  });

  const generateModal = useModal();

  const { data: properties = [] } = usePropertyLookup();
  const { data, isLoading, isFetching, error } = useInvoices({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    propertyId: propertyId || undefined,
    status: status || undefined,
    billingMonth: month ? toBillingMonth(month) : undefined,
    sortBy,
    sortOrder,
  });

  const hasFilters = !!(propertyId || status || month || search);

  return (
    <div>
      <PageTitle title={t("invoices.title")} />

      <div className="space-y-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchInput
              key={searchInputKey}
              className="w-full lg:max-w-xs"
              placeholder={t("invoices.searchPlaceholder")}
              onSearchChange={setSearch}
            />
            <Label htmlFor="invoicePropertyFilter" className="sr-only">
              {t("common.fields.property")}
            </Label>
            <Select
              id="invoicePropertyFilter"
              className="lg:w-52"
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
            <Label htmlFor="invoiceStatusFilter" className="sr-only">
              {t("common.fields.status")}
            </Label>
            <Select
              id="invoiceStatusFilter"
              className="lg:w-44"
              options={Object.values(InvoiceStatus).map((value) => ({
                value,
                label: t(`invoices.status.${value}`),
              }))}
              placeholder={t("common.allStatuses")}
              value={status}
              onChange={(value) => {
                setStatus(value as InvoiceStatus | "");
                resetPage();
              }}
            />
            <Label htmlFor="invoiceMonthFilter" className="sr-only">
              {t("invoices.billingMonth")}
            </Label>
            <InvoiceMonthSelect
              id="invoiceMonthFilter"
              className="lg:w-40"
              placeholder={t("invoices.allMonths")}
              allowEmpty
              lookback={INVOICE_FILTER_MONTH_LOOKBACK}
              value={month}
              onChange={(value) => {
                setMonth(value);
                resetPage();
              }}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center xl:shrink-0 xl:justify-end">
            <Link
              href={ROUTES.invoiceGenerationRuns()}
              className="text-brand-500 hover:text-brand-600 text-center text-sm font-medium"
            >
              {t("invoices.generationHistory")}
            </Link>
            <Button
              size="sm"
              variant="outline"
              onClick={generateModal.openModal}
            >
              {t("invoices.generate.title")}
            </Button>
            <Button
              size="sm"
              startIcon={<PlusIcon />}
              onClick={() => router.push(ROUTES.createInvoice)}
            >
              {t("invoices.newInvoice")}
            </Button>
          </div>
        </div>

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <InvoicesTable
          invoices={data?.items ?? []}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          emptyMessage={
            hasFilters ? t("invoices.noMatch") : t("invoices.noneYet")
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

      {generateModal.isOpen && (
        <GenerateInvoicesModal
          initialPropertyId={propertyId}
          initialMonth={month}
          onClose={generateModal.closeModal}
          onViewInvoices={(filters) => {
            setPropertyId(filters.propertyId);
            setStatus("");
            setSearch("");
            setSearchInputKey((key) => key + 1);
            setMonth(filters.month);
            resetPage();
            generateModal.closeModal();
          }}
        />
      )}
    </div>
  );
};
