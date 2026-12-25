import React from "react";
import Link from "next/link";
import { ROUTES } from "@/config/routeDefinition";
import type { InvoiceGenerationRun } from "@/features/invoices/types";
import {
  formatBillingMonth,
  getSkipReasonAction,
} from "@/features/invoices/utils";
import { fromBillingMonth } from "@/utils/month";

interface GenerationRunResultProps {
  run: InvoiceGenerationRun;
  onViewInvoices?: () => void;
}

const LINK_CLASS_NAME =
  "text-brand-500 hover:text-brand-600 font-medium hover:underline";

const pluralize = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;

export const GenerationRunResult: React.FC<GenerationRunResultProps> = ({
  run,
  onViewInvoices,
}) => {
  const month = fromBillingMonth(run.billingMonth);

  if (run.createdCount === 0 && run.skippedCount === 0) {
    return (
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Nothing to generate: every billable lease already has an invoice for{" "}
        {formatBillingMonth(run.billingMonth)}.
      </p>
    );
  }

  return (
    <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="font-medium text-gray-800 dark:text-white/90">
          Created {pluralize(run.createdCount, "invoice")} · Skipped{" "}
          {pluralize(run.skippedCount, "lease")}
        </p>
        {run.createdCount > 0 && (
          <Link
            href={ROUTES.invoices({
              propertyId: run.propertyId ?? undefined,
              month,
            })}
            onClick={onViewInvoices}
            className={LINK_CLASS_NAME}
          >
            View invoices
          </Link>
        )}
      </div>

      {run.skipped.length > 0 && (
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-transparent">
          {run.skipped.map((skip) => (
            <li key={skip.leaseId} className="px-4 py-3">
              <p className="text-gray-800 dark:text-white/90">
                Room {skip.roomNumber} ·{" "}
                <Link
                  href={ROUTES.leaseDetail(skip.leaseId)}
                  className={LINK_CLASS_NAME}
                >
                  {skip.leaseCode}
                </Link>
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {skip.reasons.map((reason, index) => {
                  const action = getSkipReasonAction(reason, {
                    propertyId: run.propertyId,
                    month,
                  });
                  return (
                    <li key={`${reason.code}-${index}`}>
                      {reason.message}
                      {action && (
                        <>
                          {" "}
                          <Link href={action.href} className={LINK_CLASS_NAME}>
                            {action.label}
                          </Link>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
