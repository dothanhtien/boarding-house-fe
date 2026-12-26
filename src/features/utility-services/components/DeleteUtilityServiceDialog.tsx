import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { HttpStatus } from "@/enums/httpStatus";
import { useDeleteUtilityService } from "@/features/utility-services/mutations";
import type { UtilityService } from "@/features/utility-services/types";

interface DeleteUtilityServiceDialogProps {
  service: UtilityService;
  onClose: () => void;
}

export const DeleteUtilityServiceDialog: React.FC<
  DeleteUtilityServiceDialogProps
> = ({ service, onClose }) => {
  const t = useTranslations("utilityServices");
  const localizeApiError = useLocalizeApiError();
  const deleteMutation = useDeleteUtilityService();

  const handleConfirm = () => {
    deleteMutation.mutate(service.id, {
      onSuccess: () => {
        onClose();
        toast.success(t("deleted"));
      },
      onError: (error) => {
        if (error.status === HttpStatus.NotFound) {
          toast.error(localizeApiError(error).message);
          onClose();
        }
      },
    });
  };

  return (
    <ConfirmDeleteDialog
      title={t("deleteTitle")}
      description={
        <>
          {t.rich("deleteConfirm", {
            name: service.name,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={deleteMutation.isPending}
      errorMessage={
        deleteMutation.error
          ? localizeApiError(deleteMutation.error).message
          : undefined
      }
      onClose={onClose}
      onConfirm={handleConfirm}
    />
  );
};
