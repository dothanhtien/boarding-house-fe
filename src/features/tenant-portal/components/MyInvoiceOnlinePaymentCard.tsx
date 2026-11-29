"use client";

import React, { useEffect } from "react";
import Button from "@/components/ui/button/Button";
import {
  PAYMENT_GATEWAY_LABELS,
  type PaymentGateway,
} from "@/features/payment-gateways/constants";
import { PaymentGatewayLogo } from "@/features/payment-gateways/components/PaymentGatewayLogo";
import { formatCurrency } from "@/utils/currency";
import { useCreateOnlinePayment } from "../mutations";
import type { MyInvoice } from "../types";
import { PortalSection } from "./ui/PortalSection";

interface MyInvoiceOnlinePaymentCardProps {
  invoice: MyInvoice;
  gateways: PaymentGateway[];
  /** A cash/bank transfer payment of the invoice waits for staff confirmation. */
  awaitingConfirmation: boolean;
  onlinePaymentInProgress: boolean;
}

export const MyInvoiceOnlinePaymentCard: React.FC<
  MyInvoiceOnlinePaymentCardProps
> = ({ invoice, gateways, awaitingConfirmation, onlinePaymentInProgress }) => {
  const createMutation = useCreateOnlinePayment();
  const amount = Math.floor(invoice.remainingAmount);
  const isBusy = createMutation.isPending || createMutation.isSuccess;
  const { reset } = createMutation;

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) reset();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [reset]);

  function pay(gateway: PaymentGateway) {
    createMutation.mutate(
      { invoiceId: invoice.id, payload: { gateway } },
      {
        onSuccess: (checkout) => {
          window.location.assign(checkout.paymentUrl);
        },
      },
    );
  }

  if (awaitingConfirmation) {
    return (
      <PortalSection title="Pay online">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          A payment of this invoice is waiting for your landlord to confirm it.
          You can pay online again once it&apos;s confirmed or rejected.
        </p>
      </PortalSection>
    );
  }

  return (
    <PortalSection title="Pay online">
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
        You&apos;ll be taken to the payment page to pay{" "}
        <span className="font-semibold text-gray-800 tabular-nums dark:text-white/90">
          {formatCurrency(amount)}
        </span>
        . The invoice updates as soon as the payment is confirmed.
      </p>

      {onlinePaymentInProgress && (
        <p
          className="border-warning-500/30 bg-warning-50 dark:bg-warning-500/15 mb-4 rounded-lg border px-3 py-2 text-sm text-gray-700 dark:text-gray-300"
          role="status"
        >
          An online payment you started is still being processed. If you already
          paid, wait for it to be confirmed. Otherwise you can continue it
          below.
        </p>
      )}

      {createMutation.error && (
        <p className="text-error-500 mb-3 text-sm" role="alert">
          {createMutation.error.message}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {gateways.map((gateway) => (
          <Button
            key={gateway}
            type="button"
            className="w-full"
            disabled={isBusy}
            startIcon={<PaymentGatewayLogo gateway={gateway} size="sm" />}
            onClick={() => pay(gateway)}
          >
            {isBusy && createMutation.variables?.payload.gateway === gateway
              ? "Redirecting..."
              : `Pay with ${PAYMENT_GATEWAY_LABELS[gateway]}`}
          </Button>
        ))}
      </div>
    </PortalSection>
  );
};
