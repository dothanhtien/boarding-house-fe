"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { RoleSlugs } from "@/enums/roles";
import type { Invoice } from "@/features/invoices/types";
import { RecordPaymentModal } from "@/features/payments/components/RecordPaymentModal";
import { PaymentMethod } from "@/features/payments/constants";
import { useInvoicePayments } from "@/features/payments/queries";
import {
  canConfirmPayment,
  canRecordPayment,
  sumPending,
} from "@/features/payments/utils";
import { useInvoicePaymentQr } from "@/features/vietqr/queries";
import type { InvoicePaymentQr } from "@/features/vietqr/types";
import {
  isBankNotConfiguredError,
  isQrAvailable,
} from "@/features/vietqr/utils";
import { useUserRole } from "@/hooks/useUserRole";
import { formatCurrency } from "@/utils/currency";
import { PaymentQrPanel, PaymentQrPanelSkeleton } from "./PaymentQrPanel";
import { Card } from "@/components/ui/card";

const OPEN_STORAGE_KEY = "invoice-payment-qr-open";

const readOpenPreference = () => {
  try {
    return window.localStorage.getItem(OPEN_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const writeOpenPreference = (isOpen: boolean) => {
  try {
    window.localStorage.setItem(OPEN_STORAGE_KEY, isOpen ? "1" : "0");
  } catch {}
};

interface QrContentProps {
  invoice: Invoice;
  qr: InvoicePaymentQr;
  onRecordTransfer: (qr: InvoicePaymentQr) => void;
}

const QrContent: React.FC<QrContentProps> = ({
  invoice,
  qr,
  onRecordTransfer,
}) => {
  const t = useTranslations("vietqr");
  const { data: payments } = useInvoicePayments(invoice.id);
  const pendingTotal = sumPending((payments ?? []).filter(canConfirmPayment));

  return (
    <PaymentQrPanel
      qr={qr}
      notice={
        pendingTotal > 0 && (
          <p className="border-warning-500/30 bg-warning-50 dark:bg-warning-500/15 rounded-lg border px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
            {t("pendingNotice", { amount: formatCurrency(pendingTotal) })}
          </p>
        )
      }
      action={
        canRecordPayment(invoice) && (
          <Button
            type="button"
            size="sm"
            onClick={() => onRecordTransfer(qr)}
            className="flex-1"
          >
            {t("recordTransfer")}
          </Button>
        )
      }
    />
  );
};

interface InvoicePaymentQrCardProps {
  invoice: Invoice;
}

export const InvoicePaymentQrCard: React.FC<InvoicePaymentQrCardProps> = ({
  invoice,
}) => {
  const t = useTranslations("vietqr");
  const localizeApiError = useLocalizeApiError();
  const [isOpen, setIsOpen] = useState(readOpenPreference);
  const [recordingAmount, setRecordingAmount] = useState<number | null>(null);
  const { currentOrgRoleSlug } = useUserRole();
  const isAvailable = isQrAvailable(invoice);
  const {
    data: qr,
    isLoading,
    error,
  } = useInvoicePaymentQr(invoice.id, { enabled: isAvailable && isOpen });

  if (!isAvailable) return null;

  const toggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    writeOpenPreference(next);
  };

  const renderError = () => {
    if (!error) return null;
    if (!isBankNotConfiguredError(error)) {
      return (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      );
    }
    return (
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {t("setUpAccount")}{" "}
        {currentOrgRoleSlug === RoleSlugs.OrganizationAdmin ? (
          <Link
            href={ROUTES.organizationDetail(invoice.organizationId)}
            className="text-brand-500 hover:text-brand-600 font-medium hover:underline"
          >
            {t("openSettings")}
          </Link>
        ) : (
          t("askAdmin")
        )}
      </p>
    );
  };

  return (
    <Card>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {t("payByTransfer")}
        </h4>
        <span className="text-brand-500 flex items-center gap-1 text-sm font-medium">
          {isOpen ? t("hideQr") : t("showQr")}
          {isOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden />
          )}
        </span>
      </button>

      {isOpen && (
        <div className="mt-4">
          {isLoading && <PaymentQrPanelSkeleton />}
          {renderError()}
          {qr && !error && (
            <QrContent
              invoice={invoice}
              qr={qr}
              onRecordTransfer={(current) => setRecordingAmount(current.amount)}
            />
          )}
        </div>
      )}

      {recordingAmount !== null && (
        <RecordPaymentModal
          invoice={invoice}
          defaultValues={{
            amount: String(recordingAmount),
            method: PaymentMethod.BankTransfer,
            confirm: false,
          }}
          onClose={() => setRecordingAmount(null)}
        />
      )}
    </Card>
  );
};
