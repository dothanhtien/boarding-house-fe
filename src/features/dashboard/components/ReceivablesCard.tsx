import React from "react";
import { ROUTES } from "@/config/routeDefinition";
import { InvoiceStatus } from "@/features/invoices/constants";
import { formatCurrency } from "@/utils/currency";
import type { DashboardReceivables } from "../types";
import { DashboardCard, DashboardMetric } from "./DashboardCard";

interface ReceivablesCardProps {
  receivables: DashboardReceivables;
  propertyId?: string;
}

export const ReceivablesCard: React.FC<ReceivablesCardProps> = ({
  receivables,
  propertyId,
}) => (
  <DashboardCard
    title="Receivables"
    subtitle="All unpaid invoices as of today, whatever the month"
  >
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <DashboardMetric
        label="Unpaid"
        value={formatCurrency(receivables.outstandingAmount)}
        hint={`${receivables.unpaidInvoiceCount} invoice${
          receivables.unpaidInvoiceCount === 1 ? "" : "s"
        }`}
      />
      <DashboardMetric
        label="Overdue"
        value={formatCurrency(receivables.overdueAmount)}
        hint={`${receivables.overdueInvoiceCount} invoice${
          receivables.overdueInvoiceCount === 1 ? "" : "s"
        }`}
        tone={receivables.overdueInvoiceCount > 0 ? "error" : "default"}
        href={ROUTES.invoices({ propertyId, status: InvoiceStatus.Overdue })}
      />
    </div>
  </DashboardCard>
);
