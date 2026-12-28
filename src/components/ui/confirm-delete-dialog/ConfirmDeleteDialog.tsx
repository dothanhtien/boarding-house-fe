import React, { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";

interface ConfirmDeleteDialogProps {
  title: string;
  description: ReactNode;
  isPending: boolean;
  errorMessage?: string;
  confirmLabel?: string;
  pendingLabel?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmDeleteDialog: React.FC<ConfirmDeleteDialogProps> = ({
  title,
  description,
  isPending,
  errorMessage,
  confirmLabel,
  pendingLabel,
  onClose,
  onConfirm,
}) => {
  const t = useTranslations("common.actions");

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  return (
    <Modal
      isOpen
      onClose={handleClose}
      closeOnBackdropClick={!isPending}
      className="m-4 max-w-[400px]"
    >
      <div className="relative w-full max-w-[400px] rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-3 text-xl font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h4>

        <p className="text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>

        {errorMessage && (
          <p className="text-error-500 mt-3 text-sm">{errorMessage}</p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleClose}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending
              ? (pendingLabel ?? t("deleting"))
              : (confirmLabel ?? t("delete"))}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
