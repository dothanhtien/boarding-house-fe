import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useDeleteRoom } from "@/features/rooms/mutations";
import type { Room } from "@/features/rooms/types";

interface DeleteRoomDialogProps {
  room: Room;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteRoomDialog({
  room,
  onClose,
  onDeleted,
}: DeleteRoomDialogProps) {
  const t = useTranslations("rooms");
  const localizeApiError = useLocalizeApiError();
  const deleteRoomMutation = useDeleteRoom();

  function handleClose() {
    deleteRoomMutation.reset();
    onClose();
  }

  function handleConfirm() {
    deleteRoomMutation.mutate(room.id, {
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
            number: room.roomNumber,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={deleteRoomMutation.isPending}
      errorMessage={
        deleteRoomMutation.error
          ? localizeApiError(deleteRoomMutation.error).message
          : undefined
      }
      onClose={handleClose}
      onConfirm={handleConfirm}
    />
  );
}
