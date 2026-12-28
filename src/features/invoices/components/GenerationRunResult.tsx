import React from "react";
import { useTranslations } from "next-intl";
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

export const GenerationRunResult: React.FC<GenerationRunResultProps> = ({
  run,
  onViewInvoices,
}) => {
  const t = useTranslations();

  const month = fromBillingMonth(run.billingMonth);

  if (run.createdCount === 0 && run.skippedCount === 0) {
    return (
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {t("invoices.runs.nothing", {
          month: formatBillingMonth(run.billingMonth),
        })}
      </p>
    );
  }

  return (
    <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="font-medium text-gray-800 dark:text-white/90">
          {t("invoices.runs.summary", {
            created: run.createdCount,
            skipped: run.skippedCount,
          })}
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
            {t("invoices.viewInvoices")}
          </Link>
        )}
      </div>

      {run.skipped.length > 0 && (
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-transparent">
          {run.skipped.map((skip) => (
            <li key={skip.leaseId} className="px-4 py-3">
              <p className="text-gray-800 dark:text-white/90">
                {t.rich("invoices.runs.skippedLease", {
                  room: skip.roomNumber,
                  lease: skip.leaseCode,
                  link: (chunks) => (
                    <Link
                      href={ROUTES.leaseDetail(skip.leaseId)}
                      className={LINK_CLASS_NAME}
                    >
                      {chunks}
                    </Link>
                  ),
                })}
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {skip.reasons.map((reason, index) => {
                  const action = getSkipReasonAction(
                    reason,
                    {
                      propertyId: run.propertyId,
                      month,
                    },
                    t,
                  );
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
