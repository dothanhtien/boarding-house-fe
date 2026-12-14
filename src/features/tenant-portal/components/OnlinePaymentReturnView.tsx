"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Ban, CircleCheck, CircleX, Clock, LoaderCircle } from "lucide-react";
import Button from "@/components/ui/button/Button";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import {
  PAYMENT_GATEWAY_LABELS,
  type PaymentGateway,
} from "@/features/payment-gateways/constants";
import { PaymentGatewayLogo } from "@/features/payment-gateways/components/PaymentGatewayLogo";
import { PaymentStatus } from "@/features/payments/constants";
import { formatCurrency } from "@/utils/currency";
import { OnlinePaymentReturnState } from "../constants";
import { useSubmitOnlinePaymentReturn } from "../mutations";
import {
  getOnlinePaymentReturnState,
  isGatewayReturnIncomplete,
  readGatewayReturn,
} from "../onlinePaymentReturn";
import { tenantPortalKeys, useMyInvoice, useMyPayments } from "../queries";
import type { GetMyPaymentsResponse, MyInvoiceDetail } from "../types";
import { DetailState } from "./ui/DetailState";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";
import { PortalSection } from "./ui/PortalSection";

const POLL_INTERVAL_MS = 2500;
const POLL_TIMEOUT_MS = 30_000;
const PAYMENTS_PAGE_SIZE = 50;

const getStateContent = (
  gatewayLabel: string,
): Record<
  OnlinePaymentReturnState,
  { icon: React.ReactNode; title: string; description: string }
> => ({
  [OnlinePaymentReturnState.Confirming]: {
    icon: (
      <LoaderCircle
        className="text-brand-500 h-10 w-10 animate-spin"
        aria-hidden
      />
    ),
    title: "Confirming your payment...",
    description: `We're waiting for ${gatewayLabel} to confirm the payment. This usually takes a few seconds.`,
  },
  [OnlinePaymentReturnState.Confirmed]: {
    icon: <CircleCheck className="text-success-500 h-10 w-10" aria-hidden />,
    title: "Payment received",
    description: "Thank you! Your payment has been applied to the invoice.",
  },
  [OnlinePaymentReturnState.Cancelled]: {
    icon: <Ban className="h-10 w-10 text-gray-400" aria-hidden />,
    title: "Payment cancelled",
    description: `You cancelled the payment on ${gatewayLabel}. No money was taken. You can pay again from the invoice.`,
  },
  [OnlinePaymentReturnState.Failed]: {
    icon: <CircleX className="text-error-500 h-10 w-10" aria-hidden />,
    title: "Payment not completed",
    description:
      "The payment didn't go through. If money left your account, please contact your landlord with the invoice number.",
  },
  [OnlinePaymentReturnState.Delayed]: {
    icon: <Clock className="text-warning-500 h-10 w-10" aria-hidden />,
    title: "Still waiting for confirmation",
    description: `${gatewayLabel} hasn't confirmed the payment yet. The invoice will update on its own once it does, so there's no need to pay again.`,
  },
});

const PaymentResultSkeleton: React.FC = () => (
  <PortalSection className="mx-auto max-w-lg">
    <SkeletonRegion>
      <div className="flex flex-col items-center py-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <Skeleton className="mt-4 h-5 w-48" />
        <Skeleton className="mt-2 h-4 w-64 max-w-full" />
      </div>
      <div className="space-y-3 border-t border-gray-100 pt-4 dark:border-white/5">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex justify-between gap-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  </PortalSection>
);

interface OnlinePaymentReturnViewProps {
  gateway: PaymentGateway;
}

export const OnlinePaymentReturnView: React.FC<
  OnlinePaymentReturnViewProps
> = ({ gateway }) => {
  const searchParams = useSearchParams();
  const invoiceId = searchParams.get("invoiceId") ?? "";
  const gatewayReturn = readGatewayReturn(gateway, searchParams);
  const { paymentId, result } = gatewayReturn;

  const queryClient = useQueryClient();
  const [pollRound, setPollRound] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  const submitReturn = useSubmitOnlinePaymentReturn();
  const { mutate: submitReturnParams } = submitReturn;
  const submittedRef = useRef(false);
  const query = searchParams.toString();
  const sendReturnParams = useCallback(() => {
    const { params } = readGatewayReturn(gateway, new URLSearchParams(query));
    submitReturnParams({ gateway, invoiceId, payload: { params } });
  }, [submitReturnParams, gateway, invoiceId, query]);

  const isLinkIncomplete = isGatewayReturnIncomplete(invoiceId, gatewayReturn);

  useEffect(() => {
    if (submittedRef.current || !invoiceId || !paymentId) return;
    submittedRef.current = true;
    sendReturnParams();
  }, [invoiceId, paymentId, sendReturnParams]);

  const paymentsParams = { invoiceId, pageSize: PAYMENTS_PAGE_SIZE };
  const returnResult = submitReturn.data;
  const findPayment = (payments: GetMyPaymentsResponse | undefined) =>
    paymentId
      ? payments?.items.find((item) => item.id === paymentId)
      : undefined;
  const resolvePaymentStatus = (
    payments: GetMyPaymentsResponse | undefined,
  ) => {
    const listed = findPayment(payments);
    if (listed && listed.status !== PaymentStatus.Pending) return listed;
    if (returnResult?.paymentId === paymentId) {
      return { status: returnResult.paymentStatus };
    }
    return listed;
  };
  const resolveState = (
    payments: GetMyPaymentsResponse | undefined,
    invoice: MyInvoiceDetail | undefined,
  ) =>
    getOnlinePaymentReturnState({
      result,
      payment: resolvePaymentStatus(payments),
      invoice,
      timedOut,
    });
  const pollWhileConfirming = () =>
    resolveState(
      queryClient.getQueryData(tenantPortalKeys.payments(paymentsParams)),
      queryClient.getQueryData(tenantPortalKeys.invoice(invoiceId)),
    ) === OnlinePaymentReturnState.Confirming
      ? POLL_INTERVAL_MS
      : false;

  const invoiceQuery = useMyInvoice(invoiceId, {
    enabled: !isLinkIncomplete,
    refetchInterval: pollWhileConfirming,
  });
  const paymentsQuery = useMyPayments(paymentsParams, {
    enabled: !isLinkIncomplete,
    refetchInterval: pollWhileConfirming,
  });

  const invoice = invoiceQuery.data;
  const payment = findPayment(paymentsQuery.data);
  const state = resolveState(paymentsQuery.data, invoice);
  const isFinal =
    state !== OnlinePaymentReturnState.Confirming &&
    state !== OnlinePaymentReturnState.Delayed;

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), POLL_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [pollRound]);

  useEffect(() => {
    if (!isFinal || isLinkIncomplete) return;
    queryClient.invalidateQueries({
      queryKey: tenantPortalKeys.all,
      refetchType: "none",
    });
    queryClient.invalidateQueries({
      queryKey: tenantPortalKeys.invoice(invoiceId),
      exact: true,
    });
  }, [isFinal, isLinkIncomplete, invoiceId, queryClient]);

  const checkAgain = () => {
    setTimedOut(false);
    setPollRound((round) => round + 1);
    if (submitReturn.isError) sendReturnParams();
    void invoiceQuery.refetch();
    void paymentsQuery.refetch();
  };

  if (isLinkIncomplete) {
    return (
      <div>
        <PortalPageHeader title="Online payment" />
        <PortalSection>
          <PortalMessage>
            This payment link is incomplete.{" "}
            <Link
              href={
                invoiceId
                  ? ROUTES.tenantPortalInvoiceDetail(invoiceId)
                  : ROUTES.tenantPortalInvoices()
              }
              className="text-brand-500 hover:text-brand-600 hover:underline"
            >
              {invoiceId ? "Go to the invoice" : "Go to your invoices"}
            </Link>
          </PortalMessage>
        </PortalSection>
      </div>
    );
  }

  const content = getStateContent(PAYMENT_GATEWAY_LABELS[gateway])[state];

  return (
    <div>
      <PortalPageHeader
        title="Online payment"
        backHref={ROUTES.tenantPortalInvoiceDetail(invoiceId)}
        backLabel="Back to invoice"
      />

      {!invoice && (
        <DetailState
          isLoading={invoiceQuery.isLoading}
          error={invoiceQuery.error}
          notFoundMessage="This invoice doesn't exist or isn't yours."
          loadingFallback={<PaymentResultSkeleton />}
        />
      )}

      {invoice && (
        <PortalSection className="mx-auto max-w-lg">
          <div
            className="flex flex-col items-center py-4 text-center"
            role="status"
            aria-live="polite"
          >
            {content.icon}
            <h2 className="mt-4 text-lg font-semibold text-gray-800 dark:text-white/90">
              {content.title}
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {content.description}
            </p>
          </div>

          <dl className="space-y-2 border-t border-gray-100 pt-4 text-sm dark:border-white/5">
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500 dark:text-gray-400">Invoice</dt>
              <dd className="font-medium text-gray-800 dark:text-white/90">
                {invoice.invoiceNumber}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500 dark:text-gray-400">
                Payment gateway
              </dt>
              <dd className="flex items-center gap-2 font-medium text-gray-800 dark:text-white/90">
                <PaymentGatewayLogo gateway={gateway} size="sm" />
                {PAYMENT_GATEWAY_LABELS[gateway]}
              </dd>
            </div>
            {payment && (
              <div className="flex justify-between gap-4">
                <dt className="text-gray-500 dark:text-gray-400">Amount</dt>
                <dd className="font-medium text-gray-800 tabular-nums dark:text-white/90">
                  {formatCurrency(payment.amount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500 dark:text-gray-400">
                Remaining on invoice
              </dt>
              <dd className="font-medium text-gray-800 tabular-nums dark:text-white/90">
                {formatCurrency(invoice.remainingAmount)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
            <Link
              href={ROUTES.tenantPortalInvoiceDetail(invoiceId)}
              className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 inline-flex flex-1 items-center justify-center rounded-lg px-5 py-3.5 text-sm font-medium text-white transition"
            >
              View invoice
            </Link>
            {state === OnlinePaymentReturnState.Delayed && (
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={checkAgain}
              >
                Check again
              </Button>
            )}
          </div>
        </PortalSection>
      )}
    </div>
  );
};
