import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useDeleteOrganization } from "../mutations";
import type { Organization } from "../types";

interface DeleteOrganizationDialogProps {
  organization: Organization;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteOrganizationDialog({
  organization,
  onClose,
  onDeleted,
}: DeleteOrganizationDialogProps) {
  const t = useTranslations("organizations");
  const localizeApiError = useLocalizeApiError();
  const deleteOrganizationMutation = useDeleteOrganization();

  function handleClose() {
    deleteOrganizationMutation.reset();
    onClose();
  }

  function handleConfirm() {
    deleteOrganizationMutation.mutate(organization.id, {
      onSuccess: () => {
        handleClose();
        onDeleted?.();
        toast.success(t("deleted"));
      },
    });
  }

  return (
    <ConfirmDeleteDialog
      title={t("delete")}
      description={
        <>
          {t.rich("deleteConfirm", {
            name: organization.name,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={deleteOrganizationMutation.isPending}
      errorMessage={
        deleteOrganizationMutation.error
          ? localizeApiError(deleteOrganizationMutation.error).message
          : undefined
      }
      onClose={handleClose}
      onConfirm={handleConfirm}
    />
  );
}
