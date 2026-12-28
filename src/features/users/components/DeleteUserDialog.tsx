import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useDeleteUser } from "../mutations";
import type { User } from "../types";

interface DeleteUserDialogProps {
  user: User;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteUserDialog({
  user,
  onClose,
  onDeleted,
}: DeleteUserDialogProps) {
  const t = useTranslations("users");
  const localizeApiError = useLocalizeApiError();
  const deleteUserMutation = useDeleteUser();
  const contact = user.email ?? user.phone;

  function handleClose() {
    deleteUserMutation.reset();
    onClose();
  }

  function handleDeleteSuccess() {
    handleClose();
    onDeleted?.();
    toast.success(t("deleted"));
  }

  function handleConfirm() {
    deleteUserMutation.mutate(user.id, { onSuccess: handleDeleteSuccess });
  }

  return (
    <ConfirmDeleteDialog
      title={t("delete")}
      description={
        <>
          {t.rich("deleteConfirm", {
            name: user.fullName,
            contact: contact ? ` (${contact})` : "",
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={deleteUserMutation.isPending}
      errorMessage={
        deleteUserMutation.error
          ? localizeApiError(deleteUserMutation.error).message
          : undefined
      }
      onClose={handleClose}
      onConfirm={handleConfirm}
    />
  );
}
