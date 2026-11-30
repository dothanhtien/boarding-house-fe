import React from "react";
import { ROUTES } from "@/config/routeDefinition";
import { formatCurrency } from "@/utils/currency";
import { PaymentStatus } from "@/features/payments/constants";
import { formatMonth, fromBillingMonth } from "@/utils/month";
import type { DashboardBilling, DashboardCollections } from "../types";
import { formatPercent, getRatio } from "../utils";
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
  const paidRatio = getRatio(billing.paidAmount, billing.invoicedAmount);

  return (
    <DashboardCard
      title={`Billing for ${formatMonth(month)}`}
      subtitle="Invoices of this billing month, cancelled ones left out"
      action={{
        label: "View invoices",
        href: ROUTES.invoices({ propertyId, month: fromBillingMonth(month) }),
      }}
    >
      {billing.invoiceCount === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          No invoices for this month yet.
        </p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <DashboardMetric
              label="Invoiced"
              value={formatCurrency(billing.invoicedAmount)}
              hint={`${billing.invoiceCount} invoice${
                billing.invoiceCount === 1 ? "" : "s"
              }`}
            />
            <DashboardMetric
              label="Paid"
              value={formatCurrency(billing.paidAmount)}
              hint={`${billing.paidInvoiceCount} fully paid`}
              tone="success"
            />
            <DashboardMetric
              label="Outstanding"
              value={formatCurrency(billing.outstandingAmount)}
              hint={`${billing.invoiceCount - billing.paidInvoiceCount} not fully paid`}
              tone={billing.outstandingAmount > 0 ? "warning" : "default"}
            />
          </div>
          <div className="space-y-1.5">
            <ProgressBar value={paidRatio} label="Share of the month paid" />
            <p className="text-theme-xs text-gray-500 dark:text-gray-400">
              {formatPercent(paidRatio)} of this month&apos;s invoices paid
            </p>
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2 dark:border-gray-800">
        <DashboardMetric
          label="Collected this month"
          value={formatCurrency(collections.collectedAmount)}
          hint="Confirmed payments dated this month, for any invoice"
        />
        <DashboardMetric
          label="Awaiting confirmation"
          value={formatCurrency(collections.awaitingConfirmationAmount)}
          hint={`${collections.awaitingConfirmationCount} cash or bank transfer payment${
            collections.awaitingConfirmationCount === 1 ? "" : "s"
          }, any date`}
          tone={
            collections.awaitingConfirmationCount > 0 ? "warning" : "default"
          }
          href={ROUTES.payments({ propertyId, status: PaymentStatus.Pending })}
        />
      </div>
    </DashboardCard>
  );
};
