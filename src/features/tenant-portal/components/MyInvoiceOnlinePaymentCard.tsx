"use client";

import React, { useEffect } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/button/Button";
import {
  PAYMENT_GATEWAY_LABELS,
  type PaymentGateway,
} from "@/features/payment-gateways/constants";
import { PaymentGatewayLogo } from "@/features/payment-gateways/components/PaymentGatewayLogo";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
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
  const t = useTranslations("tenantPortal.payOnline");
  const localizeApiError = useLocalizeApiError();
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
      <PortalSection title={t("title")}>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t("awaitingConfirmation")}
        </p>
      </PortalSection>
    );
  }

  return (
    <PortalSection title={t("title")}>
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
        {t.rich("description", {
          amount: formatCurrency(amount),
          b: (chunks) => (
            <span className="font-semibold text-gray-800 tabular-nums dark:text-white/90">
              {chunks}
            </span>
          ),
        })}
      </p>

      {onlinePaymentInProgress && (
        <p
          className="border-warning-500/30 bg-warning-50 dark:bg-warning-500/15 mb-4 rounded-lg border px-3 py-2 text-sm text-gray-700 dark:text-gray-300"
          role="status"
        >
          {t("inProgress")}
        </p>
      )}

      {createMutation.error && (
        <p className="text-error-500 mb-3 text-sm" role="alert">
          {localizeApiError(createMutation.error).message}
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
              ? t("redirecting")
              : t("payWith", { gateway: PAYMENT_GATEWAY_LABELS[gateway] })}
          </Button>
        ))}
      </div>
    </PortalSection>
  );
};
