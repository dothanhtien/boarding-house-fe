import React from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { HttpStatus } from "@/enums/httpStatus";
import { toast } from "sonner";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useDeleteRoomAsset } from "@/features/room-assets/mutations";
import type { RoomAsset } from "@/features/room-assets/types";

interface DeleteRoomAssetDialogProps {
  asset: RoomAsset;
  onClose: () => void;
  onDeleted?: () => void;
}

export const DeleteRoomAssetDialog: React.FC<DeleteRoomAssetDialogProps> = ({
  asset,
  onClose,
  onDeleted,
}) => {
  const t = useTranslations("roomAssets");
  const localizeApiError = useLocalizeApiError();
  const deleteRoomAssetMutation = useDeleteRoomAsset();

  const handleClose = () => {
    deleteRoomAssetMutation.reset();
    onClose();
  };

  const handleConfirm = () => {
    deleteRoomAssetMutation.mutate(
      { roomId: asset.roomId, assetId: asset.id },
      {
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
      },
    );
  };

  return (
    <ConfirmDeleteDialog
      title={t("deleteDialog.title")}
      description={
        <>
          {t.rich("deleteDialog.confirm", {
            name: asset.name,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={deleteRoomAssetMutation.isPending}
      errorMessage={
        deleteRoomAssetMutation.error
          ? localizeApiError(deleteRoomAssetMutation.error).message
          : undefined
      }
      onClose={handleClose}
      onConfirm={handleConfirm}
    />
  );
};
