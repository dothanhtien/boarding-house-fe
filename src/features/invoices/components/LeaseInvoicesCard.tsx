"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { SkeletonList } from "@/components/ui/skeleton";
import { PlusIcon } from "@/icons";
import { ROUTES } from "@/config/routeDefinition";
import { InvoiceStatus } from "@/features/invoices/constants";
import { useInvoices } from "@/features/invoices/queries";
import { formatBillingMonth } from "@/features/invoices/utils";
import { LeaseStatus } from "@/features/leases/constants";
import type { Lease } from "@/features/leases/types";
import { formatCurrency } from "@/utils/currency";
import { CreateInvoiceModal } from "./CreateInvoiceModal";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { Card } from "@/components/ui/card";

const RECENT_INVOICES_LIMIT = 12;

const linkClassName = "text-brand-500 hover:text-brand-600 hover:underline";

interface LeaseInvoicesCardProps {
  lease: Lease;
}

export const LeaseInvoicesCard: React.FC<LeaseInvoicesCardProps> = ({
  lease,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const { data, isLoading, error } = useInvoices({
    leaseId: lease.id,
    pageSize: RECENT_INVOICES_LIMIT,
    sortBy: "billingMonth",
    sortOrder: "desc",
  });
  const invoices = data?.items ?? [];
  const canCreate = lease.status !== LeaseStatus.Draft;
  const [isCreating, setIsCreating] = useState(false);

  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 lg:mb-6">
        <div className="flex items-center gap-3">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {t("invoices.title")}
          </h4>
          {data && (
            <span className="text-sm text-gray-500 dark:text-gray-400">
              ({data.totalItems})
            </span>
          )}
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="shadow-theme-xs bg-brand-500 hover:bg-brand-600 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition"
          >
            <PlusIcon />
            {t("invoices.create")}
          </button>
        )}
      </div>

      {isLoading && <SkeletonList rows={3} variant="divided" />}
      {error && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {data && invoices.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {canCreate ? t("invoices.none") : t("invoices.activateFirst")}
        </p>
      )}

      {invoices.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-theme-xs border-b border-gray-100 text-left text-gray-500 dark:border-white/5 dark:text-gray-400">
                <th className="py-2 pr-3 font-medium">{t("invoices.month")}</th>
                <th className="px-3 py-2 font-medium">
                  {t("invoices.invoiceNumber")}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {t("invoices.totals.total")}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {t("invoices.remaining")}
                </th>
                <th className="py-2 pl-3 font-medium">
                  {t("common.fields.status")}
                </th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => {
                const isCancelled = invoice.status === InvoiceStatus.Cancelled;
                const amountClassName = `px-3 py-2.5 text-right tabular-nums ${
                  isCancelled
                    ? "text-gray-400 line-through"
                    : "text-gray-800 dark:text-white/90"
                }`;
                return (
                  <tr
                    key={invoice.id}
                    className="border-b border-gray-100 last:border-0 dark:border-white/5"
                  >
                    <td className="py-2.5 pr-3 text-gray-800 dark:text-white/90">
                      {formatBillingMonth(invoice.billingMonth)}
                    </td>
                    <td className="px-3 py-2.5">
                      <Link
                        href={ROUTES.invoiceDetail(invoice.id)}
                        className={linkClassName}
                      >
                        {invoice.invoiceNumber}
                      </Link>
                    </td>
                    <td className={amountClassName}>
                      {formatCurrency(invoice.totalAmount)}
                    </td>
                    <td className={amountClassName}>
                      {formatCurrency(invoice.remainingAmount)}
                    </td>
                    <td className="py-2.5 pl-3">
                      <InvoiceStatusBadge status={invoice.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {isCreating && (
        <CreateInvoiceModal
          lease={lease}
          onClose={() => setIsCreating(false)}
        />
      )}
    </Card>
  );
};
