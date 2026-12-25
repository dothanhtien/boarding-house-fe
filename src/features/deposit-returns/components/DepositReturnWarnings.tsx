import React from "react";
import { useTranslations } from "next-intl";
import type { DepositReturnDetail } from "@/features/deposit-returns/types";
import { formatUnpaidInvoices } from "@/features/deposit-returns/utils";
import { formatCurrency } from "@/utils/currency";

interface DepositReturnWarningsProps {
  detail: Pick<
    DepositReturnDetail,
    "unpaidInvoices" | "suggestedDeduction" | "uninvoicedReadingCount"
  >;
  action?: React.ReactNode;
}

export const hasDepositReturnWarnings = (
  detail: DepositReturnWarningsProps["detail"],
) => detail.unpaidInvoices.length > 0 || detail.uninvoicedReadingCount > 0;

export const DepositReturnWarnings: React.FC<DepositReturnWarningsProps> = ({
  detail,
  action,
}) => {
  const t = useTranslations("depositReturns");

  if (!hasDepositReturnWarnings(detail)) return null;

  return (
    <div
      role="alert"
      className="border-warning-500/30 bg-warning-50 dark:bg-warning-500/10 space-y-3 rounded-lg border px-4 py-3 text-sm text-gray-600 dark:text-gray-400"
    >
      {detail.unpaidInvoices.length > 0 && (
        <div>
          <p className="font-medium text-gray-800 dark:text-white/90">
            {t("warnings.unpaidInvoices", {
              invoices: formatUnpaidInvoices(detail, formatCurrency),
            })}
          </p>
          <p className="mt-1">
            {t("warnings.suggestedDeduction", {
              amount: formatCurrency(detail.suggestedDeduction),
            })}
          </p>
          {action && <div className="mt-2">{action}</div>}
        </div>
      )}
      {detail.uninvoicedReadingCount > 0 && (
        <p>
          {t("warnings.uninvoicedReadings", {
            count: detail.uninvoicedReadingCount,
          })}
        </p>
      )}
    </div>
  );
};
