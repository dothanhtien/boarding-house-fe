import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ROUTES } from "@/config/routeDefinition";
import { formatCurrency } from "@/utils/currency";
import { formatMonth, fromBillingMonth } from "@/utils/month";
import { formatPercent } from "@/utils/number";
import type { DashboardBilling } from "../types";
import { getRatio } from "../utils";
import { DashboardCard, DashboardMetric, ProgressBar } from "./DashboardCard";

interface MonthFinanceCardProps {
  month: string;
  billing: DashboardBilling;
  propertyId?: string;
}

export const MonthFinanceCard: React.FC<MonthFinanceCardProps> = ({
  month,
  billing,
  propertyId,
}) => {
  const t = useTranslations("dashboard");
  const locale = useLocale();

  const paidRatio = getRatio(billing.paidAmount, billing.invoicedAmount);

  return (
    <DashboardCard
      title={t("finance.title", { month: formatMonth(month) })}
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
          <div className="flex flex-wrap gap-4 *:grow">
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
    </DashboardCard>
  );
};
