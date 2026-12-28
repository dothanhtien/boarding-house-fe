import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useDeleteProperty } from "@/features/properties/mutations";
import type { Property } from "@/features/properties/types";

interface DeletePropertyDialogProps {
  property: Property;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeletePropertyDialog({
  property,
  onClose,
  onDeleted,
}: DeletePropertyDialogProps) {
  const t = useTranslations("properties");
  const localizeApiError = useLocalizeApiError();
  const deletePropertyMutation = useDeleteProperty();

  function handleClose() {
    deletePropertyMutation.reset();
    onClose();
  }

  function handleConfirm() {
    deletePropertyMutation.mutate(property.id, {
      onSuccess: () => {
        handleClose();
        onDeleted?.();
        toast.success(t("deleteDialog.deleted"));
      },
    });
  }

  return (
    <ConfirmDeleteDialog
      title={t("deleteDialog.title")}
      description={
        <>
          {t.rich("deleteDialog.confirm", {
            name: property.name,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={deletePropertyMutation.isPending}
      errorMessage={
        deletePropertyMutation.error
          ? localizeApiError(deletePropertyMutation.error).message
          : undefined
      }
      onClose={handleClose}
      onConfirm={handleConfirm}
    />
  );
}
