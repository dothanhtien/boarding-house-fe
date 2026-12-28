"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import type { Invoice } from "@/features/invoices/types";
import { useConfirmPayment } from "@/features/payments/mutations";
import type { Payment } from "@/features/payments/types";
import type { ApiError } from "@/lib/axios";
import { formatCurrency } from "@/utils/currency";

interface ConfirmPaymentDialogProps {
  payment: Payment;
  invoice: Invoice;
  onClose: () => void;
}

export const ConfirmPaymentDialog: React.FC<ConfirmPaymentDialogProps> = ({
  payment,
  invoice,
  onClose,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const confirmPaymentMutation = useConfirmPayment();
  const isPending = confirmPaymentMutation.isPending;
  const remainingAfter = Math.max(0, invoice.remainingAmount - payment.amount);

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleConfirm = () => {
    setErrorMessage(null);
    confirmPaymentMutation.mutate(payment, {
      onSuccess: () => {
        toast.success(
          t("payments.confirmDialog.done", {
            amount: formatCurrency(payment.amount),
          }),
        );
        onClose();
      },
      onError: (error: ApiError) =>
        setErrorMessage(localizeApiError(error).message),
    });
  };

  return (
    <Modal
      isOpen
      labelledBy="confirmPaymentTitle"
      onClose={handleClose}
      closeOnBackdropClick={!isPending}
      className="m-4 max-w-[420px]"
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id="confirmPaymentTitle"
          className="mb-3 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {t("payments.confirm")}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t.rich("payments.confirmDialog.hint", {
            amount: formatCurrency(payment.amount),
            invoice: invoice.invoiceNumber,
            remaining: formatCurrency(remainingAfter),
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
            b2: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </p>

        {errorMessage && (
          <p role="alert" className="text-error-500 mt-3 text-sm">
            {errorMessage}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleClose}
          >
            {t("common.actions.cancel")}
          </Button>
          <Button type="button" disabled={isPending} onClick={handleConfirm}>
            {isPending
              ? t("payments.confirmDialog.confirming")
              : t("common.actions.confirm")}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
