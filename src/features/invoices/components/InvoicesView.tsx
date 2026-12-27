"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Checkbox from "@/components/form/input/Checkbox";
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
import { InvoiceBatchMenu } from "./InvoiceBatchMenu";
import { InvoiceMonthSelect } from "./InvoiceMonthSelect";
import { InvoicesTable } from "./InvoicesTable";
import { SendInvoicesModal } from "./SendInvoicesModal";

const PAGE_SIZE = 20;

export const InvoicesView: React.FC = () => {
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
  const [searchInputKey, setSearchInputKey] = useState(0);
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState(() =>
    parseInvoiceListQuery(searchParams),
  );
  const { propertyId, status, month, awaitingSend } = filters;

  useSearchParamsChange((query) => {
    const next = parseInvoiceListQuery(query);
    if (ROUTES.invoices(next) === ROUTES.invoices(filters)) return;
    setFilters(next);
    resetPage();
  });

  const updateFilters = (changes: Partial<typeof filters>) => {
    const next = { ...filters, ...changes };
    setFilters(next);
    resetPage();
    router.replace(ROUTES.invoices(next), { scroll: false });
  };

  const clearSearch = () => {
    setSearch("");
    setSearchInputKey((key) => key + 1);
  };

  const [sendTarget, setSendTarget] = useState<{
    propertyId: string;
    month: string;
  } | null>(null);
  const generateModal = useModal();

  const { data: properties = [] } = usePropertyLookup();
  const { data, isLoading, isFetching, error } = useInvoices({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    propertyId: propertyId || undefined,
    status: status || undefined,
    billingMonth: month ? toBillingMonth(month) : undefined,
    awaitingSend: awaitingSend || undefined,
    sortBy,
    sortOrder,
  });

  const lastPage = Math.max(data?.totalPages ?? 1, 1);
  if (data && !isFetching && page > lastPage) {
    handlePageChange(lastPage, lastPage);
  }

  const hasFilters = !!(
    propertyId ||
    status ||
    month ||
    awaitingSend ||
    search
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageTitle title={t("invoices.title")} />
        <div className="mb-6 flex gap-3">
          <InvoiceBatchMenu
            className="flex-1 sm:flex-none"
            onGenerate={generateModal.openModal}
            onSend={() => setSendTarget({ propertyId, month })}
          />
          <Button
            type="button"
            size="sm"
            className="flex-1 sm:flex-none"
            startIcon={<PlusIcon />}
            onClick={() => router.push(ROUTES.createInvoice)}
          >
            {t("invoices.newInvoice")}
          </Button>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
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
            onChange={(value) => updateFilters({ propertyId: value })}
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
            onChange={(value) =>
              updateFilters({ status: value as InvoiceStatus | "" })
            }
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
            onChange={(value) => updateFilters({ month: value })}
          />
          <Checkbox
            id="invoiceAwaitingSendFilter"
            label={t("invoices.send.notSent")}
            checked={awaitingSend}
            onChange={(checked) => updateFilters({ awaitingSend: checked })}
          />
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
          onViewInvoices={() => {
            clearSearch();
            generateModal.closeModal();
          }}
          onSendInvoices={(target) => {
            generateModal.closeModal();
            setSendTarget(target);
          }}
        />
      )}

      {sendTarget && (
        <SendInvoicesModal
          initialPropertyId={sendTarget.propertyId}
          initialMonth={sendTarget.month}
          onClose={() => setSendTarget(null)}
          onViewInvoices={() => {
            clearSearch();
            setSendTarget(null);
          }}
        />
      )}
    </div>
  );
};
