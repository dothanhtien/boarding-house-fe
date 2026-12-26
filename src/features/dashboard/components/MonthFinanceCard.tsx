import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ROUTES } from "@/config/routeDefinition";
import { formatCurrency } from "@/utils/currency";
import { PaymentStatus } from "@/features/payments/constants";
import { formatMonth, fromBillingMonth } from "@/utils/month";
import { formatPercent } from "@/utils/number";
import type { DashboardBilling, DashboardCollections } from "../types";
import { getRatio } from "../utils";
import { DashboardCard, DashboardMetric, ProgressBar } from "./DashboardCard";

interface MonthFinanceCardProps {
  month: string;
  billing: DashboardBilling;
  collections: DashboardCollections;
  propertyId?: string;
}

export const MonthFinanceCard: React.FC<MonthFinanceCardProps> = ({
  month,
  billing,
  collections,
  propertyId,
}) => {
  const t = useTranslations("dashboard");
  const locale = useLocale();

  const paidRatio = getRatio(billing.paidAmount, billing.invoicedAmount);

  return (
    <DashboardCard
      title={t("finance.title", { month: formatMonth(month) })}
      subtitle={t("finance.hint")}
      action={{
        label: t("finance.viewInvoices"),
        href: ROUTES.invoices({ propertyId, month: fromBillingMonth(month) }),
      }}
    >
      {billing.invoiceCount === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          {t("finance.none")}
        </p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <DashboardMetric
              label={t("finance.invoiced")}
              value={formatCurrency(billing.invoicedAmount)}
              hint={t("invoiceCount", { count: billing.invoiceCount })}
            />
            <DashboardMetric
              label={t("finance.paid")}
              value={formatCurrency(billing.paidAmount)}
              hint={t("finance.fullyPaid", { count: billing.paidInvoiceCount })}
              tone="success"
            />
            <DashboardMetric
              label={t("finance.outstanding")}
              value={formatCurrency(billing.outstandingAmount)}
              hint={t("finance.notFullyPaid", {
                count: billing.invoiceCount - billing.paidInvoiceCount,
              })}
              tone={billing.outstandingAmount > 0 ? "warning" : "default"}
            />
          </div>
          <div className="space-y-1.5">
            <ProgressBar value={paidRatio} label={t("finance.paidShare")} />
            <p className="text-theme-xs text-gray-500 dark:text-gray-400">
              {t("finance.paidPercent", {
                percent: formatPercent(paidRatio, locale),
              })}
            </p>
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2 dark:border-gray-800">
        <DashboardMetric
          label={t("collectedThisMonth")}
          value={formatCurrency(collections.collectedAmount)}
          hint={t("finance.collectedHint")}
        />
        <DashboardMetric
          label={t("finance.awaiting")}
          value={formatCurrency(collections.awaitingConfirmationAmount)}
          hint={t("finance.awaitingHint", {
            count: collections.awaitingConfirmationCount,
          })}
          tone={
            collections.awaitingConfirmationCount > 0 ? "warning" : "default"
          }
          href={ROUTES.payments({ propertyId, status: PaymentStatus.Pending })}
        />
      </div>
    </DashboardCard>
  );
};
