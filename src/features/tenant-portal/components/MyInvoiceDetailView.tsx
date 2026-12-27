"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/hooks/useFormatDate";
import Button from "@/components/ui/button/Button";
import { SkeletonList } from "@/components/ui/skeleton";
import { BackLink } from "@/components/ui/back-link/BackLink";
import { ROUTES } from "@/config/routeDefinition";
import { InvoiceStatusBadge } from "@/features/invoices/components/InvoiceStatusBadge";
import {
  InvoiceTotalRow,
  InvoiceTotals,
} from "@/features/invoices/components/InvoiceTotals";
import {
  formatBillingMonth,
  isInvoiceOverdue,
} from "@/features/invoices/utils";
import { PaymentStatus } from "@/features/payments/constants";
import { isManualPaymentMethod } from "@/features/payments/utils";
import { isQrAvailable } from "@/features/vietqr/utils";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import {
  useMyInvoice,
  useMyInvoiceOnlineGateways,
  useMyPayments,
} from "../queries";
import type { MyInvoiceDetail } from "../types";
import { isInvoiceUnpaid } from "../utils";
import { MyInvoiceOnlinePaymentCard } from "./MyInvoiceOnlinePaymentCard";
import { MyInvoicePaymentQrCard } from "./MyInvoicePaymentQrCard";
import { MyPaymentCard } from "./MyPaymentCard";
import { DetailState } from "./ui/DetailState";
import { InfoItem } from "./ui/InfoItem";
import { PortalList } from "./ui/PortalList";
import { PortalErrorMessage } from "./ui/PortalErrorMessage";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";
import { PortalSection } from "./ui/PortalSection";

const PAYMENTS_PAGE_SIZE = 50;

const AmountSummary: React.FC<{ invoice: MyInvoiceDetail }> = ({ invoice }) => {
  const t = useTranslations("tenantPortal.invoiceDetail");
  const formatDate = useFormatDate();
  const unpaid = isInvoiceUnpaid(invoice);
  const isOverdue = isInvoiceOverdue(invoice) && unpaid;

  return (
    <PortalSection>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <div className="col-span-full">
          <dt className="text-xs text-gray-500 dark:text-gray-400">
            {unpaid ? t("toPay") : t("total")}
          </dt>
          <dd
            className={`mt-0.5 text-2xl font-semibold tabular-nums ${
              isOverdue ? "text-error-500" : "text-gray-800 dark:text-white/90"
            }`}
          >
            {formatCurrency(
              unpaid ? invoice.remainingAmount : invoice.totalAmount,
            )}
          </dd>
        </div>
        <InfoItem label={t("dueDate")}>
          <span className={isOverdue ? "text-error-500" : undefined}>
            {formatDate(invoice.dueDate, DateStyle.Date)}
          </span>
        </InfoItem>
        <InfoItem label={t("room")}>
          {invoice.roomNumber} · {invoice.propertyName}
        </InfoItem>
        <InfoItem label={t("organization")}>
          {invoice.organizationName}
        </InfoItem>
      </dl>
    </PortalSection>
  );
};

const ItemsSection: React.FC<{ invoice: MyInvoiceDetail }> = ({ invoice }) => {
  const t = useTranslations("tenantPortal.invoiceDetail");

  return (
    <PortalSection title={t("items")}>
      <ul className="divide-y divide-gray-100 dark:divide-white/5">
        {invoice.items.map((item, index) => (
          <li
            key={index}
            className="flex items-start justify-between gap-3 py-2"
          >
            <div className="min-w-0">
              <p className="text-sm text-gray-800 dark:text-white/90">
                {item.description}
              </p>
              {item.quantity !== 1 && (
                <p className="text-xs text-gray-500 tabular-nums dark:text-gray-400">
                  {item.quantity} × {formatCurrency(item.unitPrice)}
                </p>
              )}
            </div>
            <span className="text-sm font-medium text-gray-800 tabular-nums dark:text-white/90">
              {formatCurrency(item.amount)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 border-t border-gray-100 pt-3 dark:border-white/5">
        <InvoiceTotals
          subtotal={invoice.subtotal}
          vatRate={invoice.vatRate}
          vatAmount={invoice.vatAmount}
          lateFeeAmount={invoice.lateFeeAmount}
          discountAmount={invoice.discountAmount}
          discountReason={invoice.discountReason}
          totalAmount={invoice.totalAmount}
        >
          {invoice.paidAmount > 0 && (
            <>
              <InvoiceTotalRow
                label={t("paid")}
                value={invoice.paidAmount}
                negative
              />
              <InvoiceTotalRow
                label={t("remaining")}
                value={invoice.remainingAmount}
                strong
              />
            </>
          )}
        </InvoiceTotals>
      </div>
    </PortalSection>
  );
};

const PaymentsSection: React.FC<{ invoiceId: string }> = ({ invoiceId }) => {
  const t = useTranslations("tenantPortal.invoiceDetail");
  const { data, isLoading, error } = useMyPayments({
    invoiceId,
    pageSize: PAYMENTS_PAGE_SIZE,
  });
  const payments = data?.items ?? [];

  return (
    <PortalSection title={t("payments")}>
      {isLoading && <SkeletonList rows={2} variant="cards" />}
      {error && <PortalErrorMessage error={error} />}
      {data && payments.length === 0 && (
        <PortalMessage>{t("noPayments")}</PortalMessage>
      )}
      {payments.length > 0 && (
        <PortalList>
          {payments.map((payment) => (
            <MyPaymentCard
              key={payment.id}
              payment={payment}
              showInvoice={false}
            />
          ))}
        </PortalList>
      )}
    </PortalSection>
  );
};

interface MyInvoiceDetailViewProps {
  invoiceId: string;
}

export const MyInvoiceDetailView: React.FC<MyInvoiceDetailViewProps> = ({
  invoiceId,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const { data: invoice, isLoading, error } = useMyInvoice(invoiceId);
  const isPayable = !!invoice && isQrAvailable(invoice);
  const gatewaysQuery = useMyInvoiceOnlineGateways(invoiceId, {
    enabled: isPayable,
  });
  const paymentsQuery = useMyPayments(
    { invoiceId, pageSize: PAYMENTS_PAGE_SIZE },
    { enabled: isPayable },
  );
  const onlineGateways = gatewaysQuery.data;
  const payments =
    paymentsQuery.isSuccess && !paymentsQuery.isPlaceholderData
      ? paymentsQuery.data
      : undefined;
  const onlinePaymentError = gatewaysQuery.error ?? paymentsQuery.error;
  const retryOnlinePayment = () => {
    if (gatewaysQuery.isError) void gatewaysQuery.refetch();
    if (paymentsQuery.isError) void paymentsQuery.refetch();
  };
  const pendingPayments =
    payments?.items.filter(
      (payment) => payment.status === PaymentStatus.Pending,
    ) ?? [];
  const hasManualPaymentPending = pendingPayments.some((payment) =>
    isManualPaymentMethod(payment.method),
  );
  const hasOnlinePaymentPending = pendingPayments.some(
    (payment) => !isManualPaymentMethod(payment.method),
  );
  const mainColumnClassName = `contents lg:flex lg:flex-col lg:gap-6 ${
    isPayable ? "lg:col-span-2" : "lg:col-span-3"
  }`;

  return (
    <div>
      <PortalPageHeader
        back={
          <BackLink
            fallbackHref={ROUTES.tenantPortalInvoices()}
            className="mb-3"
          />
        }
        title={
          invoice
            ? t("tenantPortal.invoiceDetail.titleWithMonth", {
                month: formatBillingMonth(invoice.billingMonth),
              })
            : t("tenantPortal.invoiceDetail.title")
        }
        subtitle={
          invoice && (
            <>
              {invoice.invoiceNumber} ·{" "}
              <Link
                href={ROUTES.tenantPortalLeaseDetail(invoice.leaseId)}
                className="text-brand-500 hover:text-brand-600 hover:underline"
              >
                {invoice.leaseCode}
              </Link>
            </>
          )
        }
        aside={invoice && <InvoiceStatusBadge status={invoice.status} />}
      />

      <DetailState
        isLoading={isLoading}
        error={error}
        notFoundMessage={t("tenantPortal.invoiceDetail.notFound")}
      />

      {invoice && (
        <div className="grid grid-cols-1 items-start gap-4 md:gap-6 lg:grid-cols-3">
          <div className={mainColumnClassName}>
            <div className="order-1">
              <AmountSummary invoice={invoice} />
            </div>
            <div className="order-3">
              <ItemsSection invoice={invoice} />
            </div>
            <div className="order-3">
              <PaymentsSection invoiceId={invoice.id} />
            </div>
          </div>
          {isPayable && (
            <div className="order-2 space-y-4 md:space-y-6 lg:sticky lg:top-32 lg:order-0">
              {onlinePaymentError && (
                <PortalSection title={t("tenantPortal.payOnline.title")}>
                  <p className="text-error-500 mb-3 text-sm" role="alert">
                    {localizeApiError(onlinePaymentError).message}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={retryOnlinePayment}
                  >
                    {t("common.actions.tryAgain")}
                  </Button>
                </PortalSection>
              )}
              {!onlinePaymentError &&
                payments &&
                onlineGateways &&
                onlineGateways.length > 0 && (
                  <MyInvoiceOnlinePaymentCard
                    invoice={invoice}
                    gateways={onlineGateways.map(({ gateway }) => gateway)}
                    awaitingConfirmation={hasManualPaymentPending}
                    onlinePaymentInProgress={hasOnlinePaymentPending}
                  />
                )}
              <MyInvoicePaymentQrCard invoice={invoice} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
