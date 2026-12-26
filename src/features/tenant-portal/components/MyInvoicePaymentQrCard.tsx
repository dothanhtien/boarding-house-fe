"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  PaymentQrPanel,
  PaymentQrPanelSkeleton,
} from "@/features/vietqr/components/PaymentQrPanel";
import {
  isBankNotConfiguredError,
  isQrAvailable,
} from "@/features/vietqr/utils";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { useMyInvoicePaymentQr } from "../queries";
import type { MyInvoice } from "../types";
import { PortalSection } from "./ui/PortalSection";

interface MyInvoicePaymentQrCardProps {
  invoice: MyInvoice;
}

export const MyInvoicePaymentQrCard: React.FC<MyInvoicePaymentQrCardProps> = ({
  invoice,
}) => {
  const t = useTranslations("tenantPortal.payByTransfer");
  const localizeApiError = useLocalizeApiError();
  const isAvailable = isQrAvailable(invoice);
  const {
    data: qr,
    isLoading,
    error,
  } = useMyInvoicePaymentQr(invoice.id, { enabled: isAvailable });

  if (!isAvailable) return null;

  return (
    <PortalSection title={t("title")}>
      {isLoading && <PaymentQrPanelSkeleton />}
      {error &&
        (isBankNotConfiguredError(error) ? (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t("notAvailable")}
          </p>
        ) : (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        ))}
      {qr && !error && (
        <PaymentQrPanel
          qr={qr}
          notice={
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t("notice")}
            </p>
          }
        />
      )}
    </PortalSection>
  );
};
