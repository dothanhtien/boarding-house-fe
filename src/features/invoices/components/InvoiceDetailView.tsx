"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CircleX, SquarePen } from "lucide-react";
import { PageTitle } from "@/components/common/PageTitle";
import {
  SKELETON_CARD_CLASS_NAME,
  SkeletonCard,
  SkeletonInfoGrid,
  SkeletonList,
  SkeletonRegion,
  SkeletonSummary,
} from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { InvoiceStatus } from "@/features/invoices/constants";
import { useInvoice } from "@/features/invoices/queries";
import {
  canCancelInvoice,
  formatBillingMonth,
  isInvoiceCancellable,
  isInvoiceEditable,
} from "@/features/invoices/utils";
import { InvoicePaymentsCard } from "@/features/payments/components/InvoicePaymentsCard";
import { InvoicePaymentQrCard } from "@/features/vietqr/components/InvoicePaymentQrCard";
import { useUserRole } from "@/hooks/useUserRole";
import { ChevronLeftIcon } from "@/icons";
import { DateFormat, formatDate } from "@/utils/date";
import { CancelInvoiceModal } from "./CancelInvoiceModal";
import { EditInvoiceModal } from "./EditInvoiceModal";
import { InvoiceAmountSummary } from "./InvoiceAmountSummary";
import { InvoiceLinesTable } from "./InvoiceLinesTable";
import { InvoiceTotals } from "./InvoiceTotals";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { InvoiceStatusTimeline } from "./InvoiceStatusTimeline";

interface InvoiceDetailViewProps {
  invoiceId: string;
}

const InvoiceDetailSkeleton: React.FC = () => (
  <SkeletonRegion className="space-y-6">
    <div className={SKELETON_CARD_CLASS_NAME}>
      <SkeletonSummary showAmount={false} announce={false} />
      <div className="mt-6 border-t border-gray-100 pt-5 dark:border-white/5">
        <SkeletonInfoGrid
          count={4}
          className="grid grid-cols-2 gap-4 sm:grid-cols-4"
          announce={false}
        />
      </div>
    </div>

    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
      <div className="flex flex-col gap-6 xl:col-start-2 xl:row-start-1">
        <SkeletonCard announce={false}>
          <SkeletonList rows={2} variant="divided" announce={false} />
        </SkeletonCard>
      </div>
      <div className="flex flex-col gap-6 xl:col-start-1 xl:row-start-1">
        <SkeletonCard announce={false}>
          <SkeletonList rows={4} variant="divided" announce={false} />
        </SkeletonCard>
        <SkeletonCard announce={false}>
          <SkeletonList rows={2} variant="divided" announce={false} />
        </SkeletonCard>
      </div>
    </div>
  </SkeletonRegion>
);

export const InvoiceDetailView: React.FC<InvoiceDetailViewProps> = ({
  invoiceId,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const { currentOrgRoleSlug } = useUserRole();
  const { data: invoice, isLoading, error } = useInvoice(invoiceId);

  const canEdit = !!invoice && isInvoiceEditable(invoice);
  const canCancel =
    !!invoice &&
    isInvoiceCancellable(invoice) &&
    canCancelInvoice(currentOrgRoleSlug);
  const isCancelled = invoice?.status === InvoiceStatus.Cancelled;

  return (
    <div>
      <PageTitle
        title={invoice ? `Invoice ${invoice.invoiceNumber}` : "Invoice"}
      />

      <Link
        href={ROUTES.invoices()}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        Back to invoices
      </Link>

      {isLoading && <InvoiceDetailSkeleton />}

      {error && !isLoading && (
        <p className="text-error-500 text-sm">{error.message}</p>
      )}

      {invoice && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {invoice.invoiceNumber}
                  </h4>
                  <InvoiceStatusBadge status={invoice.status} />
                </div>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  {formatBillingMonth(invoice.billingMonth)} ·{" "}
                  <Link
                    href={ROUTES.roomDetail(invoice.roomId)}
                    className="text-brand-500 hover:text-brand-600 hover:underline"
                  >
                    Room {invoice.roomNumber}
                  </Link>{" "}
                  · {invoice.propertyName} · Lease{" "}
                  <Link
                    href={ROUTES.leaseDetail(invoice.leaseId)}
                    className="text-brand-500 hover:text-brand-600 hover:underline"
                  >
                    {invoice.leaseCode}
                  </Link>
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Created {formatDate(invoice.createdAt, DateFormat.DateTime)}
                  {invoice.updatedAt &&
                    ` · updated ${formatDate(invoice.updatedAt, DateFormat.DateTime)}`}
                </p>
              </div>

              {(canEdit || canCancel) && (
                <div className="flex flex-col gap-3 sm:flex-row">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="shadow-theme-xs inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-800 sm:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                    >
                      <SquarePen className="h-4 w-4" aria-hidden />
                      Edit
                    </button>
                  )}
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setIsCancelling(true)}
                      className="shadow-theme-xs bg-error-500 hover:bg-error-600 focus-visible:ring-error-500/20 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition focus-visible:ring-3 focus-visible:outline-hidden sm:w-auto"
                    >
                      <CircleX className="h-4 w-4" aria-hidden />
                      Cancel invoice
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-gray-100 pt-5 dark:border-white/5">
              <InvoiceAmountSummary invoice={invoice} />
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
            <div className="flex flex-col gap-6 xl:col-start-2 xl:row-start-1">
              <InvoicePaymentQrCard invoice={invoice} />

              <InvoicePaymentsCard invoice={invoice} />
            </div>

            <div className="flex flex-col gap-6 xl:col-start-1 xl:row-start-1">
              <div
                className={`rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3 ${isCancelled ? "opacity-70" : ""}`}
              >
                <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
                  Charges
                </h4>
                <InvoiceLinesTable lines={invoice.items} />
                <div className="mt-5 border-t border-gray-100 pt-5 sm:ml-auto sm:max-w-sm dark:border-white/5">
                  <InvoiceTotals {...invoice} />
                </div>
              </div>

              {invoice.notes && (
                <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
                  <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
                    Notes
                  </h4>
                  <p className="text-sm whitespace-pre-line text-gray-700 dark:text-gray-300">
                    {invoice.notes}
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
                <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
                  Status history
                </h4>
                <InvoiceStatusTimeline invoiceId={invoice.id} />
              </div>
            </div>
          </div>
        </div>
      )}

      {invoice && isEditing && (
        <EditInvoiceModal
          invoice={invoice}
          onClose={() => setIsEditing(false)}
        />
      )}

      {invoice && isCancelling && (
        <CancelInvoiceModal
          invoice={invoice}
          onClose={() => setIsCancelling(false)}
        />
      )}
    </div>
  );
};
