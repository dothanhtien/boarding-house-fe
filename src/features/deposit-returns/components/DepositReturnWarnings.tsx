import React from "react";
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
  if (!hasDepositReturnWarnings(detail)) return null;

  return (
    <div
      role="alert"
      className="border-warning-500/30 bg-warning-50 dark:bg-warning-500/10 space-y-3 rounded-lg border px-4 py-3 text-sm text-gray-600 dark:text-gray-400"
    >
      {detail.unpaidInvoices.length > 0 && (
        <div>
          <p className="font-medium text-gray-800 dark:text-white/90">
            Unpaid invoices: {formatUnpaidInvoices(detail, formatCurrency)}.
          </p>
          <p className="mt-1">
            Suggested deduction: {formatCurrency(detail.suggestedDeduction)}.
            Deducting does not mark these invoices as paid.
          </p>
          {action && <div className="mt-2">{action}</div>}
        </div>
      )}
      {detail.uninvoicedReadingCount > 0 && (
        <p>
          {detail.uninvoicedReadingCount === 1
            ? "1 meter reading of this lease is not invoiced yet."
            : `${detail.uninvoicedReadingCount} meter readings of this lease are not invoiced yet.`}{" "}
          Create the final invoice before completing the return.
        </p>
      )}
    </div>
  );
};
