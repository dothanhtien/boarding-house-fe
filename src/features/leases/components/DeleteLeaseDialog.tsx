import React from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { HttpStatus } from "@/enums/httpStatus";
import { toast } from "sonner";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useDeleteLease } from "@/features/leases/mutations";
import type { Lease } from "@/features/leases/types";

interface DeleteLeaseDialogProps {
  lease: Lease;
  onClose: () => void;
  onDeleted?: () => void;
}

export const DeleteLeaseDialog: React.FC<DeleteLeaseDialogProps> = ({
  lease,
  onClose,
  onDeleted,
}) => {
  const t = useTranslations("leases");
  const localizeApiError = useLocalizeApiError();
  const deleteLeaseMutation = useDeleteLease();

  const handleClose = () => {
    deleteLeaseMutation.reset();
    onClose();
  };

  const handleConfirm = () => {
    deleteLeaseMutation.mutate(lease.id, {
      onSuccess: () => {
        handleClose();
        onDeleted?.();
        toast.success(t("deleteDialog.deleted"));
      },
      onError: (error) => {
        if (error.status === HttpStatus.NotFound) {
          toast.error(localizeApiError(error).message);
          handleClose();
          onDeleted?.();
        }
      },
    });
  };

  return (
    <ConfirmDeleteDialog
      title={t("deleteDialog.title")}
      description={
        <>
          {t.rich("deleteDialog.confirm", {
            code: lease.leaseCode,
            room: lease.roomNumber,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={deleteLeaseMutation.isPending}
      errorMessage={
        deleteLeaseMutation.error
          ? localizeApiError(deleteLeaseMutation.error).message
          : undefined
      }
      onClose={handleClose}
      onConfirm={handleConfirm}
    />
  );
};
