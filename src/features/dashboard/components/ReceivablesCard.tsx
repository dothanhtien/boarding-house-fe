import React from "react";
import { useTranslations } from "next-intl";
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
}) => {
  const t = useTranslations("dashboard");

  return (
    <DashboardCard
      title={t("receivables.title")}
      subtitle={t("receivables.hint")}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DashboardMetric
          label={t("receivables.unpaid")}
          value={formatCurrency(receivables.outstandingAmount)}
          hint={t("invoiceCount", { count: receivables.unpaidInvoiceCount })}
        />
        <DashboardMetric
          label={t("overdue")}
          value={formatCurrency(receivables.overdueAmount)}
          hint={t("invoiceCount", { count: receivables.overdueInvoiceCount })}
          tone={receivables.overdueInvoiceCount > 0 ? "error" : "default"}
          href={ROUTES.invoices({ propertyId, status: InvoiceStatus.Overdue })}
        />
      </div>
    </DashboardCard>
  );
};
