"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useCancelDepositReturn } from "@/features/deposit-returns/mutations";
import type { DepositReturn } from "@/features/deposit-returns/types";

interface CancelDepositReturnDialogProps {
  depositReturn: DepositReturn;
  onClose: () => void;
}

export const CancelDepositReturnDialog: React.FC<
  CancelDepositReturnDialogProps
> = ({ depositReturn, onClose }) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const cancelMutation = useCancelDepositReturn();
  const isPending = cancelMutation.isPending;

  const handleClose = () => {
    if (isPending) return;
    cancelMutation.reset();
    onClose();
  };

  const handleConfirm = () => {
    cancelMutation.mutate(depositReturn, {
      onSuccess: () => {
        toast.success(t("depositReturns.cancelDialog.done"));
        onClose();
      },
    });
  };

  return (
    <Modal
      isOpen
      labelledBy="cancelDepositReturnTitle"
      onClose={handleClose}
      closeOnBackdropClick={!isPending}
      className="m-4 max-w-[440px]"
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id="cancelDepositReturnTitle"
          className="mb-3 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {t("depositReturns.cancelDialog.title")}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t("depositReturns.cancelDialog.confirm")}
        </p>

        {cancelMutation.error && (
          <p role="alert" className="text-error-500 mt-3 text-sm">
            {localizeApiError(cancelMutation.error).message}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleClose}
          >
            {t("depositReturns.cancelDialog.keep")}
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending
              ? t("common.actions.cancelling")
              : t("depositReturns.cancelDialog.submit")}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
