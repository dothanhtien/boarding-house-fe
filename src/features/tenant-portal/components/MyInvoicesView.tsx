"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SkeletonList } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { InvoiceMonthSelect } from "@/features/invoices/components/InvoiceMonthSelect";
import { InvoiceStatus } from "@/features/invoices/constants";
import { toBillingMonth } from "@/utils/month";
import { useMyInvoices } from "../queries";
import { MyInvoiceCard } from "./MyInvoiceCard";
import { PortalList } from "./ui/PortalList";
import { PortalErrorMessage } from "./ui/PortalErrorMessage";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";

const PAGE_SIZE = 10;

export const MyInvoicesView: React.FC = () => {
  const t = useTranslations();
  const leaseId = useSearchParams().get("leaseId") ?? undefined;
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<InvoiceStatus | "">("");
  const [month, setMonth] = useState("");
  const { data, isLoading, error } = useMyInvoices({
    page,
    pageSize: PAGE_SIZE,
    leaseId,
    status: status || undefined,
    billingMonth: month ? toBillingMonth(month) : undefined,
  });
  const invoices = data?.items ?? [];
  const hasFilters = !!(status || month || leaseId);

  return (
    <div>
      <PortalPageHeader title={t("tenantPortal.invoices.title")} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="sm:w-48">
          <Label htmlFor="myInvoiceStatusFilter" className="sr-only">
            {t("tenantPortal.status")}
          </Label>
          <Select
            id="myInvoiceStatusFilter"
            options={Object.values(InvoiceStatus).map((value) => ({
              value,
              label: t(`invoices.status.${value}`),
            }))}
            placeholder={t("tenantPortal.invoices.notCancelled")}
            value={status}
            onChange={(value) => {
              setStatus(value as InvoiceStatus | "");
              setPage(1);
            }}
          />
        </div>
        <div className="sm:w-40">
          <Label htmlFor="myInvoiceMonthFilter" className="sr-only">
            {t("tenantPortal.invoices.month")}
          </Label>
          <InvoiceMonthSelect
            id="myInvoiceMonthFilter"
            value={month}
            allowEmpty
            placeholder={t("tenantPortal.invoices.allMonths")}
            lookback={24}
            onChange={(value) => {
              setMonth(value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {leaseId && (
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
          {t.rich("tenantPortal.invoices.oneLease", {
            link: (chunks) => (
              <Link
                href={ROUTES.tenantPortalInvoices()}
                className="text-brand-500 hover:text-brand-600 font-medium hover:underline"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      )}

      {isLoading && <SkeletonList rows={4} variant="cards" />}
      {error && <PortalErrorMessage error={error} />}
      {data && invoices.length === 0 && (
        <PortalMessage>
          {hasFilters
            ? t("tenantPortal.invoices.emptyFiltered")
            : t("tenantPortal.invoices.empty")}
        </PortalMessage>
      )}

      {invoices.length > 0 && (
        <PortalList>
          {invoices.map((invoice) => (
            <MyInvoiceCard key={invoice.id} invoice={invoice} />
          ))}
        </PortalList>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};
